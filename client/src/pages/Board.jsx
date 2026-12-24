import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api/client.js';
import { BoardCard } from '../components/BoardCard.jsx';
import { LiveBadge } from '../components/LiveBadge.jsx';
import { PageState } from '../components/PageState.jsx';
import { ResolveDialog } from '../components/ResolveDialog.jsx';
import { NEXT_STEP, STATUSES, capitalize } from '../format.js';
import { useApi } from '../hooks/useApi.js';

// Which column is under the pointer?
function columnAt(event) {
  const column = document
    .elementsFromPoint(event.clientX, event.clientY)
    .find((element) => element.dataset.column);
  return column?.dataset.column ?? null;
}

export function Board() {
  const columns = {
    open: useApi('/incidents?status=open&limit=50', { live: true }),
    investigating: useApi('/incidents?status=investigating&limit=50', { live: true }),
    resolved: useApi('/incidents?status=resolved&limit=5', { live: true }),
  };
  const lists = Object.values(columns);
  const [dragged, setDragged] = useState(null);
  const [over, setOver] = useState(null);
  const [resolving, setResolving] = useState(null);
  const [message, setMessage] = useState('');

  const reload = () => lists.forEach((list) => list.reload());

  async function move(incident, extra) {
    const { to } = NEXT_STEP[incident.status];
    setMessage('');
    try {
      const { incident: updated } = await api(`/incidents/${incident.id}/status`, {
        method: 'PATCH',
        body: { status: to, ...extra },
      });
      const from = columns[incident.status];
      from.setData({
        ...from.data,
        items: from.data.items.filter((item) => item.id !== incident.id),
        total: from.data.total - 1,
      });
      columns[to].setData({
        ...columns[to].data,
        items: [updated, ...columns[to].data.items.filter((item) => item.id !== incident.id)],
        total: columns[to].data.total + 1,
      });
    } catch (error) {
      reload(); // the board may be out of date, for example if someone else moved the card
      throw error;
    }
  }

  // Resolving needs a description of the fix, so it opens a dialog first.
  function goToNextStep(incident) {
    if (NEXT_STEP[incident.status].to === 'resolved') setResolving(incident);
    else move(incident).catch((error) => setMessage(error.message));
  }

  function handleDrop(incident, event) {
    const target = columnAt(event);
    setDragged(null);
    setOver(null);
    if (!target || target === incident.status) return;
    if (target === NEXT_STEP[incident.status].to) goToNextStep(incident);
    else {
      setMessage(`${capitalize(incident.status)} incidents can only move to ${capitalize(NEXT_STEP[incident.status].to)}.`);
    }
  }

  function columnClass(status) {
    const classes = ['board-column', `is-${status}`];
    if (dragged && NEXT_STEP[dragged.status].to === status) classes.push('can-drop');
    if (dragged && dragged.status !== status && over === status) classes.push('is-over');
    return classes.join(' ');
  }

  const failed = lists.find((list) => list.error);
  if (failed) return <PageState error={failed.error} onRetry={reload} />;
  if (lists.some((list) => !list.data)) return <PageState />;

  return (
    <>
      <div className="page-head">
        <h1>Board <LiveBadge stale={lists.some((list) => list.stale)} /></h1>
        <Link to="/incidents/new" className="button">Report incident</Link>
      </div>
      {message && <p className="alert" role="alert">{message}</p>}

      <div className="board">
        {STATUSES.map((status) => {
          const { items, total } = columns[status].data;
          return (
            <section key={status} className={columnClass(status)} data-column={status} aria-labelledby={`column-${status}`}>
              <h2 id={`column-${status}`}><span className={`status is-${status}`}>{capitalize(status)}</span> <span className="muted">{total}</span></h2>
              <ul>
                {items.map((incident) => (
                  <BoardCard
                    key={incident.id}
                    incident={incident}
                    onDragStart={setDragged}
                    onDragOver={(event) => setOver(columnAt(event))}
                    onDrop={handleDrop}
                    onNext={goToNextStep}
                  />
                ))}
              </ul>
              {total === 0 && <p className="board-empty">Nothing here</p>}
              {total > items.length && <Link to={`/incidents?status=${status}`}>See all {total}</Link>}
            </section>
          );
        })}
      </div>

      {resolving && (
        <ResolveDialog
          incident={resolving}
          onResolve={(resolutionSummary) => move(resolving, { resolutionSummary })}
          onClose={() => setResolving(null)}
        />
      )}
    </>
  );
}
