import { motion } from 'motion/react';
import { useId } from 'react';

// `as` can be input, textarea or select. For a select, pass the options as children.
export function FormField({ as: Control = 'input', label, error, hint, ...controlProps }) {
  const id = useId();
  const message = error ?? hint;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-control">
        <Control
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? `${id}-message` : undefined}
          {...controlProps}
        />
      </div>
      {message && (
        <motion.p
          key={message}
          id={`${id}-message`}
          className={error ? 'field-error' : 'field-hint'}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
        >
          {message}
        </motion.p>
      )}
    </div>
  );
}
