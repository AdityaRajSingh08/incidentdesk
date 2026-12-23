import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../api/client.js';
import { FormField } from '../components/FormField.jsx';
import { PageState } from '../components/PageState.jsx';
import { SEVERITIES, capitalize } from '../format.js';
import { useApi } from '../hooks/useApi.js';

const EMPTY = { title: '', service: '', severity: 'medium', assignee: '', description: '' };

export function NewIncident() {
  return <IncidentForm heading="Report an incident" initial={EMPTY} submitLabel="Report incident" />;
}

export function EditIncident() {
  const { id } = useParams();
  const { data, error, reload } = useApi(`/incidents/${id}`);
  if (!data) return <PageState error={error} onRetry={reload} />;

  const { title, service, severity, assignee, description } = data.incident;
  return (
    <IncidentForm
      id={id}
      heading="Edit incident"
      initial={{ title, service, severity, assignee: assignee?.id ?? '', description }}
      submitLabel="Save changes"
    />
  );
}

function IncidentForm({ id, heading, initial, submitLabel }) {
  const navigate = useNavigate();
  const people = useApi('/users');
  const [values, setValues] = useState(initial);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  function field(name) {
    return {
      name,
      value: values[name],
      error: error?.fields[name],
      onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const { incident } = await api(id ? `/incidents/${id}` : '/incidents', {
        method: id ? 'PATCH' : 'POST',
        body: { ...values, assignee: values.assignee || null },
      });
      navigate(`/incidents/${incident.id}`, { replace: Boolean(id) });
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  }

  return (
    <div className="form-page">
      <h1>{heading}</h1>
      <form className="panel" onSubmit={handleSubmit} noValidate>
        {error && <p className="alert" role="alert">{error.message}</p>}
        <FormField label="Title" placeholder="Checkout returns an error" {...field('title')} />
        <FormField label="Affected service" placeholder="Payments API" {...field('service')} />
        <div className="field-pair">
          <FormField as="select" label="Severity" {...field('severity')}>
            {SEVERITIES.map((severity) => (
              <option key={severity} value={severity}>{capitalize(severity)}</option>
            ))}
          </FormField>
          <FormField
            as="select"
            label="Assign to"
            {...field('assignee')}
            error={people.error ? 'Could not load the people list' : error?.fields.assignee}
          >
            <option value="">Nobody yet</option>
            {people.data?.users.map((person) => (
              <option key={person.id} value={person.id}>{person.name}</option>
            ))}
          </FormField>
        </div>
        <FormField
          as="textarea"
          rows={6}
          label="What happened"
          hint="What did you see, and who is affected?"
          {...field('description')}
        />
        <div className="button-row">
          <Link to={id ? `/incidents/${id}` : '/incidents'} className="button button-plain">Cancel</Link>
          <button type="submit" disabled={saving}>{submitLabel}</button>
        </div>
      </form>
    </div>
  );
}
