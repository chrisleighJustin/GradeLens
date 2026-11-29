import { useEffect, useRef, useState } from "react";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import {
  createRubric,
  deleteRubric,
  fetchRubrics,
  updateRubric,
} from "../../api/rubrics";
import "./Rubrics.css";

const emptyCriterion = () => ({ name: "", points: "" });

export default function Rubrics() {
  const [rubrics, setRubrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [rubricName, setRubricName] = useState("");
  const [criteria, setCriteria] = useState([emptyCriterion()]);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const formRef = useRef(null);

  useEffect(() => {
    fetchRubrics()
      .then(setRubrics)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function updateCriterion(index, field, value) {
    setCriteria((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)),
    );
  }

  function addCriterion() {
    setCriteria((prev) => [...prev, emptyCriterion()]);
  }

  function removeCriterion(index) {
    setCriteria((prev) => prev.filter((_, i) => i !== index));
  }

  function resetForm() {
    setEditingId(null);
    setRubricName("");
    setCriteria([emptyCriterion()]);
    setFormError("");
  }

  // load a saved rubric into the form so it can be changed
  function startEdit(rubric) {
    setEditingId(rubric.id);
    setRubricName(rubric.rubricName);
    setCriteria(
      rubric.criteria.map((c) => ({
        name: c.criterionName,
        points: String(c.maxPoints),
      })),
    );
    setFormError("");
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  // live total shown while the teacher is typing
  const totalPoints = criteria.reduce(
    (sum, c) => sum + (Number(c.points) || 0),
    0,
  );

  async function handleDelete(rubric) {
    if (!window.confirm(`Delete "${rubric.rubricName}"?`)) return;
    try {
      await deleteRubric(rubric.id);
      setRubrics((prev) => prev.filter((r) => r.id !== rubric.id));
      if (editingId === rubric.id) resetForm();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    if (!rubricName.trim()) {
      setFormError("Enter a rubric name.");
      return;
    }
    if (criteria.some((c) => !c.name.trim() || !(Number(c.points) > 0))) {
      setFormError("Every criterion needs a name and points greater than 0.");
      return;
    }

    const body = {
      rubricName: rubricName.trim(),
      criteria: criteria.map((c) => ({
        criterionName: c.name.trim(),
        maxPoints: Number(c.points),
      })),
    };

    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateRubric(editingId, body);
        setRubrics((prev) =>
          prev.map((r) => (r.id === updated.id ? updated : r)),
        );
      } else {
        const saved = await createRubric(body);
        setRubrics((prev) => [saved, ...prev]);
      }
      resetForm();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Rubrics"
        subtitle="Build a rubric once, then reuse it on any assignment."
      />

      {error && (
        <div className="rb-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="rb-empty">Loading…</p>
      ) : rubrics.length === 0 ? (
        <Panel>
          <p className="rb-empty">No rubrics yet.</p>
        </Panel>
      ) : (
        rubrics.map((r) => (
          <Panel key={r.id}>
            <div className="dl-row">
              <strong>{r.rubricName}</strong>
              <span className="rb-row-actions">
                <span className="dl-pill">{r.totalPoints} pts</span>
                <button
                  type="button"
                  className="rb-btn rb-btn-link"
                  onClick={() => startEdit(r)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="rb-btn rb-btn-ghost"
                  onClick={() => handleDelete(r)}
                >
                  Delete
                </button>
              </span>
            </div>
            <span className="dl-sub">
              {r.criteria
                .map((c) => `${c.criterionName} (${c.maxPoints})`)
                .join(", ")}
            </span>
          </Panel>
        ))
      )}

      <div ref={formRef}>
        <Panel>
          <div className="dl-panel-head">
            <h3 className="dl-panel-title">
              {editingId ? "Edit rubric" : "New rubric"}
            </h3>
            <span className="dl-pill">{totalPoints} pts</span>
          </div>

          <form className="rb-form" onSubmit={handleSubmit}>
            <label className="rb-label" htmlFor="rubricName">
              Rubric name
            </label>
            <input
              id="rubricName"
              className="rb-input"
              placeholder="e.g. Presentation rubric"
              maxLength={100}
              value={rubricName}
              onChange={(e) => setRubricName(e.target.value)}
            />

            <span className="rb-label">Criteria</span>
            {criteria.map((c, i) => (
              <div className="rb-criterion" key={i}>
                <input
                  className="rb-input"
                  placeholder="Criterion"
                  aria-label={`Criterion ${i + 1} name`}
                  maxLength={100}
                  value={c.name}
                  onChange={(e) => updateCriterion(i, "name", e.target.value)}
                />
                <input
                  className="rb-input rb-points"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="pts"
                  aria-label={`Criterion ${i + 1} points`}
                  value={c.points}
                  onChange={(e) =>
                    updateCriterion(i, "points", e.target.value)
                  }
                />
                <button
                  type="button"
                  className="rb-btn rb-btn-ghost"
                  onClick={() => removeCriterion(i)}
                  disabled={criteria.length === 1}
                >
                  Remove
                </button>
              </div>
            ))}

            {formError && (
              <div className="rb-error" role="alert">
                {formError}
              </div>
            )}

            <div className="rb-actions">
              <button
                type="button"
                className="rb-btn rb-btn-outline"
                onClick={addCriterion}
              >
                Add criterion
              </button>
              <button
                type="submit"
                className="rb-btn rb-btn-primary"
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : editingId
                    ? "Update rubric"
                    : "Save rubric"}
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