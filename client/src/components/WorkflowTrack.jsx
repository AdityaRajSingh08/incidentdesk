import { motion } from 'motion/react';
import { riseIn, staggerChildren } from './animations.js';

const steps = [
  { status: 'open', title: 'Open', text: 'Someone reports what is broken and how serious it is.' },
  { status: 'investigating', title: 'Investigating', text: 'One person takes it and adds notes as they learn more.' },
  { status: 'resolved', title: 'Resolved', text: 'The fix is written down, so the next one is quicker.' },
];

export function WorkflowTrack() {
  return (
    <motion.ol className="track" variants={staggerChildren} initial="hidden" animate="shown">
      {steps.map(({ status, title, text }) => (
        <motion.li key={status} className={`track-step is-${status}`} variants={riseIn}>
          <span className="track-dot" aria-hidden="true" />
          <h3>{title}</h3>
          <p>{text}</p>
        </motion.li>
      ))}
    </motion.ol>
  );
}
