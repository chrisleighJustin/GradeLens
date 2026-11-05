import "../styles/auth.css";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="auth-shell">
      <div className="auth-card">
        <div className="auth-content">
          <div className="auth-logo">
            <span className="auth-logo-mark" />
            GradeLens
          </div>

          <h1 className="auth-title">{title}</h1>
          <p className="auth-sub">{subtitle}</p>

          {children}

          <p className="auth-footer">{footer}</p>
        </div>
      </div>
    </main>
  );
}