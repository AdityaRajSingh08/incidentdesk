# IncidentDesk: project plan

Hard deadline: **26 Dec, 7:55 PM IST**. Our target: **submit by 26 Dec, 12 noon**, leaving about 8 hours of buffer.

## 1. Problem

Small teams report outages in chat. Messages get buried, nobody is sure who owns the problem, and there is no record of how it was fixed.

IncidentDesk is one shared place to report an incident, assign it, follow its progress and see how long fixes take. It also suits Frigga Cloud, whose focus is cloud and DevOps.

## 2. Scope

**Must have**
1. Register, log in, log out
2. Create, view, edit and delete incidents
3. Severity (low, medium, high, critical), affected service, assignee
4. Status workflow: open -> investigating -> resolved, with reopening (resolved -> investigating)
5. Timeline on each incident: status changes are recorded automatically, and users add notes
6. Search, filter by status and severity, pagination
7. Dashboard: open count, count by severity, average time to resolve

**After the must-haves:** help chatbot (section 14)

**Only if everything above is finished:** live deployment, CSV export

**Not building:** email alerts, file uploads, multiple teams, admin roles, real-time updates

## 3. User workflow

Register -> dashboard -> report an incident -> assign it -> start investigating -> add notes -> resolve with a resolution summary -> dashboard updates

## 4. Technology

| Part | Choice | Reason |
|---|---|---|
| Frontend | React, Vite, React Router, plain CSS, Motion | Motion handles the animations; the rest stays simple |
| Backend | Node.js, Express | Required |
| Database | MongoDB, Mongoose | Required; MongoDB is already running locally |
| Validation | Zod | Clear rules and error messages |
| Login | bcrypt (bcryptjs), JWT in an httpOnly cookie | Page scripts cannot read the token |
| Tests | Vitest, Supertest | Tests the API against a separate test database |

Language: JavaScript.

## 5. Structure

```
client/src/
  api/          one fetch wrapper
  components/   reusable UI
  context/      logged-in user
  pages/        Login, Register, Dashboard, Incidents, IncidentDetail, IncidentForm
server/src/
  config/       environment and database
  models/       User, Incident
  validators/   Zod schemas
  services/     business rules (status workflow, statistics)
  controllers/  request and response handling
  routes/
  middleware/   auth, validate, errors
server/tests/
```

Request path: route -> auth -> validate -> controller -> service -> model

## 6. Data

**User:** name, email (unique), passwordHash, timestamps

**Incident:** title, description, service, severity, status, reporter (User), assignee (User or null), resolutionSummary, resolvedAt, timeline [{ type, message, author, createdAt }], timestamps

Indexes: status + severity, createdAt

## 7. API

| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in |
| POST | /api/auth/logout | Log out |
| GET | /api/auth/me | Current user |
| GET | /api/users | Names for the assignee list |
| GET | /api/incidents | List with search, filters, pages |
| POST | /api/incidents | Create |
| GET | /api/incidents/:id | Details |
| PATCH | /api/incidents/:id | Edit fields |
| PATCH | /api/incidents/:id/status | Change status |
| POST | /api/incidents/:id/notes | Add a timeline note |
| DELETE | /api/incidents/:id | Delete |
| GET | /api/stats | Dashboard numbers |

Error format: `{ "error": { "message": "...", "fields": {} } }`
Codes: 400 invalid input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict, 500 unexpected

## 8. Rules

- Every incident route requires login
- Any logged-in user can view, edit and update incidents (one shared team)
- Only the reporter can delete an incident
- Invalid status jumps return 409
- Resolving requires a resolution summary
- Reopening clears resolvedAt and keeps the history

## 9. Tests

- **Auth:** register, duplicate email, wrong password, blocked without login
- **Incidents:** create, invalid input, filters, edit, not found, delete by a non-reporter
- **Workflow:** valid changes, invalid jump, resolve without a summary, reopen
- **Stats:** correct counts and average resolution time
- **Manual:** full user workflow in the browser, phone width, server stopped

## 10. Code0 tasks (Aditya does these personally)

These five pieces are left for Code0. For each, save the prompt, a screenshot, what was checked and the result in `docs/code0-log.md`.

1. **Understanding:** ask it to explain the request path, then check that against the code
2. **API:** build the add-note endpoint
3. **Component:** build the severity badge and incident filter bar
4. **Database:** build the average-resolution-time aggregation
5. **Testing or debugging:** write the status workflow tests and fix what they reveal

The log must describe what really happened, including wrong suggestions.

## 11. Schedule (IST)

| When | Work | Done when |
|---|---|---|
| 24 Dec, morning | Install and try Code0; project setup, database, auth | Login works through the API |
| 24 Dec, afternoon | Incident API and workflow; Code0 tasks 1 and 2 | All API routes respond correctly |
| 24 Dec, evening | React setup, login pages, incident list | Can log in and see incidents |
| 25 Dec, morning | Detail, form and timeline; Code0 task 3 | Full workflow works in the browser |
| 25 Dec, afternoon | Dashboard, styling; Code0 task 4 | All must-have features work |
| 25 Dec, evening | Tests and bug fixes; Code0 task 5 | All tests pass; **no new features after this** |
| 26 Dec, 8-10 AM | README, screenshots, fresh-clone check | Works by following the README only |
| 26 Dec, 10-12 | Explanation practice, final check, submit | Link sent |

If we fall behind, cut in this order: deployment, CSV export, help chatbot, pagination, assignee.

## 12. Submission checklist

- [ ] Public GitHub repository, with commits made as the work progresses
- [ ] No `.env`, passwords or keys committed; `.env.example` included
- [ ] README: description, features, technology, architecture, setup, run steps, screenshots, known limitations
- [ ] README: Code0 experience with 3-5 real tasks, plus an honest note on other AI tools used
- [ ] Tests pass and a fresh clone runs
- [ ] Aditya can explain login, the request path, the data model, the status workflow and the aggregation
- [ ] Submission address confirmed (the email only contained a placeholder)

## 13. Risks

| Risk | Response |
|---|---|
| Code0 does not work or needs a paid account | Test it first; email Frigga immediately if blocked |
| OneDrive locks or syncs `node_modules` | Solved: the project lives in a folder outside OneDrive |
| Running out of time | Freeze features on 25 Dec evening and use the cut list |

## 14. Help chatbot

Answers questions about using IncidentDesk, such as "How do I resolve an incident?" or "Who can delete one?"

- **Start:** 25 Dec afternoon, once Code0 tasks 2-4 are done. If it is not working by that evening, leave it out.
- **Screen:** a chat panel that slides in from the corner, in the same style as the app
- **Route:** `POST /api/assistant`, login required, with a limit on message length and on messages per user
- **Knowledge:** one help guide stored in the project and sent with each question. It says so when the guide has no answer.
- **Not included:** reading or changing incidents, or saving conversations
- **API key:** Aditya creates it and puts it in `server/.env`. It never reaches the browser or GitHub.
- **Without a key:** the chat button is hidden and the rest of the app works, so Frigga can run the project without one
- **Tests:** login required, empty and too-long messages, AI service unavailable. Tests use a fake AI reply, so they cost nothing.
