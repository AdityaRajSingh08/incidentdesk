import { motion } from 'motion/react';
import { Link } from 'react-router';
import { capitalize, formatDate } from '../format.js';
import { riseIn, staggerChildren } from './animations.js';
import { StatusLabel } from './StatusLabel.jsx';

export function IncidentList({ incidents }) {
  return (
    <motion.ul className="incident-list" variants={staggerChildren} initial="hidden" animate="shown">
      {incidents.map((incident) => (
        <motion.li key={incident.id} variants={riseIn}>
          <Link to={`/incidents/${incident.id}`} className={`incident-row severity-${incident.severity}`}>
            <span className="incident-main">
              <strong>{incident.title}</strong>
              <span className="muted">{incident.service} · {formatDate(incident.createdAt)}</span>
            </span>
            <span className="incident-severity">{capitalize(incident.severity)}</span>
            <StatusLabel status={incident.status} />
            <span className="incident-assignee">{incident.assignee?.name ?? 'Unassigned'}</span>
          </Link>
        </motion.li>
      ))}
    </motion.ul>
  );
}
