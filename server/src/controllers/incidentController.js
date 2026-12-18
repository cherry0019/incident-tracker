const mongoose = require('mongoose');
const Incident = require('../models/Incident');
const { SEVERITIES, STATUSES } = require('../models/Incident');
const { HttpError } = require('../middleware/errorHandler');

// Only these fields may be set by clients (prevents mass-assignment of e.g. resolvedAt).
const EDITABLE = ['title', 'description', 'service', 'severity', 'status'];
const pick = (body) =>
  EDITABLE.reduce((acc, key) => {
    if (body && body[key] !== undefined) acc[key] = body[key];
    return acc;
  }, {});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findOr404 = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, `Invalid id: ${id}`);
  const incident = await Incident.findById(id);
  if (!incident) throw new HttpError(404, 'Incident not found');
  return incident;
};

exports.list = async (req, res, next) => {
  try {
    const { status, severity, q } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

    const filter = {};
    if (status) {
      if (!STATUSES.includes(status)) throw new HttpError(400, `Invalid status: ${status}`);
      filter.status = status;
    }
    if (severity) {
      if (!SEVERITIES.includes(severity)) throw new HttpError(400, `Invalid severity: ${severity}`);
      filter.severity = severity;
    }
    if (q) {
      const rx = new RegExp(escapeRegex(String(q)), 'i');
      filter.$or = [{ title: rx }, { service: rx }];
    }

    const [items, total] = await Promise.all([
      Incident.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Incident.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
  } catch (err) {
    next(err);
  }
};

exports.stats = async (req, res, next) => {
  try {
    const [byStatus, bySeverity] = await Promise.all([
      Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Incident.aggregate([
        { $match: { status: { $ne: 'resolved' } } },
        { $group: { _id: '$severity', count: { $sum: 1 } } },
      ]),
    ]);
    const toMap = (rows, keys) =>
      keys.reduce((m, k) => ({ ...m, [k]: rows.find((r) => r._id === k)?.count || 0 }), {});
    res.json({
      byStatus: toMap(byStatus, STATUSES),
      activeBySeverity: toMap(bySeverity, SEVERITIES),
    });
  } catch (err) {
    next(err);
  }
};

exports.get = async (req, res, next) => {
  try {
    res.json(await findOr404(req.params.id));
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const incident = await Incident.create(pick(req.body));
    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const incident = await findOr404(req.params.id);
    incident.set(pick(req.body));
    await incident.save(); // save() (not findByIdAndUpdate) so validators + pre-save hook run
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const incident = await findOr404(req.params.id);
    await incident.deleteOne();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};
