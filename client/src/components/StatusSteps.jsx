import { motion } from 'motion/react';
import { STATUSES, capitalize } from '../format.js';
import { spring } from './animations.js';

export function StatusSteps({ status }) {
  const current = STATUSES.indexOf(status);

  return (
    <div className={`steps is-${status}`}>
      <div className="steps-line">
        <motion.div
          className="steps-fill"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: current / (STATUSES.length - 1) }}
          transition={{ ...spring, stiffness: 90 }}
        />
      </div>
      <ol>
        {STATUSES.map((step, index) => (
          <li
            key={step}
            className={index <= current ? 'reached' : ''}
            aria-current={index === current ? 'step' : undefined}
          >
            {capitalize(step)}
          </li>
        ))}
      </ol>
    </div>
  );
}
