import { useEffect, useRef, useState } from "react";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import { fetchRubrics } from "../../api/rubrics";
import {
  createAssignment,
  deleteAssignment,
  fetchAssignments,
  updateAssignment,
} from "../../api/assignments";
import "./Rubrics.css";
import "./Assignments.css";
import { fetchTeacherClasses } from "../../api/teacherClasses";

const emptyForm = { title: "", description: "", rubricId: "", classId: "", dueDate: "" };

function formatDue(iso) {
  return new Date(iso).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [rubrics, setRubrics] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const formRef = useRef(null);

  useEffect(() => {
    Promise.all([fetchAssignments(), fetchRubrics(), fetchTeacherClasses()])
      .then(([a, r, c]) => {
        setAssignments(a);
        setRubrics(r);
        setClasses(c);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
  }

  // load a saved assignment into the form so it can be changed
  function startEdit(a) {
    setEditingId(a.id);
    setForm({
      title: a.title,
      description: a.description || "",
      rubricId: String(a.rubricId),
      classId: a.classId ? String(a.classId) : "",
      dueDate: a.dueDate.slice(0, 16), // format the datetime-local input needs
    });
    setFormError("");
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleDelete(a) {
    if (!window.confirm(`Delete "${a.title}"?`)) return;
    try {
      await deleteAssignment(a.id);
      setAssignments((prev) => prev.filter((x) => x.id !== a.id));
      if (editingId === a.id) resetForm();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    if (!form.title.trim()) {
      setFormError("Enter a title.");
      return;
    }
    if (!form.rubricId) {
      setFormError("Choose a rubric to apply.");
      return;
    }
    if (!form.classId) {
      setFormError("Choose a class for this assignment.");
      return;
    }
    if (!form.dueDate) {
      setFormError("Set a due date.");
      return;
    }

    const body = {
      title: form.title.trim(),
      description: form.description.trim(),
      rubricId: Number(form.rubricId),
      classId: Number(form.classId),
      dueDate: form.dueDate,
    };

    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateAssignment(editingId, body);
        setAssignments((prev) =>
          prev.map((x) => (x.id === updated.id ? updated : x)),
        );
      } else {
        const saved = await createAssignment(body);
        setAssignments((prev) => [saved, ...prev]);
      }
      resetForm();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const selectedRubric = rubrics.find((r) => String(r.id) === form.rubricId);

  return (
    <>
      <PageHeader
        title="Assignments"
        subtitle="Create an assignment and apply one of your rubrics to it."
      />

      {error && (
        <div className="rb-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="rb-empty">Loading…</p>
      ) : assignments.length === 0 ? (
        <Panel>
          <p className="rb-empty">
            No assignments yet. Join a class to see its assignments.
          </p>
        </Panel>
      ) : (
        assignments.map((a) => {
          const overdue = new Date(a.dueDate) < new Date();
          return (
            <Panel key={a.id}>
              <div className="dl-row">
                <strong>{a.title}</strong>
                <span className="rb-row-actions">
                  <span className="dl-pill">{a.totalPoints} pts</span>
                  {overdue && <span className="dl-pill as-overdue">Past due</span>}
                  <button
                    type="button"
                    className="rb-btn rb-btn-link"
                    onClick={() => startEdit(a)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="rb-btn rb-btn-ghost"
                    onClick={() => handleDelete(a)}
                  >
                    Delete
                  </button>
                </span>
              </div>
              <span className="dl-sub">
                Class: {a.classCode ? `${a.classCode} — ${a.className}` : "None"} · Rubric:{" "}
                {a.rubricName} · Due {formatDue(a.dueDate)}
              </span>
              {a.description && <p className="dl-comment">{a.description}</p>}
            </Panel>
          );
        })
      )}

      <div ref={formRef}>
        <Panel>
          <div className="dl-panel-head">
            <h3 className="dl-panel-title">
              {editingId ? "Edit assignment" : "New assignment"}
            </h3>
            {selectedRubric && (
              <span className="dl-pill">{selectedRubric.totalPoints} pts</span>
            )}
          </div>

          <form className="rb-form" onSubmit={handleSubmit}>
            <label className="rb-label" htmlFor="asTitle">
              Title
            </label>
            <input
              id="asTitle"
              className="rb-input"
              placeholder="e.g. Essay: Climate and cities"
              maxLength={150}
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
            />

            <label className="rb-label" htmlFor="asDescription">
              Description (optional)
            </label>
            <textarea
              id="asDescription"
              className="rb-input as-textarea"
              maxLength={1000}
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
            />

            <label className="rb-label" htmlFor="asRubric">
              Rubric
            </label>
            <select
              id="asRubric"
              className="rb-input"
              value={form.rubricId}
              onChange={(e) => setField("rubricId", e.target.value)}
              disabled={rubrics.length === 0}
            >
              <option value="">
                {rubrics.length === 0
                  ? "No rubrics yet. Create one first."
                  : "Select a rubric"}
              </option>
              {rubrics.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.rubricName} ({r.totalPoints} pts)
                </option>
              ))}
            </select>

            {selectedRubric && (
              <p className="as-preview">
                {selectedRubric.criteria
                  .map((c) => `${c.criterionName} (${c.maxPoints})`)
                  .join(", ")}
              </p>
            )}

            <label className="rb-label" htmlFor="asClass">
              Class
            </label>
            <select
              id="asClass"
              className="rb-input"
              value={form.classId}
              onChange={(e) => setField("classId", e.target.value)}
              disabled={classes.length === 0}
            >
              <option value="">
                {classes.length === 0
                  ? "No classes yet. Create one first."
                  : "Select a class"}
              </option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.classCode} — {c.className} ({c.section})
                </option>
              ))}
            </select>

            <label className="rb-label" htmlFor="asDue">
              Due date
            </label>
            <input
              id="asDue"
              className="rb-input"
              type="datetime-local"
              value={form.dueDate}
              onChange={(e) => setField("dueDate", e.target.value)}
            />

            {formError && (
              <div className="rb-error" role="alert">
                {formError}
              </div>
            )}

            <div className="rb-actions">
              <button
                type="submit"
                className="rb-btn rb-btn-primary"
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : editingId
                    ? "Update assignment"
                    : "Create assignment"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="rb-btn rb-btn-outline"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}