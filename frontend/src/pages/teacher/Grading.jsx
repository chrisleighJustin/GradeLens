import { useEffect, useState } from "react";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import { fetchTeacherSubmissions, submitGrade } from "../../api/grading";
import { downloadSubmissionFile } from "../../api/submissions";
import "./Rubrics.css";
import "./Grading.css";

export default function Grading() {
  const [submissions, setSubmissions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [scores, setScores] = useState({});
  const [overallFeedback, setOverallFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    fetchTeacherSubmissions()
      .then((data) => {
        setSubmissions(data);
        if (data.length > 0) {
          selectSubmission(data[0]);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function selectSubmission(sub) {
    setSelectedId(sub.submissionId);
    setOverallFeedback(sub.overallFeedback || "");
    const initialScores = {};
    sub.criteria.forEach((c) => {
      initialScores[c.criterionId] = {
        score: c.score !== null && c.score !== undefined ? String(c.score) : "",
        comment: c.comment || "",
      };
    });
    setScores(initialScores);
    setError("");
    setSuccessMsg("");
  }

  const selected = submissions.find((s) => s.submissionId === selectedId) || null;

  function updateCriterionField(criterionId, field, value) {
    setScores((prev) => ({
      ...prev,
      [criterionId]: {
        ...prev[criterionId],
        [field]: value,
      },
    }));
  }

  const liveTotal = selected
    ? selected.criteria.reduce(
        (sum, c) => sum + (Number(scores[c.criterionId]?.score) || 0),
        0
      )
    : 0;

  async function handleSave(release) {
    if (!selected) return;
    setError("");
    setSuccessMsg("");

    for (const c of selected.criteria) {
      const raw = scores[c.criterionId]?.score;
      const num = Number(raw);
      if (raw === "" || raw === undefined || Number.isNaN(num) || num < 0) {
        setError(`Enter a valid score (0 or higher) for "${c.criterionName}".`);
        return;
      }
      if (num > Number(c.maxPoints)) {
        setError(
          `Score for "${c.criterionName}" cannot exceed ${c.maxPoints} pts.`
        );
        return;
      }
    }

    const payload = {
      overallFeedback,
      release,
      scores: selected.criteria.map((c) => ({
        criterionId: c.criterionId,
        score: Number(scores[c.criterionId].score),
        comment: scores[c.criterionId].comment || "",
      })),
    };

    setSaving(true);
    try {
      const updated = await submitGrade(selected.submissionId, payload);
      setSubmissions((prev) =>
        prev.map((s) =>
          s.submissionId === updated.submissionId ? updated : s
        )
      );
      selectSubmission(updated);
      setSuccessMsg(
        release
          ? `Grade released to ${updated.studentName}!`
          : `Draft grade saved for ${updated.studentName}.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDownload() {
    if (!selected?.originalFileName) return;
    try {
      await downloadSubmissionFile(
        selected.submissionId,
        selected.originalFileName
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader
        title="Grading"
        subtitle="Review student submissions, score rubric criteria, and release grades"
      />

      {error && (
        <div className="rb-error" role="alert">
          {error}
        </div>
      )}
      {successMsg && <div className="gr-success">{successMsg}</div>}

      {loading ? (
        <p className="rb-empty">Loading submissions…</p>
      ) : submissions.length === 0 ? (
        <Panel>
          <p className="rb-empty">
            No student submissions have been turned in yet.
          </p>
        </Panel>
      ) : (
        <div className="gr-grid">
          <Panel title={`Submissions (${submissions.length})`}>
            <div className="gr-sub-list">
              {submissions.map((sub) => {
                const badgeClass =
                  sub.gradeStatus === "RELEASED"
                    ? "gr-badge-released"
                    : sub.gradeStatus === "DRAFT"
                    ? "gr-badge-draft"
                    : "";
                return (
                  <button
                    key={sub.submissionId}
                    type="button"
                    className={`gr-sub-item ${
                      sub.submissionId === selectedId ? "is-active" : ""
                    }`}
                    onClick={() => selectSubmission(sub)}
                  >
                    <div className="gr-sub-top">
                      <strong>{sub.studentName}</strong>
                      <span className={`dl-pill ${badgeClass}`}>
                        {sub.gradeStatus}
                      </span>
                    </div>
                    <div className="dl-sub">{sub.assignmentTitle}</div>
                    <div className="dl-sub">
                      {sub.totalScore !== null
                        ? `Score: ${sub.totalScore} / ${sub.maxScore}`
                        : `Submitted ${new Date(
                            sub.submittedAt
                          ).toLocaleDateString()}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </Panel>

          {selected && (
            <Panel
              title={`${selected.assignmentTitle} — ${selected.studentName}`}
            >
              <div className="dl-row" style={{ marginBottom: 8 }}>
                <span className="dl-sub">
                  {selected.studentEmail} • Turned in{" "}
                  {new Date(selected.submittedAt).toLocaleString()} (
                  {selected.submissionStatus})
                </span>
                <span className="dl-pill">
                  Rubric: {selected.rubricName}
                </span>
              </div>

              {selected.originalFileName && (
                <div style={{ marginBottom: 10 }}>
                  <button
                    type="button"
                    className="rb-btn rb-btn-outline"
                    onClick={handleDownload}
                  >
                    Download Attachment: {selected.originalFileName}
                  </button>
                </div>
              )}

              <div className="gr-answer-box">
                {selected.answerText
                  ? selected.answerText
                  : "(No written text submitted — see attached file)"}
              </div>

              <div>
                {selected.criteria.map((c) => (
                  <div key={c.criterionId} className="gr-criterion-card">
                    <div className="gr-criterion-head">
                      <div>
                        <strong>{c.criterionName}</strong>
                        {c.description && (
                          <div className="dl-sub">{c.description}</div>
                        )}
                      </div>
                      <div className="gr-score-input-wrap">
                        <input
                          type="number"
                          min="0"
                          max={c.maxPoints}
                          step="0.01"
                          className="gr-score-input"
                          placeholder="0"
                          value={scores[c.criterionId]?.score ?? ""}
                          onChange={(e) =>
                            updateCriterionField(
                              c.criterionId,
                              "score",
                              e.target.value
                            )
                          }
                        />
                        <span>/ {c.maxPoints} pts</span>
                      </div>
                    </div>
                    <textarea
                      className="gr-textarea"
                      placeholder={`Feedback for ${c.criterionName} (optional)...`}
                      value={scores[c.criterionId]?.comment ?? ""}
                      onChange={(e) =>
                        updateCriterionField(
                          c.criterionId,
                          "comment",
                          e.target.value
                        )
                      }
                    />
                  </div>
                ))}
              </div>

              <label className="rb-label" htmlFor="overallFeedback">
                Overall Feedback
              </label>
              <textarea
                id="overallFeedback"
                className="gr-textarea"
                placeholder="General summary or encouragement for the student..."
                value={overallFeedback}
                onChange={(e) => setOverallFeedback(e.target.value)}
              />

              <div className="gr-footer">
                <strong>
                  Total Score: {liveTotal.toFixed(2)} / {selected.maxScore} pts
                </strong>
                <div className="gr-btn-group">
                  <button
                    type="button"
                    className="rb-btn rb-btn-outline"
                    disabled={saving}
                    onClick={() => handleSave(false)}
                  >
                    {saving ? "Saving…" : "Save Draft"}
                  </button>
                  <button
                    type="button"
                    className="rb-btn rb-btn-primary"
                    disabled={saving}
                    onClick={() => handleSave(true)}
                  >
                    {saving
                      ? "Releasing…"
                      : selected.gradeStatus === "RELEASED"
                      ? "Update & Re-release"
                      : "Release Grade"}
                  </button>
                </div>
              </div>
            </Panel>
          )}
        </div>
      )}
    </>
  );
}