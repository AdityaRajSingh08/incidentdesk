# IncidentDesk help guide

IncidentDesk is a shared place for a team to report incidents (something broken or not working), follow their progress and keep a record of the fix. Everyone who logs in sees the same incidents.

## Accounts
- Create an account from the "Create an account" link on the login page. A name, an email address and a password of at least 8 characters are needed.
- Each email address can have one account.
- A login lasts 7 days. The "Log out" button is at the top right.
- Resetting a forgotten password, changing an email address and deleting an account are not available.

## Reporting an incident
1. Select "Report incident" on the Dashboard or the Incidents page.
2. Fill in the title, the affected service, the severity and what happened.
3. Optionally choose a person under "Assign to".
4. Select "Report incident". The new incident starts as Open.

## Severity
There are four levels: Critical, High, Medium and Low. The team decides what each one means. A common approach:
- Critical: a main service is down or data is at risk
- High: an important feature is broken for many people
- Medium: something is broken, but people can work around it
- Low: a small problem

## Status
- An incident moves from Open to Investigating to Resolved. Steps cannot be skipped.
- The quickest way is the Board page: drag a card to the next column, or use the button on the card.
- You can also do it on the incident page. To start, open the incident and select "Start investigating".
- To resolve it, describe the fix under "How was it fixed?" and select "Mark as resolved". The description is required.
- To reopen a resolved incident, select "Reopen incident". It returns to Investigating, and its history is kept.
- If a message says someone else just changed the incident, wait a moment and try again.

## Editing, assigning and deleting
- Anyone can edit an incident or change who it is assigned to: open it and select "Edit".
- Only the person who reported an incident can delete it. Deleting is permanent and removes the timeline too.

## Timeline
Each incident has a timeline showing when it was reported, every status change and every note, with the person and time. Changes made with "Edit" are not listed.
To add a note, type it under "Add a note" on the incident page and select "Add note". Anyone can add notes, also after the incident is resolved. Notes cannot be edited or deleted.

## Board
Shows incidents in three columns: Open, Investigating and Resolved. Drag a card to the next column to change its status. While dragging, the column that accepts the card is outlined. On a phone, use the button on the card. Resolving asks how the incident was fixed. The Resolved column shows the 5 most recently fixed, with a link to all of them.

## Search and commands
Press Ctrl+K (Cmd+K on a Mac) or select "Search" at the top. Type to find an incident, open a page, report an incident, change the theme or log out. Use the arrow keys and Enter to choose, and Escape to close.

## Dark mode
Select the half-filled circle at the top of the page to switch between light and dark. The choice is remembered in that browser.

## Live updates
Pages refresh by themselves about every 10 seconds, so there is no need to reload. "Reconnecting" means the last refresh failed; it keeps trying.

## Incidents page
Shows all incidents, newest first, 10 per page. When filtered to Resolved, the most recently fixed come first. Search by title or affected service, and filter by status or severity. The filters work together, and "Clear" removes them all.

## Dashboard
- Shows how many incidents are active (Open or Investigating), the active incidents by severity, and the 5 latest incidents.
- After an incident has been resolved, it also shows the average time to resolve, measured from report to fix.
- The chart shows how many incidents were reported and resolved on each of the last 14 days. Point at a day for its numbers, or select "Show as a table".
- The moving line is calm normally and spikes orange while a critical incident is active.

## Not available
Email or phone alerts, file uploads, separate teams and admin roles.
