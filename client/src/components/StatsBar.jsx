export default function StatsBar({ stats }) {
  if (!stats) return null;
  const items = [
    ['Open', stats.byStatus.open, 'open'],
    ['Investigating', stats.byStatus.investigating, 'investigating'],
    ['Resolved', stats.byStatus.resolved, 'resolved'],
    ['Active critical', stats.activeBySeverity.critical, 'critical'],
  ];
  return (
    <section className="stats" aria-label="Incident statistics">
      {items.map(([label, value, tone]) => (
        <div key={label} className={`stat stat-${tone}`}>
          <span className="stat-value">{value}</span>
          <span className="stat-label">{label}</span>
        </div>
      ))}
    </section>
  );
}
