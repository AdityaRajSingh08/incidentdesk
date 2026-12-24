import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ActivityChart } from '../components/ActivityChart.jsx';
import { CountUp } from '../components/CountUp.jsx';
import { IncidentList } from '../components/IncidentList.jsx';
import { LiveBadge } from '../components/LiveBadge.jsx';
import { PageState } from '../components/PageState.jsx';
import { SeverityBars } from '../components/SeverityBars.jsx';
import { Signal } from '../components/Signal.jsx';
import { WorkflowTrack } from '../components/WorkflowTrack.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDuration } from '../format.js';
import { useApi } from '../hooks/useApi.js';

const ALERT_EVERY_MS = 3500;
// Days on the chart start at midnight where the reader is.
const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

function greeting(hour = new Date().getHours()) {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// Counts up while `active` is true, which makes the signal spike each time.
function useRepeatingAlert(active) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    const raise = () => setCount((n) => n + 1);
    raise();
    const timer = setInterval(raise, ALERT_EVERY_MS);
    return () => clearInterval(timer);
  }, [active]);
  return count;
}

export function Dashboard() {
  const { user } = useAuth();
  const stats = useApi(`/stats?timezone=${encodeURIComponent(timezone)}`, { live: true });
  const recent = useApi('/incidents?limit=5', { live: true });
  const critical = stats.data?.activeBySeverity.critical ?? 0;
  const alertCount = useRepeatingAlert(critical > 0);

  function reload() {
    stats.reload();
    recent.reload();
  }

  if (!stats.data || !recent.data) {
    return <PageState error={stats.error ?? recent.error} onRetry={reload} />;
  }
  const { active, byStatus, activeBySeverity, averageResolutionMs, activity } = stats.data;
  const total = recent.data.total;

  return (
    <>
      <div className="page-head">
        <h1>{greeting()}, {user.name} <LiveBadge stale={stats.stale || recent.stale} /></h1>
        <Link to="/incidents/new" className="button">Report incident</Link>
      </div>

      <section className="quiet-panel">
        <div>
          {active === 0 ? (
            <h2>All quiet</h2>
          ) : (
            <h2><span className="big-number"><CountUp value={active} /></span> active</h2>
          )}
          {total === 0 && <p>No incidents have been reported yet. They will appear here when your team reports one.</p>}
          {total > 0 && (
            <p>
              {byStatus.open} open, {byStatus.investigating} being investigated, {byStatus.resolved} resolved.
              {critical > 0 && ` ${critical} critical.`}
            </p>
          )}
          {averageResolutionMs !== null && (
            <p className="average">Average time to resolve: <strong>{formatDuration(averageResolutionMs)}</strong></p>
          )}
        </div>
        <Signal alertCount={alertCount} />
      </section>

      {total === 0 ? (
        <>
          <h2 className="section-title">How an incident moves</h2>
          <WorkflowTrack />
        </>
      ) : (
        <div className="dashboard-grid">
          <section>
            <h2 className="section-title">Latest incidents</h2>
            <IncidentList incidents={recent.data.items} />
          </section>
          <section>
            <h2 className="section-title">Active by severity</h2>
            <SeverityBars counts={activeBySeverity} />
            <h2 className="section-title">Last 14 days</h2>
            <ActivityChart activity={activity} />
          </section>
        </div>
      )}
    </>
  );
}
