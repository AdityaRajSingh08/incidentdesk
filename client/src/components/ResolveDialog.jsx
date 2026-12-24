import { useEffect, useRef, useState } from 'react';
import { FormField } from './FormField.jsx';

// Asks how the incident was fixed. `onResolve` gets the text and may throw an ApiError.
export function ResolveDialog({ incident, onResolve, onClose }) {
  const dialogRef = useRef(null);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onResolve(summary);
      onClose();
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="resolve-title" onClose={onClose}>
      <h2 id="resolve-title">Resolve this incident</h2>
      <p>{incident.title}</p>
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          as="textarea"
          rows={3}
          label="How was it fixed?"
          name="resolutionSummary"
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          error={error && (error.fields.resolutionSummary ?? error.message)}
        />
        <div className="button-row">
          <button type="button" className="button-plain" onClick={() => dialogRef.current.close()}>Cancel</button>
          <button type="submit" disabled={saving}>Mark as resolved</button>
        </div>
      </form>
    </dialog>
  );
}
