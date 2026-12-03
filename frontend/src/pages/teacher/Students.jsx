import { Fragment, useEffect, useState } from "react";
import { fetchTeacherStudents } from "../../api/teacherStudents";
import {
  PageHeader,
  StatGrid,
  Panel,
  Bar,
} from "../../components/common/DashboardUI";
import "./Students.css";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTeacherStudents()
      .then(setStudents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const gradedStudents = students.filter((s) => s.averagePercentage !== null);
  const classAverage =
    gradedStudents.length > 0
      ? (
          gradedStudents.reduce(
            (sum, s) => sum + Number(s.averagePercentage),
            0
          ) / gradedStudents.length
        ).toFixed(1)
      : null;

  const activeSubmitters = students.filter((s) => s.submittedCount > 0).length;
  const atRiskCount = gradedStudents.filter(
    (s) => Number(s.averagePercentage) < 75
  ).length;

  const stats = [
    {
      label: "Total Students",
      value: loading ? "—" : students.length,
      hint: "Registered student accounts",
    },
    {
      label: "Active Submitters",
      value: loading ? "—" : `${activeSubmitters} / ${students.length}`,
      hint: "Turned in at least 1 assignment",
    },
    {
      label: "Class Average",
      value: loading ? "—" : classAverage !== null ? `${classAverage}%` : "N/A",
      hint:
        gradedStudents.length > 0
          ? `Across ${gradedStudents.length} graded student${
              gradedStudents.length > 1 ? "s" : ""
            }`
          : "No released grades yet",
      tone: classAverage !== null && Number(classAverage) >= 75 ? "ok" : undefined,
    },
    {
      label: "Needs Attention",
      value: loading ? "—" : atRiskCount,
      hint: "Average below 75%",
      tone: atRiskCount > 0 ? "warn" : "ok",
    },
  ];

  const filteredStudents = students.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);

    if (!matchesQuery) return false;
    if (filter === "SUBMITTED") return s.submittedCount > 0;
    if (filter === "NO_SUBMISSIONS") return s.submittedCount === 0;
    if (filter === "AT_RISK")
      return s.averagePercentage !== null && Number(s.averagePercentage) < 75;
    return true;
  });

  function toggleExpand(studentId) {
    setExpandedId((prev) => (prev === studentId ? null : studentId));
  }

  return (
    <>
      <PageHeader
        title="Students"
        subtitle="Track student submission progress, grades, and overall averages"
      />

      {error && (
        <div className="nt-error" role="alert">
          {error}
        </div>
      )}

      <StatGrid stats={stats} />

      <Panel title={`Student Roster (${filteredStudents.length})`}>
        <div className="st-toolbar">
          <input
            type="search"
            className="st-search"
            placeholder="Search by student name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="st-filters">
            {[
              { id: "ALL", label: "All" },
              { id: "SUBMITTED", label: "Active Submitters" },
              { id: "NO_SUBMISSIONS", label: "No Submissions" },
              { id: "AT_RISK", label: "Below 75%" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`st-filter-btn ${
                  filter === tab.id ? "is-active" : ""
                }`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="dl-sub">Loading students…</p>
        ) : filteredStudents.length === 0 ? (
          <p className="dl-sub">No students match your current filter.</p>
        ) : (
          <div className="st-table-wrap">
            <table className="st-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Status</th>
                  <th>Submissions</th>
                  <th>Graded</th>
                  <th>Average</th>
                  <th>Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => {
                  const isExpanded = expandedId === s.studentId;
                  const avg =
                    s.averagePercentage !== null
                      ? Number(s.averagePercentage)
                      : null;

                  return (
                    <Fragment key={s.studentId}>
                      <tr
                        className="st-row"
                        onClick={() => toggleExpand(s.studentId)}
                        title="Click to view assignment breakdown"
                      >
                        <td>
                          <strong>{s.fullName}</strong>
                          <div className="dl-sub">{s.email}</div>
                        </td>
                        <td>
                          <span
                            className={`dl-pill ${
                              s.accountStatus === "ACTIVE"
                                ? "st-pill-ok"
                                : "st-pill-muted"
                            }`}
                          >
                            {s.accountStatus}
                          </span>
                        </td>
                        <td>
                          {s.submittedCount} / {s.totalAssignments}
                        </td>
                        <td>{s.gradedCount}</td>
                        <td className="st-avg-cell">
                          {avg !== null ? (
                            <>
                              <div className="st-avg-top">
                                <span>{avg.toFixed(1)}%</span>
                                <span className="dl-sub">
                                  {isExpanded ? "▲" : "▼"}
                                </span>
                              </div>
                              <Bar
                                value={avg}
                                label={`${s.fullName} average: ${avg.toFixed(
                                  1
                                )}%`}
                              />
                            </>
                          ) : (
                            <span className="dl-sub">
                              No grades yet {isExpanded ? "▲" : "▼"}
                            </span>
                          )}
                        </td>
                        <td className="dl-sub">
                          {s.lastSubmittedAt
                            ? new Date(s.lastSubmittedAt).toLocaleDateString()
                            : "—"}
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td colSpan={6} className="st-detail-cell">
                            {s.assignments.length === 0 ? (
                              <span className="dl-sub">
                                You haven't created any assignments yet.
                              </span>
                            ) : (
                              <div className="st-detail-grid">
                                {s.assignments.map((a) => (
                                  <div
                                    key={a.assignmentId}
                                    className="st-detail-card"
                                  >
                                    <div className="st-detail-top">
                                      <strong>{a.assignmentTitle}</strong>
                                      <span
                                        className={`dl-pill ${
                                          a.gradeStatus === "RELEASED"
                                            ? "st-pill-ok"
                                            : a.submissionStatus ===
                                              "SUBMITTED"
                                            ? "st-pill-warn"
                                            : "st-pill-muted"
                                        }`}
                                      >
                                        {a.gradeStatus === "RELEASED"
                                          ? `${a.totalScore}/${a.maxScore}`
                                          : a.submissionStatus.replace("_", " ")}
                                      </span>
                                    </div>
                                    <div className="dl-sub">
                                      Status:{" "}
                                      {a.submissionStatus.replace("_", " ")} ·
                                      Grade: {a.gradeStatus}
                                    </div>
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