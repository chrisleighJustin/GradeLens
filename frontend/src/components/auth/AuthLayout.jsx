import "../../pages/auth/auth.css";

const SAMPLE_CRITERIA = [
  { label: "Argument", score: 4, max: 5 },
  { label: "Evidence", score: 5, max: 5 },
  { label: "Clarity", score: 3, max: 5 },
];

function Brand({ className = "" }) {
  return (
    <div className={`auth-brand ${className}`}>
      <span className="auth-mark" />
      GradeLens
    </div>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="auth-shell">
      <aside className="auth-aside" aria-hidden="true">
        <Brand />

        <div className="auth-aside-body">
          <p className="auth-kicker">Rubric-based grading</p>
          <h2 className="auth-aside-title">See how every grade was earned.</h2>

          <div className="auth-sample">
            <div className="auth-sample-head">
              <span>Essay 2 · Feedback</span>
              <strong>12 / 15</strong>
            </div>
            {SAMPLE_CRITERIA.map(({ label, score, max }) => (
              <div className="auth-sample-row" key={label}>
                <span>{label}</span>
                <span className="auth-segs">
                  {Array.from({ length: max }, (_, i) => (
                    <i key={i} className={i < score ? "on" : ""} />
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="auth-aside-foot">CSIT321 · Term 1, AY 2026–2027</p>
      </aside>

      <section className="auth-main">
        <div className="auth-panel">
          <Brand className="auth-brand-mobile" />
          <h1 className="auth-title">{title}</h1>
          <p className="auth-sub">{subtitle}</p>

          {children}

          <p className="auth-footer">{footer}</p>
        </div>
      </section>
    </main>
  );
}
