import { useEffect, useState } from "react";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import {
  downloadSubmissionFile,
  fetchStudentAssignments,
  submitWork,
} from "../../api/submissions";
import "../teacher/Rubrics.css";
import "./Assignments.css";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // keep in sync with the backend (10 MB)
const MAX_ANSWER_LENGTH = 5000;
const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx", "txt", "png", "jpg", "jpeg", "zip"];

function formatDate(iso) {
  return new Date(iso).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// a student can no longer submit once the teacher closes it or the deadline passes
function isClosed(a) {
  return a.status !== "OPEN" || new Date(a.dueDate) < new Date();
}

// open assignments first (soonest deadline on top), then closed ones (newest first)
function sortAssignments(list) {
  const active = list.filter((a) => !isClosed(a));
  const closed = list.filter(isClosed).reverse(); // the server sends oldest first
  return [...active, ...closed];
}

function statusOf(a) {
  const sub = a.submission;
  if (sub?.status === "GRADED") return { label: "Graded", className: "is-ok" };
  if (sub) return { label: "Submitted", className: "is-ok" };
  if (isClosed(a)) return { label: "Missed", className: "sa-overdue" };
  return { label: "Not submitted", className: "" };
}

function AssignmentCard({ assignment: a, onSubmitted }) {
  const sub = a.submission;
  const closed = isClosed(a);
  const canEdit = !closed && sub?.status !== "GRADED";

  const [editing, setEditing] = useState(!sub);
  const [answer, setAnswer] = useState(sub?.answerText ?? "");
  const [file, setFile] = useState(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [fileKey, setFileKey] = useState(0); // changing it clears the file input
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const status = statusOf(a);
  const showForm = canEdit && editing;

  function clearFile() {
    setFile(null);
    setFileKey((k) => k + 1);
  }

  function handleFileChange(event) {
    const picked = event.target.files[0];
    if (!picked) {
      setFile(null);
      return;
    }
    const ext = picked.name.split(".").pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setError("File type not allowed. Use PDF, DOC, DOCX, TXT, PNG, JPG or ZIP.");
      clearFile();
      return;
    }
    if (picked.size > MAX_FILE_BYTES) {
      setError("That file is too large. The maximum size is 10 MB.");
      clearFile();
      return;
    }
    setError("");
    setFile(picked);
  }

  function cancelEdit() {
    setEditing(false);
    setAnswer(sub?.answerText ?? "");
    setRemoveFile(false);
    clearFile();
    setError("");
  }

  async function handleDownload() {
    try {
      await downloadSubmissionFile(sub.id, sub.fileName);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const keepsOldFile = Boolean(sub?.hasFile) && !removeFile;
    if (!answer.trim() && !file && !keepsOldFile) {
      setError("Write an answer or attach a file.");
      return;
    }
    if (answer.length > MAX_ANSWER_LENGTH) {
      setError(`Your answer must be at most ${MAX_ANSWER_LENGTH} characters.`);
      return;
    }

    // files can't go in JSON, so the request is sent as form data
    const form = new FormData();
    form.append("answerText", answer);
    if (file) form.append("file", file);
    form.append("removeFile", String(removeFile));

    setSaving(true);
    try {
      const saved = await submitWork(a.id, form);
      onSubmitted(a.id, saved);
      setEditing(false);
      setRemoveFile(false);
      clearFile();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Panel>
      <div className="dl-row">
        <strong>{a.title}</strong>
        <span className="rb-row-actions">
          <span className="dl-pill">{a.totalPoints} pts</span>
          <span className={`dl-pill ${status.className}`}>{status.label}</span>
        </span>
      </div>
      <span className="dl-sub">Due {formatDate(a.dueDate)}</span>
      {a.description && <p className="dl-comment">{a.description}</p>}
      <p className="sa-criteria">
        Graded with {a.rubricName}:{" "}
        {a.criteria.map((c) => `${c.criterionName} (${c.maxPoints})`).join(", ")}
      </p>

      {sub && !showForm && (
        <div className="sa-submission">
          <span className="dl-sub">Submitted {formatDate(sub.submittedAt)}</span>
          {sub.answerText && <p className="sa-answer">{sub.answerText}</p>}
          {sub.hasFile && (
            <button
              type="button"
              className="rb-btn rb-btn-link sa-file"
              onClick={handleDownload}
            >
              Attached file: {sub.fileName}
            </button>
          )}
          {canEdit && (
            <div className="rb-actions">
              <button
                type="button"
                className="rb-btn rb-btn-outline"
                onClick={() => setEditing(true)}
              >
                Edit submission
              </button>
            </div>
          )}
        </div>
      )}

      {!sub && closed && (
        <p className="sa-missed">
          Submissions are closed and no work was submitted.
        </p>
      )}

      {showForm && (
        <form className="rb-form sa-form" onSubmit={handleSubmit}>
          <label className="rb-label" htmlFor={`answer-${a.id}`}>
            Your answer
          </label>
          <textarea
            id={`answer-${a.id}`}
            className="rb-input sa-textarea"
            placeholder="Type your answer here"
            maxLength={MAX_ANSWER_LENGTH}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <span className="sa-hint">
            {answer.length}/{MAX_ANSWER_LENGTH} characters
          </span>

          <label className="rb-label" htmlFor={`file-${a.id}`}>
            Attach a file (optional)
          </label>
          <input
            key={fileKey}
            id={`file-${a.id}`}
            className="rb-input"
            type="file"
            accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip"
            onChange={handleFileChange}
          />
          <span className="sa-hint">
            PDF, DOC, DOCX, TXT, PNG, JPG or ZIP. Up to 10 MB.
          </span>

          {sub?.hasFile && !file && (
            <label className="sa-check">
              <input
                type="checkbox"
                checked={removeFile}
                onChange={(e) => setRemoveFile(e.target.checked)}
              />
              Remove the current file ({sub.fileName})
            </label>
          )}
          {sub?.hasFile && file && (
            <span className="sa-hint">
              This file will replace {sub.fileName}.
            </span>
          )}

          {error && (
            <div className="rb-error" role="alert">
              {error}
            </div>
          )}

          <div className="rb-actions">
            <button
              type="submit"
              className="rb-btn rb-btn-primary"
              disabled={saving}
            >
              {saving ? "Submitting…" : sub ? "Resubmit work" : "Submit work"}
            </button>
            {sub && (
              <button
                type="button"
                className="rb-btn rb-btn-outline"
                onClick={cancelEdit}
                disabled={saving}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {/* errors from the file download show here when the form is hidden */}
      {!showForm && error && (
        <div className="rb-error" role="alert">
          {error}
        </div>
      )}
    </Panel>
  );
}

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudentAssignments()
      .then(setAssignments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // put the saved submission on its assignment so the card updates right away
  function handleSubmitted(assignmentId, submission) {
    setAssignments((prev) =>
      prev.map((x) => (x.id === assignmentId ? { ...x, submission } : x)),
    );
  }

  return (
    <>
      <PageHeader
        title="Assignments"
        subtitle="Submit your work before the deadline."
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
          <p className="rb-empty">No assignments yet.</p>
        </Panel>
      ) : (
        sortAssignments(assignments).map((a) => (
          <AssignmentCard
            key={a.id}
            assignment={a}
            onSubmitted={handleSubmitted}
          />
        ))
      )}
    </>
  );
}