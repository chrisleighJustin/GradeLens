import { useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { fetchAdminUsers, updateAdminUser } from "../../api/admin";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import "../teacher/Students.css";

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [savingId, setSavingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetchAdminUsers()
      .then(setUsers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleRoleChange(targetUser, newRole) {
    if (targetUser.role === newRole) return;
    setSavingId(targetUser.id);
    setError("");
    setNotice("");
    try {
      const updated = await updateAdminUser(targetUser.id, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? updated : u))
      );
      setNotice(`Updated ${updated.fullName}'s role to ${updated.role}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  async function handleStatusToggle(targetUser) {
    const nextStatus =
      targetUser.accountStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setSavingId(targetUser.id);
    setError("");
    setNotice("");
    try {
      const updated = await updateAdminUser(targetUser.id, {
        accountStatus: nextStatus,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? updated : u))
      );
      setNotice(
        `${updated.fullName} is now ${updated.accountStatus.toLowerCase()}.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q);
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <>
      <PageHeader
        title="User Management"
        subtitle="Manage account roles and active status across GradeLens"
      />

      {error && (
        <div className="nt-error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div
          className="dl-pill st-pill-ok"
          style={{ marginBottom: 14, display: "inline-block" }}
        >
          {notice}
        </div>
      )}

      <Panel title={`Registered Accounts (${filteredUsers.length})`}>
        <div className="st-toolbar">
          <input
            type="search"
            className="st-search"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="st-filters">
            {["ALL", "ADMIN", "TEACHER", "STUDENT"].map((r) => (
              <button
                key={r}
                type="button"
                className={`st-filter-btn ${
                  roleFilter === r ? "is-active" : ""
                }`}
                onClick={() => setRoleFilter(r)}
              >
                {r === "ALL" ? "All Roles" : r}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="dl-sub">Loading accounts…</p>
        ) : filteredUsers.length === 0 ? (
          <p className="dl-sub">No users match your filter.</p>
        ) : (
          <div className="st-table-wrap">
            <table className="st-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isSelf = Number(currentUser?.id) === Number(u.id);
                  const isSaving = savingId === u.id;

                  return (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.fullName}</strong>
                        {isSelf && (
                          <span
                            className="dl-pill st-pill-muted"
                            style={{ marginLeft: 8 }}
                          >
                            You
                          </span>
                        )}
                        <div className="dl-sub">{u.email}</div>
                      </td>
                      <td>
                        <select
                          value={u.role}
                          disabled={isSelf || isSaving}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          style={{
                            padding: "6px 10px",
                            borderRadius: 6,
                            border: "1px solid #cbd5e1",
                            background: "#fff",
                          }}
                        >
                          <option value="STUDENT">STUDENT</option>
                          <option value="TEACHER">TEACHER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td>
                        <span
                          className={`dl-pill ${
                            u.accountStatus === "ACTIVE"
                              ? "st-pill-ok"
                              : "st-pill-warn"
                          }`}
                        >
                          {u.accountStatus}
                        </span>
                      </td>
                      <td className="dl-sub">
                        {u.createdAt
                          ? new Date(u.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="st-filter-btn"
                          disabled={isSelf || isSaving}
                          onClick={() => handleStatusToggle(u)}
                        >
                          {u.accountStatus === "ACTIVE"
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}