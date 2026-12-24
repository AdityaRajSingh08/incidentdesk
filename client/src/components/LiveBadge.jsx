// Tells people that the page updates by itself, and when it has lost contact.
export function LiveBadge({ stale }) {
  return (
    <span className={`live ${stale ? 'is-stale' : ''}`} role="status">
      {stale ? 'Reconnecting' : 'Live'}
    </span>
  );
}
