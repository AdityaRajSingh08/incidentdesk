export const SEVERITIES = ['critical', 'high', 'medium', 'low'];
export const STATUSES = ['open', 'investigating', 'resolved'];

// The one step each status can take. The server enforces the same rule.
export const NEXT_STEP = {
  open: { to: 'investigating', label: 'Start investigating' },
  investigating: { to: 'resolved', label: 'Mark as resolved' },
  resolved: { to: 'investigating', label: 'Reopen' },
};

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const formatDate = (value) => dateTime.format(new Date(value));

// For example "2 h 15 min" or "3 d 4 h".
export function formatDuration(ms) {
  const minutes = Math.round(ms / 60000);
  if (minutes < 1) return 'under a minute';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`;
  const days = Math.floor(hours / 24);
  return hours % 24 ? `${days} d ${hours % 24} h` : `${days} d`;
}

export const capitalize = (word) => word[0].toUpperCase() + word.slice(1);
