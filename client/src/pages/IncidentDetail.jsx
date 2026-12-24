import { Link, useParams } from 'react-router';
import { DeleteIncident } from '../components/DeleteIncident.jsx';
import { NoteForm } from '../components/NoteForm.jsx';
import { PageState } from '../components/PageState.jsx';
import { SeverityBadge } from '../components/SeverityBadge.jsx';
import { StatusActions } from '../components/StatusActions.jsx';
import { StatusSteps } from '../components/StatusSteps.jsx';
import { Timeline } from '../components/Timeline.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../format.js';
import { useApi } from '../hooks/useApi.js';

export function IncidentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, error, reload, setData } = useApi(`/incidents/${id}`, { live: true });

  if (!data) return <PageState error={error} onRetry={reload} />;
  const { incident } = data;

  return (
    <>
      <Link to="/incidents" className="back-link">All incidents</Link>
      <div className="page-head">
        <h1>{incident.title}</h1>
        <div className="button-row">
          <Link to={`/incidents/${id}/edit`} className="button button-plain">Edit</Link>
          {incident.reporter?.id === user.id && <DeleteIncident incident={incident} />}
        </div>
      </div>

      <section className={`status-panel is-${incident.status}`} aria-label="Status">
        <StatusSteps status={incident.status} />
        <StatusActions incident={incident} onChange={setData} />
      </section>

      <div className="detail-grid">
        <section>
          <h2 className="section-title">What happened</h2>
          <p className="description">{incident.description}</p>
          <dl className="facts">
            <div><dt>Severity</dt><dd><SeverityBadge severity={incident.severity} /></dd></div>
            <div><dt>Service</dt><dd>{incident.service}</dd></div>
            <div><dt>Assigned to</dt><dd>{incident.assignee?.name ?? 'Unassigned'}</dd></div>
            <div><dt>Reported by</dt><dd>{incident.reporter?.name ?? 'Unknown user'}</dd></div>
            <div><dt>Reported</dt><dd>{formatDate(incident.createdAt)}</dd></div>
            {incident.resolvedAt && <div><dt>Resolved</dt><dd>{formatDate(incident.resolvedAt)}</dd></div>}
          </dl>
        </section>
        <section>
          <h2 className="section-title">Timeline</h2>
          <NoteForm incidentId={id} onChange={setData} />
          <Timeline entries={incident.timeline} />
        </section>
      </div>
    </>
  );
}
