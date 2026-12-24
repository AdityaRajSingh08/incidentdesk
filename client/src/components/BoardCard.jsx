import { motion } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { NEXT_STEP, formatDuration } from '../format.js';
import { spring } from './animations.js';
import { SeverityBadge } from './SeverityBadge.jsx';

// On touch screens a drag would fight with scrolling, so the button does the same job there.
const canDrag = window.matchMedia('(pointer: fine)').matches;

function age({ createdAt, resolvedAt }) {
  if (resolvedAt) return `Fixed in ${formatDuration(new Date(resolvedAt) - new Date(createdAt))}`;
  return `Open for ${formatDuration(Date.now() - new Date(createdAt))}`;
}

export function BoardCard({ incident, onDragStart, onDragOver, onDrop, onNext }) {
  const wasDragged = useRef(false);

  return (
    <motion.li
      layout
      // The same layoutId in another column makes the card fly there.
      layoutId={incident.id}
      className={`board-card severity-${incident.severity}`}
      transition={spring}
      drag={canDrag}
      dragSnapToOrigin
      whileDrag={{ scale: 1.04, rotate: 2, zIndex: 5 }}
      onPointerDown={() => { wasDragged.current = false; }}
      onDragStart={() => { wasDragged.current = true; onDragStart(incident); }}
      onDrag={(event) => onDragOver(event)}
      onDragEnd={(event) => onDrop(incident, event)}
      // Letting go of a card must not also open it.
      onClickCapture={(event) => wasDragged.current && event.preventDefault()}
    >
      <Link to={`/incidents/${incident.id}`} draggable={false}>{incident.title}</Link>
      <p className="muted">{incident.service} · {incident.assignee?.name ?? 'Unassigned'}</p>
      <p className="board-card-foot">
        <SeverityBadge severity={incident.severity} />
        <span className="muted">{age(incident)}</span>
      </p>
      <button type="button" className="button-plain" onClick={() => onNext(incident)}>
        {NEXT_STEP[incident.status].label}
        <span className="visually-hidden">: {incident.title}</span>
      </button>
    </motion.li>
  );
}
