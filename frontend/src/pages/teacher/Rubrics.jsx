import { useEffect, useState } from "react";
import { createRubric, fetchRubrics } from "../../api/rubrics";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import "./Rubrics.css";

const emptyCriterion = () => ({ name: "", points: "" });

export default function Rubrics() {
  const [rubrics, setRubrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [rubricName, setRubricName] = useState("");
  const [criteria, setCriteria] = useState([emptyCriterion()]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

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

  // live total shown while the teacher is typing
  const totalPoints = criteria.reduce(
    (sum, c) => sum + (Number(c.points) || 0),
    0,
  );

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

    setSaving(true);
    try {
      const saved = await createRubric({
        rubricName: rubricName.trim(),
        criteria: criteria.map((c) => ({
          criterionName: c.name.trim(),
          maxPoints: Number(c.points),
        })),
      });
      setRubrics((prev) => [saved, ...prev]);
      setRubricName("");
      setCriteria([emptyCriterion()]);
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
              <span className="dl-pill">{r.totalPoints} pts</span>
            </div>
            <span className="dl-sub">
              {r.criteria
                .map((c) => `${c.criterionName} (${c.maxPoints})`)
                .join(", ")}
            </span>
          </Panel>
        ))
      )}

      <Panel>
        <div className="dl-panel-head">
          <h3 className="dl-panel-title">New rubric</h3>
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
                onChange={(e) => updateCriterion(i, "points", e.target.value)}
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
              {saving ? "Saving…" : "Save rubric"}
            </button>
          </div>
        </form>
      </Panel>
    </>
  );
}