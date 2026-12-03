import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import { fetchStudentGrades } from "../../api/grades";
import "./GradesAndFeedback.css";

export default function MyGrades() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudentGrades()
      .then(setGrades)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const averagePct =
    grades.length > 0
      ? (
          grades.reduce(
            (sum, g) =>
              sum +
              (Number(g.maxScore) > 0
                ? (Number(g.totalScore) / Number(g.maxScore)) * 100
                : 0),
            0
          ) / grades.length
        ).toFixed(1)
      : null;

  return (
    <>
      <PageHeader
        title="My Grades"
        subtitle="Released scores and overall performance across your graded assignments"
      />

      {error && (
        <div className="nt-error" role="alert">
          {error}
        </div>
      )}

      <Panel
        title={
          averagePct !== null
            ? `Released Grades (${grades.length}) — Average: ${averagePct}%`
            : "Released Grades"
        }
      >
        {loading ? (
          <p className="dl-sub">Loading grades…</p>
        ) : grades.length === 0 ? (
          <p className="dl-sub">
            No grades have been released yet. Once your teacher grades and
            releases a submission, your score will appear here.
          </p>
        ) : (
          <div className="sg-table-wrap">
            <table className="sg-table">
              <thead>
                <tr>
                  <th>Assignment</th>
                  <th>Rubric</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Released</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {grades.map((g) => {
                  const pctNum =
                    Number(g.maxScore) > 0
                      ? (Number(g.totalScore) / Number(g.maxScore)) * 100
                      : 0;
                  return (
                    <tr key={g.gradeId}>
                      <td>
                        <strong>{g.assignmentTitle}</strong>
                        <div className="dl-sub">{g.teacherName}</div>
                      </td>
                      <td>{g.rubricName}</td>
                      <td>
                        <span className="sg-score">
                          {g.totalScore} / {g.maxScore}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`dl-pill ${
                            pctNum >= 75 ? "sg-badge-pass" : "sg-badge-warn"
                          }`}
                        >
                          {pctNum.toFixed(1)}%
                        </span>
                      </td>
                      <td>{new Date(g.gradedAt).toLocaleDateString()}</td>
                      <td>
                        <Link to="/student/feedback" className="sg-link">
                          View feedback →
                        </Link>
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