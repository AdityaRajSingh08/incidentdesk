# Code0 tasks

Do these personally with Code0 in VS Code. Record each one in `code0-log.md` as you go.

## 1. Understanding: the request path
Ask Code0 what happens from clicking "Log in" to the dashboard appearing.
Check its answer against `AuthForm.jsx`, `client.js`, `authRoutes.js`, `authController.js` and `authService.js`.

## 2. API: add a timeline note
`POST /api/incidents/:id/notes` with `{ "message": "..." }`.
- Touch: `incidentValidators.js`, `incidentService.js`, `incidentController.js`, `incidentRoutes.js`
- Message is required, trimmed, at most 2000 characters
- Adds a timeline entry with type `note` and the logged-in user as author, using `$push`
- Returns 201 with `{ incident }`, in the same shape as the other routes; 404 if the incident does not exist
- Check: valid note, empty note (400), unknown id (404), logged out (401)

## 3. Component: severity badge and filter bar
- `SeverityBadge.jsx`: replaces the two `incident-severity` spans (`IncidentList.jsx`, `IncidentDetail.jsx`)
- `IncidentFilters.jsx`: search box, status and severity menus, shown above the list in `Incidents.jsx`
- The page already reads its filters from the address bar, so the bar only updates `setParams`
- Changing a filter must remove `page`, so the user returns to page 1
- Check: each filter, all together, clearing them, back button, phone width

## 4. Database: average resolution time
In `statsService.js`, add `averageResolutionMs` using an aggregation.
- Average of `resolvedAt - createdAt` for resolved incidents only; `null` when there are none
- Show it on the dashboard in a readable form, such as "2 h 15 min"
- Check: calculate one example by hand and compare

## 5. Testing: status workflow
Create `server/tests/workflow.test.js`, following the style of `incidents.test.js`.
- open -> investigating -> resolved works, and `resolvedAt` is set
- open -> resolved returns 409
- Resolving without a summary returns 400
- Reopening clears `resolvedAt` and keeps the timeline
- Check: break a rule in `TRANSITIONS` on purpose and confirm a test fails, then restore it

## After tasks 2, 3 and 4
Update `server/src/assistant/help-guide.md`, so the help assistant knows about notes, filters and the average resolution time.
