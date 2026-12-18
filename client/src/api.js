const BASE = '/api/incidents';

// Thin fetch wrapper: throws an Error whose message contains the server's validation details.
async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = data.details ? `: ${data.details.join(', ')}` : '';
    throw new Error((data.error || `Request failed (${res.status})`) + details);
  }
  return data;
}

export const listIncidents = (params) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null));
  return request(`${BASE}?${qs}`);
};
export const getStats = () => request(`${BASE}/stats`);
export const createIncident = (body) =>
  request(BASE, { method: 'POST', body: JSON.stringify(body) });
export const updateIncident = (id, body) =>
  request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteIncident = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
