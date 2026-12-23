import { capitalize } from '../format.js';

export function StatusLabel({ status }) {
  return <span className={`status is-${status}`}>{capitalize(status)}</span>;
}
