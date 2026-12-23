import { motion } from 'motion/react';

export function Brand() {
  return (
    <span className="brand">
      <svg viewBox="0 0 32 20" width="32" height="20" aria-hidden="true">
        <motion.path
          d="M1 11h8l3-8 6 15 4-10 2 3h7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
        />
      </svg>
      IncidentDesk
    </span>
  );
}
