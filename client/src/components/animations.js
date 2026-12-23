// Shared motion settings, so every screen moves the same way.
export const spring = { type: 'spring', stiffness: 260, damping: 26 };

export const staggerChildren = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

export const riseIn = {
  hidden: { opacity: 0, y: 22 },
  shown: { opacity: 1, y: 0, transition: spring },
};
