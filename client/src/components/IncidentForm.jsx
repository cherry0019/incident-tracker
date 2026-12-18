import { useState, useEffect } from 'react';

const EMPTY = {
  title: '',
  service: '',
  severity: 'medium',
  description: ''
};

export default function IncidentForm({ incidentToEdit, onSave, onCancelEdit }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(incidentToEdit);

  useEffect(() => {
    if (incidentToEdit) {
      setForm({
        title: incidentToEdit.title || '',
        service: incidentToEdit.service || '',
        severity: incidentToEdit.severity || 'medium',
        description: incidentToEdit.description || ''
      });
    } else {
      setForm(EMPTY);
    }
    setError('');
  }, [incidentToEdit]);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 3) {
      return setError('Title must be at least 3 characters');
    }

    if (!form.service.trim()) {
      return setError('Service is required');
    }

    setSaving(true);

    try {
      await onSave(form);
      setForm(EMPTY);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setForm(EMPTY);
    setError('');
    onCancelEdit();
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{isEditing ? 'Edit incident' : 'Report an incident'}</h2>

      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={change}
          maxLength={120}
          placeholder="e.g. Checkout API returning 500s"
        />
      </label>

      <div className="row">
        <label>
          Service
          <input
            name="service"
            value={form.service}
            onChange={change}
            maxLength={60}
            placeholder="e.g. checkout-api"
          />
        </label>

        <label>
          Severity
          <select name="severity" value={form.severity} onChange={change}>
            {['low', 'medium', 'high', 'critical'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Description
        <textarea
          name="description"
          value={form.description}
          onChange={change}
          rows={3}
          maxLength={2000}
        />
      </label>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="row">
        <button className="primary" disabled={saving}>
          {saving
            ? 'Saving…'
            : isEditing
              ? 'Update incident'
              : 'Create incident'}
        </button>

        {isEditing && (
          <button
            type="button"
            className="secondary"
            onClick={cancelEdit}
            disabled={saving}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}