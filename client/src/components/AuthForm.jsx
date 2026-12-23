import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { riseIn, spring, staggerChildren } from './animations.js';
import { FormField } from './FormField.jsx';

// Shared by the login and register pages, which differ only in their fields.
export function AuthForm({ title, fields, submitLabel, onSubmit, footer }) {
  const { raiseAlert } = useOutletContext();
  const reduceMotion = useReducedMotion();
  const [cardRef, animate] = useAnimate();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ''])));
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err);
      setSubmitting(false);
      raiseAlert();
      if (!reduceMotion) {
        animate(cardRef.current, { x: [0, -12, 9, -6, 3, 0] }, { duration: 0.45 });
      }
    }
  }

  return (
    <div className="auth-card" ref={cardRef}>
      {/* The server validates, so its messages are the only ones shown. */}
      <motion.form
        onSubmit={handleSubmit}
        noValidate
        variants={staggerChildren}
        initial="hidden"
        animate="shown"
      >
        <motion.h1 variants={riseIn}>{title}</motion.h1>
        <AnimatePresence initial={false}>
          {error && (
            <motion.div
              className="alert-wrap"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={spring}
            >
              <p className="alert" role="alert">{error.message}</p>
            </motion.div>
          )}
        </AnimatePresence>
        {fields.map((field) => (
          <motion.div variants={riseIn} key={field.name}>
            <FormField
              {...field}
              value={values[field.name]}
              onChange={handleChange}
              error={error?.fields?.[field.name]}
            />
          </motion.div>
        ))}
        <motion.div variants={riseIn}>
          <button type="submit" className="button-wide" disabled={submitting}>
            {submitting ? 'Please wait…' : submitLabel}
          </button>
        </motion.div>
        <motion.p variants={riseIn} className="form-footer">{footer}</motion.p>
      </motion.form>
    </div>
  );
}
