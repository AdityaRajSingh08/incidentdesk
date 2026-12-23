export const SEVERITIES = ['critical', 'high', 'medium', 'low'];

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const formatDate = (value) => dateTime.format(new Date(value));
export const capitalize = (word) => word[0].toUpperCase() + word.slice(1);
