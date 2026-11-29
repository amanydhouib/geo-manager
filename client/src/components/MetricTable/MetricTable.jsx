import DeltaBadge from '../DeltaBadge/DeltaBadge';
import './MetricTable.css';

// This week's numbers as a striped table: metric, value, change, and what it measures.
function MetricTable({ kpis }) {
  return (
    <table className="metric-table">
      <thead>
        <tr>
          <th scope="col">Metric</th>
          <th scope="col" className="metric-table__num">This week</th>
          <th scope="col" className="metric-table__num">Change</th>
          <th scope="col" className="metric-table__what">What it measures</th>
        </tr>
      </thead>
      <tbody>
        {kpis.map((kpi) => (
          <tr key={kpi.id}>
            <th scope="row">{kpi.label}</th>
            <td className="metric-table__num metric-table__value num">
              {kpi.value ?? '–'}
              {kpi.value !== null && <span className="metric-table__unit">{kpi.unit}</span>}
            </td>
            <td className="metric-table__num">
              <DeltaBadge value={kpi.delta} unit={kpi.deltaUnit} trend={kpi.trend} />
            </td>
            <td className="metric-table__what">{kpi.hint}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default MetricTable;
