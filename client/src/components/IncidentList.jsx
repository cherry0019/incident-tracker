const NEXT = {
  open: 'investigating',
  investigating: 'resolved',
  resolved: 'open'
};

const NEXT_LABEL = {
  open: 'Start investigating',
  investigating: 'Mark resolved',
  resolved: 'Reopen'
};

const fmt = (d) => new Date(d).toLocaleString();

export default function IncidentList({ items, onStatus, onDelete, onEdit }) {
  if (!items.length) {
    return <p className="empty">No incidents match your filters.</p>;
  }

  return (
    <ul className="list">
      {items.map((i) => (
        <li key={i._id} className={`card incident sev-${i.severity}`}>
          <div className="incident-head">
            <h3>{i.title}</h3>
            <span className={`badge sev-${i.severity}`}>
              {i.severity}
            </span>
            <span className={`badge status-${i.status}`}>
              {i.status}
            </span>
          </div>

          <p className="meta">
            {i.service} · opened {fmt(i.createdAt)}
            {i.resolvedAt && ` · resolved ${fmt(i.resolvedAt)}`}
          </p>

          {i.description && <p>{i.description}</p>}

          <div className="actions">
            <button onClick={() => onEdit(i)}>
              Edit
            </button>

            <button onClick={() => onStatus(i, NEXT[i.status])}>
              {NEXT_LABEL[i.status]}
            </button>

            <button className="danger" onClick={() => onDelete(i)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}