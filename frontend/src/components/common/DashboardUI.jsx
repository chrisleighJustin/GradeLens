import "./DashboardUI.css";

export function PageHeader({ title, subtitle, action }) {
  return (
    <header className="dl-page-header">
      <div>
        <h1 className="dl-page-title">{title}</h1>
        {subtitle && <p className="dl-page-sub">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function StatGrid({ stats = [] }) {
  return (
    <div className="dl-stat-grid">
      {stats.map((s) => (
        <div
          key={s.label}
          className={`dl-stat ${s.tone ? `tone-${s.tone}` : ""}`}
        >
          <span className="dl-stat-label">{s.label}</span>
          <strong className="dl-stat-value">{s.value}</strong>
          {s.hint && <span className="dl-stat-hint">{s.hint}</span>}
        </div>
      ))}
    </div>
  );
}

export function Panel({ title, action, children }) {
  return (
    <section className="dl-panel">
      {(title || action) && (
        <div className="dl-panel-head">
          {title && <h2 className="dl-panel-title">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Bar({ value = 0, label }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      className="dl-bar"
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}
