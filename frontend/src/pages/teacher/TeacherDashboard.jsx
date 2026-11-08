import { useAuth } from "../../context/useAuth";
import { teacherData as d } from "../../services/mockData";
import {
  PageHeader,
  StatGrid,
  Panel,
  Bar,
} from "../../components/common/DashboardUI";

export default function TeacherDashboard() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        title={`Welcome, ${user?.name || "Teacher"}`}
        subtitle="Grading queue and class performance"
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

        <Panel title="Grading queue">
          <ul className="dl-list">
            {d.gradingQueue.map((q) => (
              <li key={q.id} className="dl-row">
                <div>
                  <strong>{q.title}</strong>
                  <span className="dl-sub">
                    {q.course} · due {q.due}
                  </span>
                </div>
                <span className="dl-pill">{q.pending} to grade</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Students at risk">
        <table className="dl-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Course</th>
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
