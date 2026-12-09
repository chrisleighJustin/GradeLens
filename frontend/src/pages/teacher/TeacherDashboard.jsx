import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { fetchTeacherSubmissions } from "../../api/grading";
import { fetchTeacherStudents } from "../../api/teacherStudents";
import {
  PageHeader,
  StatGrid,
  Panel,
  Bar,
} from "../../components/common/DashboardUI";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([fetchTeacherStudents(), fetchTeacherSubmissions()])
      .then(([studentList, submissionList]) => {
        setStudents(studentList);
        setSubmissions(submissionList);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName || ""}`.trim()
    : user?.name || "Teacher";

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

  const toGradeCount = submissions.filter(
    (s) => s.gradeStatus !== "RELEASED"
  ).length;

  const totalAssignments =
    students.length > 0 ? students[0].totalAssignments : 0;

  const stats = [
    {
      label: "Class average",
      value: loading ? "—" : classAverage !== null ? `${classAverage}%` : "N/A",
      hint:
        gradedStudents.length > 0
          ? `Across ${gradedStudents.length} graded student${
              gradedStudents.length > 1 ? "s" : ""
            }`
          : "No grades released yet",
      tone: classAverage !== null && Number(classAverage) >= 75 ? "ok" : undefined,
    },
    {
      label: "To grade",
      value: loading ? "—" : toGradeCount,
      hint: "Submissions waiting",
      tone: toGradeCount > 0 ? "warn" : "ok",
    },
    {
      label: "Active assignments",
      value: loading ? "—" : totalAssignments,
      hint: `${submissions.length} total submissions`,
    },
    {
      label: "Students",
      value: loading ? "—" : students.length,
      hint: "Enrolled in your classes",
    },
  ];

  // Compute average score per assignment from released submissions
  const assignmentMap = new Map();
  submissions.forEach((s) => {
    if (!assignmentMap.has(s.assignmentId)) {
      assignmentMap.set(s.assignmentId, {
        id: s.assignmentId,
        title: s.assignmentTitle,
        rubric: s.rubricName,
        pending: 0,
        releasedPcts: [],
      });
    }
    const entry = assignmentMap.get(s.assignmentId);
    if (s.gradeStatus === "RELEASED" && Number(s.maxScore) > 0) {
      entry.releasedPcts.push(
        (Number(s.totalScore) / Number(s.maxScore)) * 100
      );
    } else {
      entry.pending += 1;
    }
  });

  const assignmentStats = Array.from(assignmentMap.values());
  const gradingQueue = assignmentStats.filter((a) => a.pending > 0);

  const atRiskStudents = gradedStudents
    .filter((s) => Number(s.averagePercentage) < 75)
    .sort((a, b) => Number(a.averagePercentage) - Number(b.averagePercentage));

  return (
    <>
      <PageHeader
        title={`Welcome, ${displayName}`}
        subtitle="Grading queue and class performance"
      />

      {error && (
        <div className="nt-error" role="alert">
          {error}
        </div>
      )}

      <StatGrid stats={stats} />

      <div className="dl-grid-2">
        <Panel
          title="Assignment averages"
          action={
            <Link to="/teacher/exports" className="dl-sub">
              Export CSV →
            </Link>
          }
        >
          {loading ? (
            <p className="dl-sub">Loading assignment averages…</p>
          ) : assignmentStats.length === 0 ? (
            <p className="dl-sub">No submissions recorded yet.</p>
          ) : (
            <ul className="dl-list">
              {assignmentStats.map((a) => {
                const avg =
                  a.releasedPcts.length > 0
                    ? Math.round(
                        a.releasedPcts.reduce((sum, v) => sum + v, 0) /
                          a.releasedPcts.length
                      )
                    : null;
                return (
                  <li key={a.id}>
                    <div className="dl-row">
                      <div>
                        <strong>{a.title}</strong>
                        <span className="dl-sub">{a.rubric}</span>
                      </div>
                      <span className="dl-score">
                        {avg !== null ? `${avg}%` : "Ungraded"}
                      </span>
                    </div>
                    <Bar
                      value={avg ?? 0}
                      label={`${a.title}: ${avg ?? 0}% average`}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel
          title="Grading queue"
          action={
            <Link to="/teacher/grading" className="dl-sub">
              Open grading →
            </Link>
          }
        >
          {loading ? (
            <p className="dl-sub">Checking queue…</p>
          ) : gradingQueue.length === 0 ? (
            <p className="dl-sub">All submitted work has been graded!</p>
          ) : (
            <ul className="dl-list">
              {gradingQueue.map((item) => (
                <li key={item.id} className="dl-row">
                  <div>
                    <strong>{item.title}</strong>
                    <span className="dl-sub">{item.rubric}</span>
                  </div>
                  <span className="dl-pill">{item.pending} to grade</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="Students needing attention"
        action={
          <Link to="/teacher/students" className="dl-sub">
            All students →
          </Link>
        }
      >
        {loading ? (
          <p className="dl-sub">Loading student standing…</p>
        ) : atRiskStudents.length === 0 ? (
          <p className="dl-sub">
            No students currently below the 75% passing threshold.
          </p>
        ) : (
          <table className="dl-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Submitted</th>
                <th className="num">Average</th>
              </tr>
            </thead>
            <tbody>
              {atRiskStudents.map((s) => (
                <tr key={s.studentId}>
                  <td>
                    <strong>{s.fullName}</strong>
                  </td>
                  <td>{s.email}</td>
                  <td>
                    {s.submittedCount} / {s.totalAssignments}
                  </td>
                  <td className="num">
                    {Number(s.averagePercentage).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </>
  );
}