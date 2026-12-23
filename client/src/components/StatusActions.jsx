import { useState } from 'react';
import { api } from '../api/client.js';
import { FormField } from './FormField.jsx';

// Shows only the step that is allowed next. The server enforces the same rule.
export function StatusActions({ incident, onChange }) {
  const [summary, setSummary] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function moveTo(status, extra = {}) {
    setError(null);
    setSaving(true);
    try {
      const data = await api(`/incidents/${incident.id}/status`, {
        method: 'PATCH',
        body: { status, ...extra },
      });
      setSummary('');
      onChange(data);
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }

  function handleResolve(event) {
    event.preventDefault();
    moveTo('resolved', { resolutionSummary: summary });
  }

  const fieldError = error?.fields.resolutionSummary;

  return (
    <div className="status-actions">
      {error && !fieldError && <p className="alert" role="alert">{error.message}</p>}
      {incident.status === 'open' && (
        <button type="button" disabled={saving} onClick={() => moveTo('investigating')}>
          Start investigating
        </button>
      )}
      {incident.status === 'investigating' && (
        <form onSubmit={handleResolve} noValidate>
          <FormField
            as="textarea"
            rows={3}
            label="How was it fixed?"
            name="resolutionSummary"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            error={fieldError}
          />
          <button type="submit" disabled={saving}>Mark as resolved</button>
        </form>
      )}
      {incident.status === 'resolved' && (
        <>
          <p className="resolution"><strong>Fix:</strong> {incident.resolutionSummary}</p>
          <button type="button" className="button-plain" disabled={saving} onClick={() => moveTo('investigating')}>
            Reopen incident
          </button>
        </>
      )}
    </div>
  );
}
