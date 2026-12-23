import { motion } from 'motion/react';
import { capitalize } from '../format.js';
import { spring } from './animations.js';

const STEPS = ['open', 'investigating', 'resolved'];

export function StatusSteps({ status }) {
  const current = STEPS.indexOf(status);

  return (
    <div className={`steps is-${status}`}>
      <div className="steps-line">
        <motion.div
          className="steps-fill"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: current / (STEPS.length - 1) }}
          transition={{ ...spring, stiffness: 90 }}
        />
      </div>
      <ol>
        {STEPS.map((step, index) => (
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
