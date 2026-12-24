import { Link, useSearchParams } from 'react-router';
import { IncidentFilters } from '../components/IncidentFilters.jsx';
import { IncidentList } from '../components/IncidentList.jsx';
import { PageState } from '../components/PageState.jsx';
import { useApi } from '../hooks/useApi.js';

export function Incidents() {
  // The address bar holds the filters (search, status, severity, page), so a
  // filtered list can be bookmarked, shared and reached with the back button.
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const { data, error, loading, reload } = useApi(`/incidents${query ? `?${query}` : ''}`, { live: true });
  const filtered = ['search', 'status', 'severity'].some((name) => params.get(name));

  function goToPage(page) {
    const next = new URLSearchParams(params);
    next.set('page', page);
    setParams(next);
  }

  return (
    <>
      <div className="page-head">
        <h1>Incidents</h1>
        <Link to="/incidents/new" className="button">Report incident</Link>
      </div>

      <IncidentFilters />
      {!data && <PageState error={error} onRetry={reload} />}
      {data && data.items.length === 0 && (
        <div className="empty">
          <h2>{filtered || data.total > 0 ? 'Nothing matches' : 'No incidents yet'}</h2>
          <p>{filtered || data.total > 0 ? <Link to="/incidents">Show all incidents</Link> : 'When something breaks, report it here.'}</p>
        </div>
      )}
      {data && data.items.length > 0 && (
        <div aria-busy={loading}>
          <IncidentList incidents={data.items} />
          {data.pages > 1 && (
            <nav className="pager" aria-label="Pages">
              <button type="button" className="button-plain" disabled={data.page === 1} onClick={() => goToPage(data.page - 1)}>
                Previous
              </button>
              <span>Page {data.page} of {data.pages}</span>
              <button type="button" className="button-plain" disabled={data.page === data.pages} onClick={() => goToPage(data.page + 1)}>
                Next
              </button>
            </nav>
          )}
        </div>
      )}
    </>
  );
}
