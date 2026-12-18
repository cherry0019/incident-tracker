# Incident Tracker

A small MERN-stack app for logging, triaging and resolving production incidents — the kind of lightweight tracker a DevOps team uses during an outage.

**Problem it solves:** during an incident, information ends up scattered across chat threads. This gives a team one place to record what is broken, how severe it is, and who has moved it through *open → investigating → resolved*, with a live count of what is still active.

## Features

- Create incidents (title, service, severity, description)
- Move an incident through `open → investigating → resolved` (and reopen it); `resolvedAt` is set/cleared automatically
- Search by title or service, filter by status and severity, paginate
- Live stats: counts per status and active incidents per severity
- Delete incidents (with confirmation)
- Validation on both client and server, with clear error messages
- Responsive layout with light/dark mode

## Technologies

| Layer    | Tech                                                      |
| -------- | --------------------------------------------------------- |
| Database | MongoDB, Mongoose                                         |
| Backend  | Node.js, Express.js                                       |
| Frontend | React 18, Vite                                            |
| Testing  | Jest, Supertest, mongodb-memory-server                    |

## Architecture

```
incident-tracker/
├── server/
│   ├── src/
│   │   ├── models/Incident.js          # schema, validation, resolvedAt hook
│   │   ├── controllers/incidentController.js
│   │   ├── routes/incidentRoutes.js
│   │   ├── middleware/errorHandler.js  # 404 + central error -> JSON
│   │   ├── app.js                      # Express app (no listen, so it is testable)
│   │   └── server.js                   # DB connect + listen
│   └── tests/incidents.test.js
└── client/
    └── src/
        ├── api.js                      # fetch wrapper
        ├── App.jsx                     # state, filters, data loading
        └── components/                 # StatsBar, IncidentForm, IncidentList
```

Request flow: React component → `api.js` → Express route → controller → Mongoose model → MongoDB. Errors from any layer reach one error handler that returns `{ error, details? }` with the right HTTP status.

### API

| Method | Path                    | Description                                              |
| ------ | ----------------------- | -------------------------------------------------------- |
| GET    | `/api/health`           | Liveness check                                           |
| GET    | `/api/incidents`        | List. Query: `q`, `status`, `severity`, `page`, `limit`  |
| GET    | `/api/incidents/stats`  | Counts by status and active-by-severity                  |
| GET    | `/api/incidents/:id`    | Get one                                                  |
| POST   | `/api/incidents`        | Create                                                   |
| PUT    | `/api/incidents/:id`    | Update (validated)                                       |
| DELETE | `/api/incidents/:id`    | Delete (204)                                             |

Status codes: `200/201/204` success, `400` validation / bad id / bad filter / bad JSON, `404` not found, `500` unexpected.

## Setup

Requirements: Node 18+, and MongoDB running locally (or a MongoDB Atlas URI).

```bash
git clone <your-repo-url>
cd incident-tracker

# backend
cd server
cp .env.example .env        # edit MONGODB_URI if needed
npm install

# frontend
cd ../client
npm install
```

## Run

Use two terminals.

```bash
# terminal 1 – API on http://localhost:5000
cd server && npm run dev

# terminal 2 – UI on http://localhost:5173 (proxies /api to the API)
cd client && npm run dev
```

## Tests

```bash
cd server && npm test
```

16 API tests cover create/validation, mass-assignment protection, filtering/search/pagination, the `resolvedAt` rule, 400/404 handling, deletion and stats. They use an in-memory MongoDB (downloaded on first run), or set `TEST_MONGODB_URI` to use your own database.

## Screenshots

> Add your own after running the app (replace these):
>
> - `docs/dashboard.png` – incident list with stats
> - `docs/create.png` – validation error on the form

## AI development experience (Code0)

> **Fill this section in yourself, honestly, from your real Code0 sessions.** Keep it specific: what you asked, what it produced, what you checked on your own, and what you changed.

I used the Code0 VS Code extension during development. Overall: _(one or two sentences on how it fit your workflow)_.

### Tasks where I used Code0

For each, cover: **what I asked → how it helped → what I verified myself → outcome**.

1. **_(e.g. Understanding the Express error-handling flow)_** — …
2. **_(e.g. Designing the Mongoose schema / pre-save hook)_** — …
3. **_(e.g. Debugging a failing test or CORS/proxy problem)_** — …
4. **_(optional)_** — …
5. **_(optional)_** — …

## Design decisions worth knowing

- `update` uses `findById` + `save()` rather than `findByIdAndUpdate`, so validators and the `resolvedAt` hook always run.
- Controllers whitelist editable fields, so clients cannot set `resolvedAt` or `_id` directly.
- The search term is regex-escaped before querying, so input like `.*(` cannot break or abuse the query.
- `app.js` is separate from `server.js` so tests can import the app without opening a port.

## Known limitations

- No authentication or multi-user support; anyone who can reach the API can edit incidents.
- No editing of title/description from the UI (the API supports it).
- Search is a case-insensitive regex, not a text index; fine for small data, not for very large collections.
- No real-time updates; the list refreshes after your own actions.
- Frontend has no automated tests; it was verified manually.
