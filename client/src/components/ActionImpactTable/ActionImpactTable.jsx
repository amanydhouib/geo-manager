import DeltaBadge from '../DeltaBadge/DeltaBadge';
import './ActionImpactTable.css';

// "2026-12-15" -> "15 Dec", and a score or "–" when there were no answers that fortnight.
const date = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const score = (s) => (s.visibility === null ? '–' : s.visibility);

// Each finished task with the score before and after it, and how many answers each side is based on.
function ActionImpactTable({ actions }) {
  return (
    <div className="action-impact-table">
      <table>
        <thead>
          <tr>
            <th scope="col">Task</th>
            <th scope="col" className="action-impact-table__num">Before</th>
            <th scope="col" className="action-impact-table__num">After</th>
            <th scope="col" className="action-impact-table__num">Change</th>
          </tr>
        </thead>
        <tbody>
          {actions.map((a) => (
            <tr key={a.id}>
              <th scope="row" className="action-impact-table__task">
                {a.title}
                <span className="action-impact-table__meta">Done {date(a.doneAt)} · {a.before.runs} answers before, {a.after.runs} after</span>
              </th>
              <td className="action-impact-table__num num">{score(a.before)}</td>
              <td className="action-impact-table__num num">{score(a.after)}</td>
              <td className="action-impact-table__num">
                <DeltaBadge value={a.change} unit="pts" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ActionImpactTable;
