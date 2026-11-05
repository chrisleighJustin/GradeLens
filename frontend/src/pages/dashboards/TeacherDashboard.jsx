import { useAuth } from "../../context/AuthContext";
import { teacherData as d } from "../../data/mockDashboard";
import { PageHeader, StatGrid, Panel, Bar } from "../../components/dashboard/parts";

export default function TeacherDashboard() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.firstName}`}
        subtitle="Grading queue and class progress at a glance"
      />
      <StatGrid stats={d.stats} />

      <div className="dl-grid-2">
        <Panel title="Class averages">
          <ul className="dl-list">
            {d.classAverages.map((c) => (
              <li key={c.label}>
                <div className="dl-row">
                  <strong>{c.label}</strong>
                  <span className="dl-score">{c.value}%</span>
                </div>
                <Bar value={c.value} label={`${c.label}: ${c.value} percent`} />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Needs grading">
          <ul className="dl-list">
            {d.gradingQueue.map((q) => (
              <li key={q.id} className="dl-row">
                <div>
                  <strong>{q.title}</strong>
                  <span className="dl-muted">
                    {q.course} · due {q.due}
                  </span>
                </div>
                <span className="dl-pill is-warn">{q.pending} pending</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Students to check in on">
        <table className="dl-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Class</th>
              <th className="num">Average</th>
            </tr>
          </thead>
          <tbody>
            {d.atRisk.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.course}</td>
                <td className="num">{s.average}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
