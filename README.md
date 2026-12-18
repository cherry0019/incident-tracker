# Incident Tracker

A MERN-stack application for logging, tracking, investigating, and resolving production incidents. It provides a centralized dashboard for DevOps teams to monitor service failures and manage incident lifecycles.

## Problem Statement

During production outages, incident information can become scattered across chat messages, emails, and team discussions.

Incident Tracker provides a centralized platform where teams can report incidents, assign severity, track investigation progress, and monitor resolution status.

## Features

- Create incidents with title, service, severity, and description.
- Edit existing incident details.
- Manage incident lifecycle: Open → Investigating → Resolved.
- Reopen resolved incidents.
- Search incidents by title or service.
- Filter incidents by status and severity.
- Paginate incident listings.
- Dashboard statistics for incident statuses and active severity levels.
- Delete incidents with confirmation.
- Client-side and server-side validation.
- API rate limiting for request protection.
- HTTP security headers using Helmet.
- Responsive interface with light and dark mode.

## Technologies Used

| Layer | Technologies |
|---|---|
| Database | MongoDB, Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React 18, Vite |
| Testing | Jest, Supertest, mongodb-memory-server |
| Security | Helmet, express-rate-limit |

## Project Architecture

```text
incident-tracker/
│
├── client/
│   ├── src/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── components/
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── src/
│   │   ├── models/
│   │   │   └── Incident.js
│   │   ├── controllers/
│   │   │   └── incidentController.js
│   │   ├── routes/
│   │   │   └── incidentRoutes.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   │   └── incidents.test.js
│   └── package.json
│
├── docs/
│   ├── dashboard.png
│   └── create.png
│
├── .gitignore
└── README.md
```

## Application Screenshots

### Dashboard

The dashboard displays incident statistics, incident details, severity levels, and status management options.

![Incident Tracker Dashboard](docs/dashboard.png)

### Form Validation

The application validates user input and displays appropriate error messages when required fields are invalid.

![Incident Form Validation](docs/create.png)

## Application Workflow

1. Users report production incidents through the React interface.
2. The frontend sends API requests to the Express backend.
3. Express routes requests to the appropriate controllers.
4. Controllers validate and process incident information.
5. Mongoose communicates with MongoDB to store and retrieve records.
6. The frontend displays updated incident information and statistics.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/incidents` | Retrieve incidents |
| GET | `/api/incidents/stats` | Retrieve dashboard statistics |
| GET | `/api/incidents/:id` | Retrieve a specific incident |
| POST | `/api/incidents` | Create an incident |
| PUT | `/api/incidents/:id` | Update an incident |
| DELETE | `/api/incidents/:id` | Delete an incident |

### HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Resource deleted |
| 400 | Invalid request or validation error |
| 404 | Resource not found |
| 500 | Internal server error |

## Installation and Setup

### Prerequisites

- Node.js 18 or later
- MongoDB Community Server
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/cherry0019/incident-tracker.git
cd incident-tracker
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the server directory:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/incident-tracker
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Configure the frontend

Open another terminal from the project root:

```bash
cd client
npm install
```

## Running the Application

Start MongoDB Server first.

### Backend

From the server directory:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### Frontend

From the client directory:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## Testing

The backend uses Jest and Supertest to test API functionality.

Run the tests from the server directory:

```bash
npm test
```

### Automated Test Results

**Test execution result: 16/16 passed.**

| Metric | Result |
|---|---|
| Test Suites Passed | 1 |
| Total Test Suites | 1 |
| Tests Passed | 16 |
| Total Tests | 16 |
| Test Pass Rate | 100% |

### Tested Functionalities

- Incident creation and validation.
- Mass-assignment protection.
- Incident retrieval.
- Search and filtering.
- Pagination.
- Incident updates.
- Resolution timestamp management.
- Invalid ID handling.
- Incident deletion.
- Dashboard statistics.
- Unknown route handling.

Manual frontend testing was also performed for incident creation, editing, status updates, search, filtering, deletion, and persistence workflows.

### Frontend Build Verification

The production frontend build was successfully verified using:

```bash
npm run build
```

## Design Decisions

- Incident updates use `findById()` and `save()` to ensure validation and lifecycle hooks execute.
- Controllers whitelist editable fields to prevent unauthorized field modifications.
- Search input is regex-escaped to prevent unsafe query patterns.
- The Express application is separated from the server startup file to support automated testing.
- Helmet is used to configure HTTP security headers.
- Express rate limiting helps protect API endpoints from excessive requests.

## AI Development Experience

AI tools were used as development assistants during implementation, debugging, and code improvement.

### Tools Used

- ChatGPT
- Continue VS Code extension with Gemini API

### Development Activities

1. **Project Understanding:** Used AI assistance to understand the project structure, application workflow, and responsibilities of frontend and backend components.
2. **Backend Improvements:** Received assistance with reviewing API implementation and identifying opportunities for security improvements.
3. **Debugging:** Used AI assistance to investigate development errors and resolve implementation issues.
4. **Feature Development:** Used AI assistance while implementing the incident editing functionality.
5. **Testing:** Reviewed test results and verified application behavior after code changes.

AI-generated suggestions were reviewed, implemented, and tested during development.

**Note:** The Code0 VS Code extension was not used during this implementation. Continue and ChatGPT were the AI tools used.

## Known Limitations

- No authentication or multi-user support.
- Search uses case-insensitive regular expressions rather than a dedicated text index.
- No real-time updates between multiple users.
- Frontend automated tests are not currently implemented; frontend functionality was verified manually.

## Future Enhancements

- User authentication and authorization.
- Multi-user incident assignment.
- Real-time incident notifications.
- Frontend automated testing.
- Advanced reporting and analytics.

---

**Project:** Incident Tracker  
**Architecture:** MERN Stack  
**Testing:** Jest and Supertest  
**Backend Test Result:** 16/16 Passed