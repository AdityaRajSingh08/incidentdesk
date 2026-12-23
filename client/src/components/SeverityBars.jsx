import { motion } from 'motion/react';
import { SEVERITIES, capitalize } from '../format.js';
import { spring } from './animations.js';

export function SeverityBars({ counts }) {
  const largest = Math.max(1, ...Object.values(counts));

  return (
    <dl className="bars">
      {SEVERITIES.map((severity, index) => (
        <div key={severity} className={`bar-row severity-${severity}`}>
          <dt>{capitalize(severity)}</dt>
          <dd>
            <span className="bar-track">
              <motion.span
                className="bar-fill"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: counts[severity] / largest }}
                transition={{ ...spring, stiffness: 110, delay: 0.15 + index * 0.08 }}
              />
            </span>
            <span className="bar-count">{counts[severity]}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
