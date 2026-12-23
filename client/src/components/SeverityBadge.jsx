import { capitalize } from '../format.js';

export function SeverityBadge({ severity }) {
  return <span className={`badge severity-${severity}`}>{capitalize(severity)}</span>;
}
