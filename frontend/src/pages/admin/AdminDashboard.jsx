import { useAuth } from "../../context/useAuth";
import { adminData as d } from "../../services/mockData";
import {
  PageHeader,
  StatGrid,
  Panel,
  Bar,
} from "../../components/common/DashboardUI";

const ROLE_LABEL = {
  ADMIN: "Administrator",
  TEACHER: "Teacher",
  STUDENT: "Student",
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const total = d.usersByRole.reduce((n, r) => n + r.value, 0);

  return (
    <>
      <PageHeader
        title={`Welcome, ${user?.firstName || user?.name || "Admin"}`}
        subtitle="System overview and account activity"
      />
      <StatGrid stats={d.stats} />

      <div className="dl-grid-2">
        <Panel title="Users by role">
          <ul className="dl-list">
            {d.usersByRole.map((r) => (
              <li key={r.label}>
                <div className="dl-row">
                  <strong>{r.label}</strong>
                  <span className="dl-score">{r.value.toLocaleString()}</span>
                </div>
                <Bar
                  value={(r.value / total) * 100}
                  label={`${r.label}: ${Math.round((r.value / total) * 100)} percent of users`}
                />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="System status">
          <ul className="dl-list">
            {d.health.map((h) => (
              <li key={h.label} className="dl-row">
                <strong>{h.label}</strong>
                <span
                  className={`dl-pill ${h.status === "Operational" ? "is-ok" : ""}`}
                >
                  {h.status}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Recent sign-ups">
        <table className="dl-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th className="num">Joined</th>
            </tr>
          </thead>
          <tbody>
            {d.recentUsers.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{ROLE_LABEL[u.role] || u.role}</td>
                <td className="num">{u.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
