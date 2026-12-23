# Code0 tasks

Three short uses of Code0, done personally by Aditya. Open **CodeZero: Open Chat** in VS Code, stay in Normal mode, and paste each prompt. Commit first, so any change can be undone.

For each one, take a screenshot and fill in `code0-log.md` with what really happened, including anything Code0 got wrong.

## 1. Understand the login
> Explain what happens from clicking Log in to the dashboard appearing in this project. Name each file involved, in order.

Check: open each file it names and confirm what it says.

## 2. Review the security
> Review server/src/services/authService.js, server/src/middleware/requireAuth.js and server/src/routes/authRoutes.js for security problems. For each problem, say how someone could use it and how serious it is. Do not change any files.

Check: decide whether each point is real. Fix a real one, or write down why it is not a problem.

## 3. Write a test
> In server/tests/incidents.test.js, add one test that checks a person who did not report an incident can still edit its title. Follow the style of the existing tests and change nothing else.

Check: read the change before accepting it, then run `npm test`.
To prove the test works, change the title it expects, confirm that it fails, then change it back.
