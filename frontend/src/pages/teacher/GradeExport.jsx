import { useEffect, useState } from "react";
import { fetchTeacherSubmissions } from "../../api/grading";
import { fetchTeacherStudents } from "../../api/teacherStudents";
import {
  PageHeader,
  StatGrid,
  Panel,
} from "../../components/common/DashboardUI";
import "./Students.css";

function escapeCsv(val) {
  if (val === null || val === undefined) return "";
  const str = String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

function downloadCsvFile(filename, rows) {
  const csv = rows.map((r) => r.map(escapeCsv).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function GradeExport() {
  const [students, setStudents] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("ALL");
  const [onlyReleased, setOnlyReleased] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    Promise.all([fetchTeacherStudents(), fetchTeacherSubmissions()])
      .then(([studentList, submissionList]) => {
        setStudents(studentList);
        setSubmissions(submissionList);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Derive unique assignments from student matrix or submissions
  const assignmentOptions =
    students.length > 0
      ? students[0].assignments.map((a) => ({
          id: a.assignmentId,
          title: a.assignmentTitle,
        }))
      : Array.from(
          new Map(
            submissions.map((s) => [
              s.assignmentId,
              { id: s.assignmentId, title: s.assignmentTitle },
            ])
          ).values()
        );

  const filteredSubmissions = submissions.filter((s) => {
    const matchesAssignment =
      selectedAssignmentId === "ALL" ||
      String(s.assignmentId) === String(selectedAssignmentId);
    const matchesStatus = !onlyReleased || s.gradeStatus === "RELEASED";
    return matchesAssignment && matchesStatus;
  });

  const releasedCount = submissions.filter(
    (s) => s.gradeStatus === "RELEASED"
  ).length;

  const stats = [
    {
      label: "Students in Roster",
      value: loading ? "—" : students.length,
      hint: "Included in summary gradebook",
    },
    {
      label: "Assignments",
      value: loading ? "—" : assignmentOptions.length,
      hint: "Published assessments",
    },
    {
      label: "Released Grades",
      value: loading ? "—" : releasedCount,
      hint: `Out of ${submissions.length} submissions`,
      tone: "ok",
    },
    {
      label: "Export Rows Ready",
      value: loading ? "—" : filteredSubmissions.length,
      hint: "Matching current filter",
    },
  ];

  function handleExportGradebookSummary() {
    const visibleAssignments =
      selectedAssignmentId === "ALL"
        ? assignmentOptions
        : assignmentOptions.filter(
            (a) => String(a.id) === String(selectedAssignmentId)
          );

    const header = [
      "Student Name",
      "Email",
      ...visibleAssignments.map((a) => `${a.title} (Score)`),
      "Submitted",
      "Graded",
      "Overall Average (%)",
    ];

    const rows = students.map((st) => {
      const scoreCols = visibleAssignments.map((a) => {
        const match = st.assignments.find(
          (sa) => String(sa.assignmentId) === String(a.id)
        );
        if (!match) return "N/A";
        if (match.gradeStatus === "RELEASED") {
          return `${match.totalScore} / ${match.maxScore}`;
        }
        return onlyReleased
          ? "Not Released"
          : match.submissionStatus.replace("_", " ");
      });

      return [
        st.fullName,
        st.email,
        ...scoreCols,
        `${st.submittedCount}/${st.totalAssignments}`,
        st.gradedCount,
        st.averagePercentage !== null ? `${st.averagePercentage}%` : "N/A",
      ];
    });

    const dateTag = new Date().toISOString().slice(0, 10);
    downloadCsvFile(`gradelens-gradebook-summary-${dateTag}.csv`, [
      header,
      ...rows,
    ]);
    setNotice("Downloaded summary gradebook CSV.");
  }

  function handleExportDetailedSubmissions() {
    const header = [
      "Assignment",
      "Rubric",
      "Student Name",
      "Student Email",
      "Submitted At",
      "Submission Status",
      "Grade Status",
      "Total Score",
      "Max Score",
      "Percentage (%)",
      "Criterion Breakdown",
      "Overall Feedback",
    ];

    const rows = filteredSubmissions.map((s) => {
      const pct =
        s.totalScore !== null && Number(s.maxScore) > 0
          ? ((Number(s.totalScore) / Number(s.maxScore)) * 100).toFixed(1)
          : "";

      const criteriaSummary = (s.criteria || [])
        .map(
          (c) =>
            `${c.criterionName}: ${c.score !== null ? c.score : "-"}/${
              c.maxPoints
            }`
        )
        .join(" | ");

      return [
        s.assignmentTitle,
        s.rubricName,
        s.studentName,
        s.studentEmail,
        s.submittedAt ? new Date(s.submittedAt).toLocaleString() : "",
        s.submissionStatus,
        s.gradeStatus || "UNGRADED",
        s.totalScore !== null ? s.totalScore : "",
        s.maxScore !== null ? s.maxScore : "",
        pct,
        criteriaSummary,
        s.overallFeedback || "",
      ];
    });

    const dateTag = new Date().toISOString().slice(0, 10);
    downloadCsvFile(`gradelens-detailed-grades-${dateTag}.csv`, [
      header,
      ...rows,
    ]);
    setNotice("Downloaded detailed submission & rubric CSV.");
  }

  return (
    <>
      <PageHeader
        title="Grade Export"
        subtitle="Filter and download student gradebooks and rubric score breakdowns as CSV"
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

      <StatGrid stats={stats} />

      <Panel title="Export Options & Preview">
        <div
          className="st-toolbar"
          style={{ gap: 14, alignItems: "center", marginBottom: 18 }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
            <select
              value={selectedAssignmentId}
              onChange={(e) => setSelectedAssignmentId(e.target.value)}
              style={{
                boxSizing: "border-box",
                height: "38px",
                padding: "6px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                background: "#fff",
                fontSize: "14px",
              }}
            >
              <option value="ALL">All Assignments</option>
              {assignmentOptions.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: "14px",
                color: "#334155",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={onlyReleased}
                onChange={(e) => setOnlyReleased(e.target.checked)}
              />
              Released grades only
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button
              type="button"
              className="st-filter-btn"
              disabled={loading || students.length === 0}
              onClick={handleExportGradebookSummary}
            >
              Export Student Summary (.csv)
            </button>
            <button
              type="button"
              className="st-filter-btn is-active"
              disabled={loading || filteredSubmissions.length === 0}
              onClick={handleExportDetailedSubmissions}
            >
              Export Detailed Rubric Scores (.csv)
            </button>
          </div>
        </div>

        {loading ? (
          <p className="dl-sub">Loading gradebook records…</p>
        ) : filteredSubmissions.length === 0 ? (
          <p className="dl-sub">
            No submission records match your current filter.
          </p>
        ) : (
          <div className="st-table-wrap">
            <table className="st-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Assignment</th>
                  <th>Submitted</th>
                  <th>Grade Status</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.map((s) => (
                  <tr key={s.submissionId}>
                    <td>
                      <strong>{s.studentName}</strong>
                      <div className="dl-sub">{s.studentEmail}</div>
                    </td>
                    <td>
                      <strong>{s.assignmentTitle}</strong>
                      <div className="dl-sub">{s.rubricName}</div>
                    </td>
                    <td className="dl-sub">
                      {s.submittedAt
                        ? new Date(s.submittedAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>
                      <span
                        className={`dl-pill ${
                          s.gradeStatus === "RELEASED"
                            ? "st-pill-ok"
                            : "st-pill-warn"
                        }`}
                      >
                        {s.gradeStatus || "UNGRADED"}
                      </span>
                    </td>
                    <td>
                      {s.totalScore !== null && s.maxScore !== null ? (
                        <strong>
                          {s.totalScore} / {s.maxScore}
                        </strong>
                      ) : (
                        <span className="dl-sub">Pending</span>
                      )}
                    </td>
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