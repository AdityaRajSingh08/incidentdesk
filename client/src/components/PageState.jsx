// What a page shows while loading or after a failed request.
export function PageState({ error, onRetry }) {
  if (!error) return <div className="skeleton" role="status" aria-label="Loading" />;
  return (
    <div className="empty">
      <p className="alert" role="alert">{error.message}</p>
      {error.status !== 404 && <button type="button" onClick={onRetry}>Try again</button>}
    </div>
  );
}
