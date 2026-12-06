import { useEffect, useState } from "react";
import {
  createTeacherClass,
  fetchTeacherClasses,
} from "../../api/teacherClasses";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import "./Students.css";

const INPUT_STYLE = {
  boxSizing: "border-box",
  width: "100%",
  height: "40px",
  padding: "8px 12px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  fontSize: "14px",
  background: "#ffffff",
};

const LABEL_STYLE = {
  display: "block",
  marginBottom: "6px",
  fontSize: "13px",
  fontWeight: 600,
  color: "#334155",
};

const CODE_STYLE = {
  fontFamily: "monospace",
  fontSize: "16px",
  fontWeight: 700,
  letterSpacing: "2px",
};

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [classCode, setClassCode] = useState("");
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [term, setTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    fetchTeacherClasses()
      .then(setClasses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const created = await createTeacherClass({
        classCode,
        className,
        section,
        term,
      });
      setClasses((prev) => [created, ...prev]);
      setClassCode("");
      setClassName("");
      setSection("");
      setTerm("");
      setNotice(
        `Created ${created.className}. Share join code ${created.joinCode} with your students.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy(c) {
    try {
      await navigator.clipboard.writeText(c.joinCode);
      setCopiedId(c.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError("Couldn't copy automatically. Select the code and copy it manually.");
    }
  }

  return (
    <>
      <PageHeader
        title="My Classes"
        subtitle="Create classes and share the join code so students can enroll"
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

      <Panel title="Create a new class">
        <form onSubmit={handleCreate} style={{ display: "grid", gap: 16 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(180px, 1fr) minmax(260px, 2fr)",
              gap: 16,
            }}
          >
            <div>
              <label style={LABEL_STYLE}>Course Code</label>
              <input
                type="text"
                required
                placeholder="e.g. CS 310"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value)}
                style={INPUT_STYLE}
              />
            </div>
            <div>
              <label style={LABEL_STYLE}>Class / Subject Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Software Engineering"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                style={INPUT_STYLE}
              />
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 16,
            }}
          >
            <div>
              <label style={LABEL_STYLE}>Section (optional)</label>
              <input
                type="text"
                placeholder="Section A"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                style={INPUT_STYLE}
              />
            </div>
            <div>
              <label style={LABEL_STYLE}>Term (optional)</label>
              <input
                type="text"
                placeholder="AY 2026-2027 · 1st Sem"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                style={INPUT_STYLE}
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="submit"
              disabled={submitting}
              className="st-filter-btn is-active"
              style={{
                height: "40px",
                padding: "0 20px",
                borderRadius: "8px",
                fontWeight: 600,
              }}
            >
              {submitting ? "Creating..." : "Create Class"}
            </button>
          </div>
        </form>
      </Panel>

      <Panel title={`Your Classes (${classes.length})`}>
        {loading ? (
          <p className="dl-sub">Loading classes…</p>
        ) : classes.length === 0 ? (
          <p className="dl-sub">
            You haven't created any classes yet. Create one above to get a join
            code.
          </p>
        ) : (
          <table className="dl-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Section / Term</th>
                <th>Students</th>
                <th>Join Code</th>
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
                  <td className="dl-sub">
                    {c.section} · {c.term}
                  </td>
                  <td>{c.studentCount}</td>
                  <td>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <span style={CODE_STYLE}>{c.joinCode}</span>
                      <button
                        type="button"
                        className="st-filter-btn"
                        onClick={() => handleCopy(c)}
                      >
                        {copiedId === c.id ? "Copied!" : "Copy"}
                      </button>
                    </div>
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