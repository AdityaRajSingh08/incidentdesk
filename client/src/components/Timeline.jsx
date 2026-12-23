import { AnimatePresence, motion } from 'motion/react';
import { formatDate } from '../format.js';
import { spring } from './animations.js';

export function Timeline({ entries }) {
  const newestFirst = [...entries].reverse();

  return (
    <ol className="timeline">
      <AnimatePresence initial={false}>
        {newestFirst.map((entry) => (
          <motion.li
            key={entry.id}
            layout="position"
            className={`timeline-entry is-${entry.status ?? 'note'}`}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={spring}
          >
            <p>{entry.message}</p>
            <p className="timeline-meta">
              {entry.author?.name ?? 'Unknown user'} · {formatDate(entry.createdAt)}
            </p>
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
}
