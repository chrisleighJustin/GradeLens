import { Fragment, useEffect, useState } from "react";
import {
  createAdminClass,
  enrollStudentInClass,
  fetchAdminClasses,
  fetchAdminUsers,
  removeStudentFromClass,
  toggleAdminClassStatus,
} from "../../api/admin";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import "../teacher/Students.css";

const INPUT_STYLE = {
  boxSizing: "border-box",
  width: "100%",
  maxWidth: "100%",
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

export default function AdminClasses() {
  const [classes, setClasses] = useState([]);
  const [users, setUsers] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [selectedStudentByClass, setSelectedStudentByClass] = useState({});

  const [classCode, setClassCode] = useState("");
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("Section A");
  const [term, setTerm] = useState("AY 2026-2027 · 1st Sem");
  const [teacherId, setTeacherId] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    Promise.all([fetchAdminClasses(), fetchAdminUsers()])
      .then(([classList, userList]) => {
        setClasses(classList);
        setUsers(userList);
        const firstTeacher = userList.find((u) => u.role === "TEACHER");
        if (firstTeacher) setTeacherId(String(firstTeacher.id));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const teachers = users.filter((u) => u.role === "TEACHER");
  const students = users.filter((u) => u.role === "STUDENT");

  async function handleCreateClass(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const created = await createAdminClass({
        classCode,
        className,
        section,
        term,
        teacherId: Number(teacherId),
      });
      setClasses((prev) => [created, ...prev]);
      setClassCode("");
      setClassName("");
      setNotice(`Created class ${created.classCode} — ${created.className}.`);
      setExpandedId(created.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(classItem) {
    setError("");
    setNotice("");
    try {
      const updated = await toggleAdminClassStatus(classItem.id);
      setClasses((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
      setNotice(`${updated.classCode} is now ${updated.status}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleEnroll(classId) {
    const studentId = Number(selectedStudentByClass[classId]);
    if (!studentId) return;
    setError("");
    setNotice("");
    try {
      const updated = await enrollStudentInClass(classId, studentId);
      setClasses((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
      setSelectedStudentByClass((prev) => ({ ...prev, [classId]: "" }));
      setNotice(`Enrolled student in ${updated.classCode}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemoveStudent(classId, studentId) {
    setError("");
    setNotice("");
    try {
      const updated = await removeStudentFromClass(classId, studentId);
      setClasses((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
      setNotice(`Removed student from ${updated.classCode}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader
        title="Classes & Enrollment"
        subtitle="Create courses, assign instructors, and manage student rosters"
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
        <form onSubmit={handleCreateClass} style={{ display: "grid", gap: 16 }}>
          {/* Row 1: Course Code & Course Title */}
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
              <label style={LABEL_STYLE}>Course Title</label>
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

          {/* Row 2: Section, Term & Assigned Teacher */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 16,
            }}
          >
            <div>
              <label style={LABEL_STYLE}>Section</label>
              <input
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                style={INPUT_STYLE}
              />
            </div>

            <div>
              <label style={LABEL_STYLE}>Term</label>
              <input
                type="text"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                style={INPUT_STYLE}
              />
            </div>

            <div>
              <label style={LABEL_STYLE}>Assigned Teacher</label>
              <select
                required
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
                style={INPUT_STYLE}
              >
                {teachers.length === 0 && (
                  <option value="">No teachers available</option>
                )}
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 3: Action Button */}
          <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 4 }}>
            <button
              type="submit"
              disabled={submitting || teachers.length === 0}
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

      <Panel title={`All Classes (${classes.length})`}>
        {loading ? (
          <p className="dl-sub">Loading classes…</p>
        ) : classes.length === 0 ? (
          <p className="dl-sub">
            No classes created yet. Use the form above to add your first class.
          </p>
        ) : (
          <div className="st-table-wrap">
            <table className="st-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Section & Term</th>
                  <th>Instructor</th>
                  <th>Enrolled</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((c) => {
                  const isExpanded = expandedId === c.id;
                  const enrolledIds = new Set(
                    c.students.map((s) => s.studentId)
                  );
                  const availableStudents = students.filter(
                    (s) => !enrolledIds.has(s.id)
                  );

                  return (
                    <Fragment key={c.id}>
                      <tr
                        className="st-row"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : c.id)
                        }
                      >
                        <td>
                          <strong>
                            {c.classCode} — {c.className}
                          </strong>
                        </td>
                        <td className="dl-sub">
                          {c.section} · {c.term}
                        </td>
                        <td>
                          <div>{c.teacherName}</div>
                          <span className="dl-sub">{c.teacherEmail}</span>
                        </td>
                        <td>
                          <strong>{c.students.length}</strong> students{" "}
                          <span className="dl-sub">
                            {isExpanded ? "▲" : "▼"}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`dl-pill ${
                              c.status === "ACTIVE"
                                ? "st-pill-ok"
                                : "st-pill-muted"
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="st-filter-btn"
                            onClick={() => handleToggleStatus(c)}
                          >
                            {c.status === "ACTIVE" ? "Archive" : "Activate"}
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td colSpan={6} className="st-detail-cell">
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: 12,
                                alignItems: "center",
                                marginBottom: 14,
                              }}
                            >
                              <strong>Manage Roster:</strong>
                              <select
                                value={selectedStudentByClass[c.id] || ""}
                                onChange={(e) =>
                                  setSelectedStudentByClass((prev) => ({
                                    ...prev,
                                    [c.id]: e.target.value,
                                  }))
                                }
                                style={{
                                  boxSizing: "border-box",
                                  height: "36px",
                                  padding: "6px 10px",
                                  borderRadius: "8px",
                                  border: "1px solid #cbd5e1",
                                  background: "#fff",
                                  minWidth: "240px",
                                }}
                              >
                                <option value="">
                                  Select student to enroll...
                                </option>
                                {availableStudents.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.fullName} ({s.email})
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                className="st-filter-btn is-active"
                                style={{ height: "36px", padding: "0 14px" }}
                                disabled={!selectedStudentByClass[c.id]}
                                onClick={() => handleEnroll(c.id)}
                              >
                                + Enroll Student
                              </button>
                            </div>

                            {c.students.length === 0 ? (
                              <span className="dl-sub">
                                No students enrolled in {c.classCode} yet.
                              </span>
                            ) : (
                              <div className="st-detail-grid">
                                {c.students.map((st) => (
                                  <div
                                    key={st.studentId}
                                    className="st-detail-card"
                                  >
                                    <div className="st-detail-top">
                                      <strong>{st.fullName}</strong>
                                      <button
                                        type="button"
                                        className="st-filter-btn"
                                        style={{
                                          padding: "4px 10px",
                                          fontSize: 12,
                                        }}
                                        onClick={() =>
                                          handleRemoveStudent(
                                            c.id,
                                            st.studentId
                                          )
                                        }
                                      >
                                        Remove
                                      </button>
                                    </div>
                                    <div className="dl-sub">{st.email}</div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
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