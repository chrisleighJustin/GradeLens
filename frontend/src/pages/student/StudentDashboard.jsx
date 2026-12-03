import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { fetchStudentAssignments } from "../../api/submissions";
import { fetchStudentGrades } from "../../api/grades";
import {
  PageHeader,
  StatGrid,
  Panel,
  Bar,
} from "../../components/common/DashboardUI";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([fetchStudentAssignments(), fetchStudentGrades()])
      .then(([assignmentsData, gradesData]) => {
        setAssignments(assignmentsData);
        setGrades(gradesData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const displayName =
    user?.firstName
      ? `${user.firstName} ${user.lastName || ""}`.trim()
      : user?.name || "Student";

  const pendingAssignments = assignments.filter(
    (a) => a.status === "OPEN" && !a.submission
  );
  const submittedCount = assignments.filter((a) => Boolean(a.submission)).length;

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

  const stats = [
    {
      label: "Pending Work",
      value: loading ? "—" : pendingAssignments.length,
      hint: "Open assignments to submit",
      tone: pendingAssignments.length > 0 ? "warn" : "ok",
    },
    {
      label: "Submitted",
      value: loading ? "—" : `${submittedCount} / ${assignments.length}`,
      hint: "Total assignments turned in",
    },
    {
      label: "Graded",
      value: loading ? "—" : grades.length,
      hint: "Released by instructors",
    },
    {
      label: "Overall Average",
      value: loading ? "—" : averagePct !== null ? `${averagePct}%` : "N/A",
      hint:
        grades.length > 0
          ? `Across ${grades.length} graded item${grades.length > 1 ? "s" : ""}`
          : "No grades released yet",
      tone: averagePct !== null && Number(averagePct) >= 75 ? "ok" : undefined,
    },
  ];

  const upcomingDeadlines = [...assignments]
    .filter((a) => a.status === "OPEN")
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 4);

  const recentGrades = grades.slice(0, 4);

  const latestFeedback = grades
    .flatMap((g) => {
      const items = [];
      if (g.overallFeedback) {
        items.push({
          id: `overall-${g.gradeId}`,
          title: g.assignmentTitle,
          subtitle: `Overall feedback · ${g.teacherName}`,
          comment: g.overallFeedback,
        });
      }
      g.breakdown
        .filter((c) => c.comment)
        .forEach((c) => {
          items.push({
            id: `crit-${g.gradeId}-${c.criterionId}`,
            title: g.assignmentTitle,
            subtitle: `${c.criterionName} (${c.score}/${c.maxPoints} pts) · ${g.teacherName}`,
            comment: c.comment,
          });
        });
      return items;
    })
    .slice(0, 4);

  function formatDueBadge(assignment) {
    if (assignment.submission) {
      return `Submitted (${assignment.submission.status})`;
    }
    const due = new Date(assignment.dueDate);
    const diffDays = Math.ceil((due - new Date()) / (1000 * 60 * 60 * 24));
    const dateStr = due.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
    if (diffDays < 0) return `${dateStr} · Past due`;
    if (diffDays === 0) return `${dateStr} · Due today`;
    return `${dateStr} · ${diffDays}d left`;
  }

  return (
    <>
      <PageHeader
        title={`Welcome, ${displayName}`}
        subtitle="Your upcoming work and latest grades"
      />

      {error && (
        <div className="nt-error" role="alert">
          {error}
        </div>
      )}

      <StatGrid stats={stats} />

      <div className="dl-grid-2">
        <Panel
          title="Upcoming deadlines"
          action={
            <Link to="/student/assignments" className="dl-sub">
              View all →
            </Link>
          }
        >
          {loading ? (
            <p className="dl-sub">Loading assignments…</p>
          ) : upcomingDeadlines.length === 0 ? (
            <p className="dl-sub">No open assignments right now.</p>
          ) : (
            <ul className="dl-list">
              {upcomingDeadlines.map((a) => (
                <li key={a.id} className="dl-row">
                  <div>
                    <strong>{a.title}</strong>
                    <span className="dl-sub">
                      {a.rubricName} · {a.totalPoints} pts
                    </span>
                  </div>
                  <span className="dl-pill">{formatDueBadge(a)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Recent grades"
          action={
            <Link to="/student/grades" className="dl-sub">
              View all →
            </Link>
          }
        >
          {loading ? (
            <p className="dl-sub">Loading grades…</p>
          ) : recentGrades.length === 0 ? (
            <p className="dl-sub">
              No grades released yet. Check back once your work is graded.
            </p>
          ) : (
            <ul className="dl-list">
              {recentGrades.map((g) => (
                <li key={g.gradeId}>
                  <div className="dl-row">
                    <div>
                      <strong>{g.assignmentTitle}</strong>
                      <span className="dl-sub">
                        {g.rubricName} · {g.teacherName}
                      </span>
                    </div>
                    <span className="dl-score">
                      {g.totalScore}/{g.maxScore}
                    </span>
                  </div>
                  <Bar
                    value={
                      Number(g.maxScore) > 0
                        ? (Number(g.totalScore) / Number(g.maxScore)) * 100
                        : 0
                    }
                    label={`${g.assignmentTitle}: ${g.totalScore} out of ${g.maxScore}`}
                  />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="Latest feedback"
        action={
          <Link to="/student/feedback" className="dl-sub">
            View all →
          </Link>
        }
      >
        {loading ? (
          <p className="dl-sub">Loading feedback…</p>
        ) : latestFeedback.length === 0 ? (
          <p className="dl-sub">
            No instructor feedback yet. Comments will appear here once grades
            are released.
          </p>
        ) : (
          <ul className="dl-list">
            {latestFeedback.map((f) => (
              <li key={f.id}>
                <strong>{f.title}</strong>
                <span className="dl-sub">{f.subtitle}</span>
                <p className="dl-comment">{f.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}