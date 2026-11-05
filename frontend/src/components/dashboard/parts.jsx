// Small presentational building blocks shared by all three dashboards.

export function PageHeader({ title, subtitle }) {
  return (
    <div className="dl-page-head">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

export function StatGrid({ stats }) {
  return (
    <div className="dl-stats">
      {stats.map((s) => (
        <div key={s.label} className={`dl-stat ${s.tone ? `tone-${s.tone}` : ""}`}>
          <span className="dl-stat-label">{s.label}</span>
          <span className="dl-stat-value">{s.value}</span>
          <span className="dl-stat-hint">{s.hint}</span>
        </div>
      ))}
    </div>
  );
}

export function Panel({ title, action, children, className = "" }) {
  return (
    <section className={`dl-panel ${className}`}>
      <div className="dl-panel-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

// Horizontal bar, `value` is a percentage 0-100.
export function Bar({ value, label }) {
  return (
    <div
      className="dl-bar"
      role="img"
      aria-label={label ?? `${Math.round(value)} percent`}
    >
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}
