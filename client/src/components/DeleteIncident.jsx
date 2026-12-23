import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../api/client.js';

export function DeleteIncident({ incident }) {
  const dialogRef = useRef(null);
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setError('');
    setDeleting(true);
    try {
      await api(`/incidents/${incident.id}`, { method: 'DELETE' });
      navigate('/incidents', { replace: true });
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  return (
    <>
      <button type="button" className="button-plain" onClick={() => dialogRef.current.showModal()}>
        Delete
      </button>
      <dialog ref={dialogRef} aria-labelledby="delete-title">
        <h2 id="delete-title">Delete this incident?</h2>
        <p>“{incident.title}” and its timeline will be removed for everyone. This cannot be undone.</p>
        {error && <p className="alert" role="alert">{error}</p>}
        <div className="button-row">
          <button type="button" className="button-plain" onClick={() => dialogRef.current.close()}>
            Keep it
          </button>
          <button type="button" className="button-danger" disabled={deleting} onClick={handleDelete}>
            Delete incident
          </button>
        </div>
      </dialog>
    </>
  );
}
