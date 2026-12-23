import { useState } from 'react';
import { api } from '../api/client.js';
import { FormField } from './FormField.jsx';

export function NoteForm({ incidentId, onChange }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const data = await api(`/incidents/${incidentId}/notes`, { method: 'POST', body: { message } });
      setMessage('');
      onChange(data);
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="note-form" onSubmit={handleSubmit} noValidate>
      <FormField
        as="textarea"
        rows={2}
        label="Add a note"
        name="message"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        error={error && (error.fields.message ?? error.message)}
      />
      <button type="submit" disabled={saving}>Add note</button>
    </form>
  );
}
