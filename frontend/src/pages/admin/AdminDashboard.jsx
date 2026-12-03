import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { fetchAdminOverview } from "../../api/admin";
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
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminOverview()
      .then(setOverview)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    {
      label: "Total Users",
      value: loading || !overview ? "—" : overview.totalUsers,
      hint: overview ? `${overview.activeUsers} active accounts` : "Loading...",
      tone: "ok",
    },
    {
      label: "Assignments",
      value: loading || !overview ? "—" : overview.totalAssignments,
      hint: overview ? `${overview.totalRubrics} rubrics configured` : "",
    },
    {
      label: "Submissions",
      value: loading || !overview ? "—" : overview.totalSubmissions,
      hint: "Student work turned in",
    },
    {
      label: "Released Grades",
      value: loading || !overview ? "—" : overview.releasedGrades,
      hint: "Published to students",
      tone: "ok",
    },
  ];

  const totalUsers = overview?.totalUsers || 1;
  const usersByRole = overview
    ? [
        { label: "Students", value: overview.studentCount },
        { label: "Teachers", value: overview.teacherCount },
        { label: "Administrators", value: overview.adminCount },
      ]
    : [];

  return (
    <>
      <PageHeader
        title={`Welcome, ${user?.firstName || user?.name || "Admin"}`}
        subtitle="System overview and account activity"
      />

      {error && (
        <div className="nt-error" role="alert">
          {error}
        </div>
      )}

      <StatGrid stats={stats} />

      <div className="dl-grid-2">
        <Panel
          title="Users by role"
          action={
            <Link to="/admin/users" className="dl-sub">
              Manage users →
            </Link>
          }
        >
          {loading ? (
            <p className="dl-sub">Loading role breakdown…</p>
          ) : (
            <ul className="dl-list">
              {usersByRole.map((r) => (
                <li key={r.label}>
                  <div className="dl-row">
                    <strong>{r.label}</strong>
                    <span className="dl-score">{r.value}</span>
                  </div>
                  <Bar
                    value={(r.value / totalUsers) * 100}
                    label={`${r.label}: ${r.value} users`}
                  />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Platform summary">
          <ul className="dl-list">
            <li className="dl-row">
              <strong>Authentication & JWT</strong>
              <span className="dl-pill is-ok">Operational</span>
            </li>
            <li className="dl-row">
              <strong>Database Persistence</strong>
              <span className="dl-pill is-ok">Connected</span>
            </li>
            <li className="dl-row">
              <strong>Rubric & Grading Engine</strong>
              <span className="dl-pill is-ok">Active</span>
            </li>
            <li className="dl-row">
              <strong>Notification Dispatch</strong>
              <span className="dl-pill is-ok">Active</span>
            </li>
          </ul>
        </Panel>
      </div>

      <Panel
        title="Recent sign-ups"
        action={
          <Link to="/admin/users" className="dl-sub">
            View all users →
          </Link>
        }
      >
        {loading ? (
          <p className="dl-sub">Loading accounts…</p>
        ) : !overview || overview.recentUsers.length === 0 ? (
          <p className="dl-sub">No accounts registered yet.</p>
        ) : (
          <table className="dl-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th className="num">Joined</th>
              </tr>
            </thead>
            <tbody>
              {overview.recentUsers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.fullName}</strong>
                  </td>
                  <td>{u.email}</td>
                  <td>{ROLE_LABEL[u.role] || u.role}</td>
                  <td>
                    <span
                      className={`dl-pill ${
                        u.accountStatus === "ACTIVE" ? "is-ok" : ""
                      }`}
                    >
                      {u.accountStatus}
                    </span>
                  </td>
                  <td className="num">
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </>
  );
}