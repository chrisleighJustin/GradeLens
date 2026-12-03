import { useEffect, useState } from "react";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import { fetchStudentGrades } from "../../api/grades";
import "./GradesAndFeedback.css";

export default function Feedback() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudentGrades()
      .then(setGrades)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader
        title="Feedback"
        subtitle="Criterion-by-criterion rubric breakdown and instructor comments"
      />

      {error && (
        <div className="nt-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <Panel title="Rubric Feedback">
          <p className="dl-sub">Loading feedback…</p>
        </Panel>
      ) : grades.length === 0 ? (
        <Panel title="Rubric Feedback">
          <p className="dl-sub">
            No detailed rubric feedback available yet. Check back after your
            teacher releases your grades.
          </p>
        </Panel>
      ) : (
        <div className="sg-list">
          {grades.map((g) => (
            <Panel
              key={g.gradeId}
              title={`${g.assignmentTitle} — ${g.totalScore} / ${g.maxScore} pts`}
            >
              <p className="dl-sub" style={{ marginTop: 0, marginBottom: 12 }}>
                Rubric: {g.rubricName} • Graded by {g.teacherName} on{" "}
                {new Date(g.gradedAt).toLocaleString()}
              </p>

              {g.overallFeedback && (
                <div className="sg-overall">
                  <strong>Overall Feedback:</strong> {g.overallFeedback}
                </div>
              )}

              <div>
                {g.breakdown.map((item) => (
                  <div key={item.criterionId} className="sg-criterion">
                    <div className="sg-criterion-top">
                      <div>
                        <strong>{item.criterionName}</strong>
                        {item.criterionDescription && (
                          <div className="dl-sub">
                            {item.criterionDescription}
                          </div>
                        )}
                      </div>
                      <span className="dl-pill">
                        {item.score} / {item.maxPoints} pts
                      </span>
                    </div>
                    <p className="sg-comment">
                      {item.comment || "No comment left for this criterion."}
                    </p>
                  </div>
                ))}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}