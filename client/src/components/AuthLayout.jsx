import { motion } from 'motion/react';
import { useCallback, useState } from 'react';
import { Outlet } from 'react-router';
import { spring } from './animations.js';
import { Brand } from './Brand.jsx';
import { Signal } from './Signal.jsx';

const HEADLINE = ['Something broke.', 'Fix it together.'];

// Stays on screen while switching between login and register, so the signal never restarts.
export function AuthLayout() {
  const [alertCount, setAlertCount] = useState(0);
  const raiseAlert = useCallback(() => setAlertCount((count) => count + 1), []);

  return (
    <main className="auth">
      <div className="auth-brand"><Brand /></div>
      <section className="auth-story">
        <p className="auth-headline">
          {HEADLINE.map((line, index) => (
            <span className="line-mask" key={line}>
              <motion.span
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ ...spring, stiffness: 140, delay: 0.15 + index * 0.14 }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </p>
        <Signal alertCount={alertCount} />
        <motion.p
          className="auth-summary"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          Report an outage, see who is on it, and keep a record of how it was solved.
        </motion.p>
      </section>
      <Outlet context={{ raiseAlert }} />
    </main>
  );
}
