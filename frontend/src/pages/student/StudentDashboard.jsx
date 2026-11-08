import { useAuth } from "../../context/useAuth";
import { studentData as d } from "../../services/mockData";
import {
  PageHeader,
  StatGrid,
  Panel,
  Bar,
} from "../../components/common/DashboardUI";

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        title={`Welcome, ${user?.name || "Student"}`}
        subtitle="Your upcoming work and latest grades"
      />
      <StatGrid stats={d.stats} />

      <div className="dl-grid-2">
        <Panel title="Upcoming deadlines">
          <ul className="dl-list">
            {d.deadlines.map((x) => (
              <li key={x.id} className="dl-row">
                <div>
                  <strong>{x.title}</strong>
                  <span className="dl-sub">{x.course}</span>
                </div>
                <span className="dl-pill">
                  {x.due} · {x.daysLeft}d left
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Recent grades">
          <ul className="dl-list">
            {d.recentGrades.map((g) => (
              <li key={g.id}>
                <div className="dl-row">
                  <div>
                    <strong>{g.title}</strong>
                    <span className="dl-sub">{g.course}</span>
                  </div>
                  <span className="dl-score">
                    {g.score}/{g.max}
                  </span>
                </div>
                <Bar
                  value={(g.score / g.max) * 100}
                  label={`${g.title}: ${g.score} out of ${g.max}`}
                />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Latest feedback">
        <ul className="dl-list">
          {d.feedback.map((f) => (
            <li key={f.id}>
              <strong>{f.title}</strong>
              <span className="dl-sub">
                {f.criterion} · {f.by}
              </span>
              <p className="dl-comment">{f.comment}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
