import { useEffect, useState } from "react";
import { fetchStudentClasses, joinClass } from "../../api/studentClasses";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import "../teacher/Students.css";
import "./Notifications.css";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString([], { dateStyle: "medium" });
}

export default function StudentClasses() {
  const [classes, setClasses] = useState([]);
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetchStudentClasses()
      .then(setClasses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleJoin(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const joined = await joinClass(joinCode);
      setClasses((prev) => [joined, ...prev]);
      setJoinCode("");
      setNotice(`You joined ${joined.className} (${joined.classCode}).`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="My Classes"
        subtitle="Join a class with the code your teacher gave you"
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

      <Panel title="Join a class">
        <form
          onSubmit={handleJoin}
          style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}
        >
          <div>
            <label
              htmlFor="joinCode"
              style={{
                display: "block",
                marginBottom: 6,
                fontSize: 13,
                fontWeight: 600,
                color: "#334155",
              }}
            >
              Join code
            </label>
            <input
              id="joinCode"
              type="text"
              required
              maxLength={6}
              placeholder="e.g. K7XM4P"
              autoComplete="off"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              style={{
                boxSizing: "border-box",
                width: 200,
                height: 40,
                padding: "8px 12px",
                border: "1px solid #cbd5e1",
                borderRadius: 8,
                fontSize: 16,
                fontFamily: "monospace",
                fontWeight: 700,
                letterSpacing: 2,
                background: "#ffffff",
              }}
            />
          </div>
          <button
            type="submit"
            disabled={submitting || joinCode.trim().length === 0}
            className="st-filter-btn is-active"
            style={{
              height: 40,
              padding: "0 20px",
              borderRadius: 8,
              fontWeight: 600,
            }}
          >
            {submitting ? "Joining..." : "Join Class"}
          </button>
        </form>
      </Panel>

      <Panel title={`Joined classes (${classes.length})`}>
        {loading ? (
          <p className="dl-sub">Loading classes…</p>
        ) : classes.length === 0 ? (
          <p className="dl-sub">
            You haven't joined any classes yet. Enter a join code above to get
            started.
          </p>
        ) : (
          <table className="dl-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Teacher</th>
                <th>Section / Term</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>
                      {c.classCode} — {c.className}
                    </strong>
                  </td>
                  <td>{c.teacherName}</td>
                  <td className="dl-sub">
                    {c.section} · {c.term}
                  </td>
                  <td className="dl-sub">{formatDate(c.enrolledAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </>
  );
}