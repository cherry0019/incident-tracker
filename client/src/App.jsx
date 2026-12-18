import { useCallback, useEffect, useState } from 'react';
import * as api from './api.js';
import StatsBar from './components/StatsBar.jsx';
import IncidentForm from './components/IncidentForm.jsx';
import IncidentList from './components/IncidentList.jsx';

export default function App() {
  const [data, setData] = useState({
    items: [],
    total: 0,
    page: 1,
    pages: 1
  });

  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    q: '',
    status: '',
    severity: '',
    page: 1
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingIncident, setEditingIncident] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const [list, s] = await Promise.all([
        api.listIncidents(filters),
        api.getStats()
      ]);

      setData(list);
      setStats(s);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const setFilter = (key, value) => {
    setFilters((f) => ({
      ...f,
      [key]: value,
      page: 1
    }));
  };

  // Create or update an incident
  const saveIncident = async (form) => {
    if (editingIncident) {
      await api.updateIncident(editingIncident._id, form);
      setEditingIncident(null);
    } else {
      await api.createIncident(form);
    }

    await load();
  };

  // Start editing an incident
  const startEdit = (incident) => {
    setEditingIncident(incident);
    setError('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingIncident(null);
  };

  const changeStatus = async (incident, status) => {
    try {
      await api.updateIncident(incident._id, { status });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (incident) => {
    if (!window.confirm(`Delete "${incident.title}"?`)) return;

    try {
      await api.deleteIncident(incident._id);

      if (editingIncident?._id === incident._id) {
        setEditingIncident(null);
      }

      if (data.items.length === 1 && filters.page > 1) {
        setFilters((f) => ({
          ...f,
          page: f.page - 1
        }));
      } else {
        await load();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="container">
      <header>
        <h1>Incident Tracker</h1>
        <p className="sub">
          Log, triage and resolve production incidents.
        </p>
      </header>

      <StatsBar stats={stats} />

      {error && (
        <p className="error banner" role="alert">
          {error}
        </p>
      )}

      <div className="layout">
        <IncidentForm
          incidentToEdit={editingIncident}
          onSave={saveIncident}
          onCancelEdit={cancelEdit}
        />

        <section>
          <div className="filters">
            <input
              type="search"
              placeholder="Search title or service…"
              value={filters.q}
              onChange={(e) => setFilter('q', e.target.value)}
            />

            <select
              value={filters.status}
              onChange={(e) => setFilter('status', e.target.value)}
            >
              <option value="">All statuses</option>
              <option>open</option>
              <option>investigating</option>
              <option>resolved</option>
            </select>

            <select
              value={filters.severity}
              onChange={(e) => setFilter('severity', e.target.value)}
            >
              <option value="">All severities</option>
              <option>low</option>
              <option>medium</option>
              <option>high</option>
              <option>critical</option>
            </select>
          </div>

          {loading && !data.items.length ? (
            <p className="empty">Loading…</p>
          ) : (
            <IncidentList
              items={data.items}
              onStatus={changeStatus}
              onDelete={remove}
              onEdit={startEdit}
            />
          )}

          <nav className="pager" aria-label="Pagination">
            <button
              disabled={filters.page <= 1}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  page: f.page - 1
                }))
              }
            >
              ← Prev
            </button>

            <span>
              Page {data.page} of {data.pages} · {data.total} total
            </span>

            <button
              disabled={filters.page >= data.pages}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  page: f.page + 1
                }))
              }
            >
              Next →
            </button>
          </nav>
        </section>
      </div>
    </main>
  );
}