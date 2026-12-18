const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Incident = require('../src/models/Incident');

let mongod;

beforeAll(async () => {
  // Use a real DB if provided (e.g. CI), otherwise spin up an in-memory MongoDB.
  const uri = process.env.TEST_MONGODB_URI || (mongod = await MongoMemoryServer.create()).getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  await Incident.deleteMany({});
});

const valid = { title: 'API latency spike', service: 'checkout-api', severity: 'high' };

describe('POST /api/incidents', () => {
  it('creates an incident with defaults', async () => {
    const res = await request(app).post('/api/incidents').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('open');
    expect(res.body.resolvedAt).toBeNull();
    expect(await Incident.countDocuments()).toBe(1);
  });

  it('rejects missing required fields with details', async () => {
    const res = await request(app).post('/api/incidents').send({});
    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining(['Title is required', 'Service is required'])
    );
  });

  it('rejects an invalid severity', async () => {
    const res = await request(app).post('/api/incidents').send({ ...valid, severity: 'apocalyptic' });
    expect(res.status).toBe(400);
  });

  it('ignores fields clients must not set (mass assignment)', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({ ...valid, resolvedAt: '2020-01-01' });
    expect(res.status).toBe(201);
    expect(res.body.resolvedAt).toBeNull();
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/malformed/i);
  });
});

describe('GET /api/incidents', () => {
  beforeEach(async () => {
    await Incident.create([
      { title: 'DB down', service: 'postgres', severity: 'critical' },
      { title: 'Slow login', service: 'auth', severity: 'low', status: 'resolved' },
      { title: 'Disk almost full', service: 'logging', severity: 'medium', status: 'investigating' },
    ]);
  });

  it('lists all incidents with pagination metadata', async () => {
    const res = await request(app).get('/api/incidents');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(res.body.pages).toBe(1);
  });

  it('filters by status and severity', async () => {
    const a = await request(app).get('/api/incidents?status=resolved');
    expect(a.body.items.map((i) => i.title)).toEqual(['Slow login']);
    const b = await request(app).get('/api/incidents?severity=critical');
    expect(b.body.items.map((i) => i.title)).toEqual(['DB down']);
  });

  it('searches by title/service (case-insensitive, regex-safe)', async () => {
    const res = await request(app).get('/api/incidents?q=AUTH');
    expect(res.body.items).toHaveLength(1);
    const safe = await request(app).get('/api/incidents?q=' + encodeURIComponent('.*('));
    expect(safe.status).toBe(200);
    expect(safe.body.items).toHaveLength(0);
  });

  it('rejects an invalid filter value', async () => {
    const res = await request(app).get('/api/incidents?status=nope');
    expect(res.status).toBe(400);
  });

  it('paginates', async () => {
    const res = await request(app).get('/api/incidents?limit=2&page=2');
    expect(res.body.items).toHaveLength(1);
    expect(res.body.pages).toBe(2);
  });
});

describe('PUT/GET/DELETE /api/incidents/:id', () => {
  it('sets and clears resolvedAt as status changes', async () => {
    const { body } = await request(app).post('/api/incidents').send(valid);
    const resolved = await request(app).put(`/api/incidents/${body._id}`).send({ status: 'resolved' });
    expect(resolved.status).toBe(200);
    expect(resolved.body.resolvedAt).not.toBeNull();
    const reopened = await request(app).put(`/api/incidents/${body._id}`).send({ status: 'open' });
    expect(reopened.body.resolvedAt).toBeNull();
  });

  it('validates on update', async () => {
    const { body } = await request(app).post('/api/incidents').send(valid);
    const res = await request(app).put(`/api/incidents/${body._id}`).send({ title: 'x' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown id and 400 for a malformed id', async () => {
    const missing = await request(app).get('/api/incidents/64b7f0f0f0f0f0f0f0f0f0f0');
    expect(missing.status).toBe(404);
    const bad = await request(app).get('/api/incidents/not-an-id');
    expect(bad.status).toBe(400);
  });

  it('deletes an incident', async () => {
    const { body } = await request(app).post('/api/incidents').send(valid);
    const del = await request(app).delete(`/api/incidents/${body._id}`);
    expect(del.status).toBe(204);
    expect(await Incident.countDocuments()).toBe(0);
  });
});

describe('GET /api/incidents/stats', () => {
  it('counts by status and active-by-severity', async () => {
    await Incident.create([
      { title: 'One', service: 's', severity: 'critical' },
      { title: 'Two', service: 's', severity: 'critical', status: 'resolved' },
      { title: 'Three', service: 's', severity: 'low', status: 'investigating' },
    ]);
    const res = await request(app).get('/api/incidents/stats');
    expect(res.body.byStatus).toEqual({ open: 1, investigating: 1, resolved: 1 });
    expect(res.body.activeBySeverity.critical).toBe(1);
    expect(res.body.activeBySeverity.low).toBe(1);
  });
});

describe('unknown routes', () => {
  it('returns JSON 404', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });
});
