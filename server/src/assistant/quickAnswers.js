// Answers common questions without AI, by looking for known words in the question.
// Keep the answers in line with help-guide.md.

// `words` are the beginnings of words, so "resolv" matches "resolve" and "resolving".
// When two topics match equally well, the first one wins, so specific topics come first.
const TOPICS = [
  {
    words: ['password', 'forgot', 'reset'],
    answer: 'A password needs at least 8 characters. Resetting a forgotten password is not available yet, so you would need to create a new account.',
  },
  {
    words: ['account', 'regist', 'signup', 'login', 'logout', 'log', 'sign'],
    answer: 'Create an account from the "Create an account" link on the login page. A login lasts 7 days, and "Log out" is at the top right.',
  },
  {
    words: ['reopen', 'again', 'undo'],
    answer: 'Open the resolved incident and select "Reopen incident", or use "Reopen" on its card on the Board. It goes back to Investigating and keeps its history.',
  },
  {
    words: ['delet', 'remov'],
    answer: 'Only the person who reported an incident can delete it: open it and select "Delete". This is permanent and removes its timeline too.',
  },
  {
    words: ['assign', 'owner', 'responsib'],
    answer: 'Choose a person under "Assign to" when you report an incident. To change it later, open the incident and select "Edit".',
  },
  {
    words: ['note', 'comment', 'timeline', 'histor'],
    answer: 'Open the incident, type under "Add a note" and select "Add note". The timeline shows all notes and status changes. Notes cannot be edited or deleted.',
  },
  {
    words: ['severit', 'critical', 'high', 'medium', 'low', 'priorit'],
    answer: 'Your team decides, but a common approach is:\nCritical: a main service is down or data is at risk\nHigh: an important feature is broken for many people\nMedium: broken, but people can work around it\nLow: a small problem\nTo change it, open the incident and select "Edit".',
  },
  {
    words: ['resolv', 'fix', 'clos', 'solv', 'complet'],
    answer: 'An incident must be Investigating first. Then open it, describe the fix under "How was it fixed?" and select "Mark as resolved". On the Board, you can drag its card to Resolved instead.',
  },
  {
    words: ['board', 'drag', 'card', 'column', 'move'],
    answer: 'On the Board, drag a card to the next column to change its status. The column that accepts it is outlined. On a phone, use the button on the card.',
  },
  {
    words: ['status', 'investigat', 'workflow', 'step', 'stage', 'start'],
    answer: 'An incident moves from Open to Investigating to Resolved, and steps cannot be skipped. Change it on the incident page or by dragging its card on the Board.',
  },
  {
    words: ['dark', 'light', 'theme', 'colour', 'color'],
    answer: 'Select the half-filled circle at the top of the page to switch between light and dark mode. Your browser remembers the choice.',
  },
  {
    words: ['search', 'find', 'filter', 'shortcut', 'ctrl', 'keyboard'],
    answer: 'Press Ctrl+K (Cmd+K on a Mac) to search from any page. On the Incidents page you can also filter by status and severity.',
  },
  {
    words: ['live', 'refresh', 'reload', 'reconnect', 'realtime', 'sync'],
    answer: 'Pages update by themselves about every 10 seconds. "Reconnecting" means the last update failed, and it keeps trying.',
  },
  {
    words: ['dashboard', 'chart', 'average', 'graph', 'spike', 'line', 'number', 'statistic'],
    answer: 'The Dashboard shows active incidents, their severity, the average time to resolve and a chart of the last 14 days. The moving line spikes orange while a critical incident is active.',
  },
  {
    words: ['email', 'alert', 'notif', 'upload', 'file', 'attach', 'admin', 'role'],
    answer: 'Email or phone alerts, file uploads, separate teams and admin roles are not available.',
  },
  {
    words: ['edit', 'chang', 'updat', 'correct'],
    answer: 'Anyone can edit an incident: open it and select "Edit".',
  },
  {
    words: ['report', 'creat', 'new', 'add', 'rais', 'submit'],
    answer: 'Select "Report incident" on the Dashboard, Board or Incidents page. Fill in the title, affected service, severity and what happened. It starts as Open.',
  },
  {
    words: ['incidentdesk', 'app', 'platform', 'website', 'purpose', 'about'],
    answer: 'IncidentDesk is a shared place for a team to report problems, follow their progress and keep a record of each fix.',
  },
  {
    words: ['hi', 'hello', 'hey', 'help', 'thank'],
    answer: 'Hello! Ask me about reporting, resolving, assigning or finding incidents.',
  },
];

const NO_MATCH =
  'I do not have an answer for that. Try asking about reporting, resolving, reopening, deleting or assigning an incident, or about severity, notes, the Board or search.';

// Short words must match exactly, so "hi" does not match "high" and "log" does not match "logic".
const matches = (word, start) => (start.length <= 3 ? word === start : word.startsWith(start));

export function findQuickAnswer(question) {
  const words = question.toLowerCase().match(/[a-z]+/g) ?? [];
  let best = { score: 0, answer: NO_MATCH };
  for (const topic of TOPICS) {
    const score = topic.words.filter((start) => words.some((word) => matches(word, start))).length;
    if (score > best.score) best = { score, answer: topic.answer };
  }
  return best.answer;
}
