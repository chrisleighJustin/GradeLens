import { useEffect, useState } from "react";
import { fetchAdminReports } from "../../api/admin";
import {
  PageHeader,
  StatGrid,
  Panel,
  Bar,
} from "../../components/common/DashboardUI";
import "../teacher/Students.css";

export default function AdminReports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminReports()
      .then(setReport)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleExportCsv() {
    if (!report) return;
    const rows = [
      ["Assignment", "Instructor", "Status", "Due Date", "Submissions", "Graded", "Average (%)"],
      ...report.assignments.map((a) => [
        `"${a.title.replaceAll('"', '""')}"`,
        `"${a.teacherName.replaceAll('"', '""')}"`,
        a.status,
        new Date(a.dueDate).toLocaleDateString(),
        a.submissionCount,
        a.gradedCount,
        a.averagePercentage !== null ? a.averagePercentage : "N/A",
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gradelens-system-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const stats = [
    {
      label: "System Average",
      value:
        loading || !report
          ? "—"
          : report.systemAveragePercentage !== null
          ? `${report.systemAveragePercentage}%`
          : "N/A",
      hint: report ? `Across ${report.releasedGrades} released grades` : "",
      tone: "ok",
    },
    {
      label: "Active Classes",
      value: loading || !report ? "—" : `${report.activeClasses} / ${report.totalClasses}`,
      hint: report ? `${report.totalEnrollments} total enrollments` : "",
    },
    {
      label: "Total Assignments",
      value: loading || !report ? "—" : report.totalAssignments,
      hint: "Published across instructors",
    },
    {
      label: "Submissions Graded",
      value:
        loading || !report
          ? "—"
          : `${report.releasedGrades} / ${report.totalSubmissions}`,
      hint: "Completion rate",
    },
  ];

  return (
    <>
      <PageHeader
        title="System Reports & Analytics"
        subtitle="Institution-wide grading completion, assignment averages, and instructor activity"
        action={
          <button
            type="button"
            className="st-filter-btn is-active"
            disabled={!report || report.assignments.length === 0}
            onClick={handleExportCsv}
          >
            Download CSV Report
          </button>
        }
      />

      {error && (
        <div className="nt-error" role="alert">
          {error}
        </div>
      )}

      <StatGrid stats={stats} />

      <Panel title="Assignment Performance Breakdown">
        {loading ? (
          <p className="dl-sub">Generating report…</p>
        ) : !report || report.assignments.length === 0 ? (
          <p className="dl-sub">No assignments found in the system yet.</p>
        ) : (
          <div className="st-table-wrap">
            <table className="st-table">
              <thead>
                <tr>
                  <th>Assignment</th>
                  <th>Instructor</th>
                  <th>Status</th>
                  <th>Submissions</th>
                  <th>Graded</th>
                  <th>Average Score</th>
                </tr>
              </thead>
              <tbody>
                {report.assignments.map((a) => {
                  const avg =
                    a.averagePercentage !== null
                      ? Number(a.averagePercentage)
                      : null;
                  return (
                    <tr key={a.assignmentId}>
                      <td>
                        <strong>{a.title}</strong>
                        <div className="dl-sub">
                          Due {new Date(a.dueDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td>{a.teacherName}</td>
                      <td>
                        <span
                          className={`dl-pill ${
                            a.status === "OPEN" ? "st-pill-ok" : "st-pill-muted"
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                      <td>{a.submissionCount}</td>
                      <td>{a.gradedCount}</td>
                      <td className="st-avg-cell">
                        {avg !== null ? (
                          <>
                            <div className="st-avg-top">
                              <span>{avg.toFixed(1)}%</span>
                            </div>
                            <Bar
                              value={avg}
                              label={`${a.title}: ${avg.toFixed(1)}%`}
                            />
                          </>
                        ) : (
                          <span className="dl-sub">No grades yet</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title="Instructor Activity Summary">
        {loading ? (
          <p className="dl-sub">Loading instructor metrics…</p>
        ) : !report || report.teachers.length === 0 ? (
          <p className="dl-sub">No teacher accounts found.</p>
        ) : (
          <div className="st-table-wrap">
            <table className="st-table">
              <thead>
                <tr>
                  <th>Instructor</th>
                  <th>Rubrics Created</th>
                  <th>Assignments Published</th>
                  <th>Grades Released</th>
                </tr>
              </thead>
              <tbody>
                {report.teachers.map((t) => (
                  <tr key={t.teacherId}>
                    <td>
                      <strong>{t.teacherName}</strong>
                      <div className="dl-sub">{t.email}</div>
                    </td>
                    <td>{t.rubricCount}</td>
                    <td>{t.assignmentCount}</td>
                    <td>{t.gradedSubmissionsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}