import { useAuth } from "../../context/AuthContext";
import { studentData as d } from "../../data/mockDashboard";
import { PageHeader, StatGrid, Panel, Bar } from "../../components/dashboard/parts";

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        title={`Hi, ${user.firstName}`}
        subtitle={`Student ID ${user.studentId} · here's how you're doing`}
      />
      <StatGrid stats={d.stats} />

      <div className="dl-grid-2">
        <Panel title="Recent grades">
          <ul className="dl-list">
            {d.recentGrades.map((g) => {
              const pct = (g.score / g.max) * 100;
              return (
                <li key={g.id}>
                  <div className="dl-row">
                    <div>
                      <strong>{g.title}</strong>
                      <span className="dl-muted">{g.course}</span>
                    </div>
                    <span className="dl-score">
                      {g.score}/{g.max}
                    </span>
                  </div>
                  <Bar value={pct} label={`${g.title}: ${Math.round(pct)} percent`} />
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Upcoming deadlines">
          <ul className="dl-list">
            {d.deadlines.map((x) => (
              <li key={x.id} className="dl-row">
                <div>
                  <strong>{x.title}</strong>
                  <span className="dl-muted">{x.course}</span>
                </div>
                <span className={`dl-pill ${x.daysLeft <= 3 ? "is-warn" : ""}`}>
                  {x.due} · {x.daysLeft}d
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Latest teacher feedback">
        <ul className="dl-list">
          {d.feedback.map((f) => (
            <li key={f.id} className="dl-feedback">
              <span className="dl-muted">
                {f.title} · {f.criterion}
              </span>
              <p>“{f.comment}”</p>
              <span className="dl-muted">— {f.by}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
