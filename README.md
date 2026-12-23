# IncidentDesk

A shared place for small teams to report incidents, see who is working on them and keep a record of how they were fixed.

**The problem:** small teams often report outages in chat. Messages get buried, nobody is sure who owns the problem, and the fix is forgotten.

![Dashboard with active incidents and a spiking signal line](docs/screenshots/dashboard.png)

| Incidents | Incident details |
|---|---|
| ![Incident list with search and filters](docs/screenshots/incidents.png) | ![Incident with its status and timeline](docs/screenshots/incident.png) |

| Login, after a wrong password | On a phone |
|---|---|
| ![Login page with an error](docs/screenshots/login.png) | <img src="docs/screenshots/phone.png" alt="Dashboard on a phone" width="260"> |

The people and incidents shown are sample data.

## Features

- Register, log in and log out
- Report, view, edit and delete incidents, with severity, affected service and assignee
- Status workflow: open → investigating → resolved, with reopening. Steps cannot be skipped, and resolving needs a description of the fix.
- A timeline on each incident with status changes and notes
- Search, filters and pages. Filters are kept in the address, so a filtered list can be shared.
- Dashboard with active incidents, severity counts and average time to resolve. The signal line spikes while a critical incident is active.
- Optional help assistant that answers questions about using the app
- Works on phones, and is set to follow the device's "reduce motion" setting

## Technology

| Part | Used |
|---|---|
| Frontend | React, Vite, React Router, Motion |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Validation and login | Zod, bcryptjs, JSON Web Token in an httpOnly cookie |
| Tests | Vitest, Supertest |
| Help assistant | Claude API (optional) |

## Architecture

```
React client  ->  /api  ->  Express server  ->  MongoDB
                                 |
                                 +-> Claude API (optional help assistant)
```

A request passes through: route → login check → validation → controller → service → model. Business rules, such as which status changes are allowed, are in `server/src/services`.

```
client/src/   api, components, context, hooks, pages
server/src/   config, models, validators, services, controllers, routes, middleware
server/tests/ API tests
```

## Setup

You need Node.js 22.12 or newer (22 or 24) and MongoDB running on your computer.

1. Install the packages:
   ```
   npm run install:all
   ```
   This uses `npm ci`. Plain `npm install` can hit an [npm bug](https://github.com/npm/cli/issues/4828) that leaves out a file the tests need.
2. Copy `server/.env.example` to `server/.env`.
3. Create a secret and paste it after `JWT_SECRET=` in `server/.env`:
   ```
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

## Run

```
npm run dev
```

Open http://localhost:5173 and create an account. If the page says it cannot reach the server, wait a moment and select "Try again".

**Help assistant (optional):** it is hidden until API access is set up. The steps are in `server/.env.example`.

## Tests

```
npm test
```

The tests need MongoDB running. They use a separate database, `incidentdesk_test`, and never call the Claude API.

## API

All routes except register, login, logout and `/api/health` need a login.

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/login`, `/logout` | Accounts |
| GET | `/api/auth/me` | Current user |
| GET | `/api/users` | People who can be assigned |
| GET, POST | `/api/incidents` | List and create |
| GET, PATCH, DELETE | `/api/incidents/:id` | View, edit and delete |
| PATCH | `/api/incidents/:id/status` | Change status |
| POST | `/api/incidents/:id/notes` | Add a note |
| GET | `/api/stats` | Dashboard numbers |
| GET, POST | `/api/assistant` | Help assistant |

## Known limitations

- Everyone who registers joins the same team and sees every incident
- No password reset, email alerts or file uploads
- Other people's changes appear after reloading the page
- Logging out clears the cookie, but a copied token would work until it expires after 7 days
- The interface was checked by hand; the automated tests cover the API only

## AI development experience

**Claude Code** was used for most of the planning, code, tests and documentation.

**Code0**

<!-- TODO before submitting: summarise the 3 tasks from docs/code0-log.md -->
