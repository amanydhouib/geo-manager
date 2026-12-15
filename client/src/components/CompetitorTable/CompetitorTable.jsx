// The lounge panel's ranking table: every tracked brand with its share of voice, mention rate
// and change since last week. Used by CompetitorsPage; rows come from GET /competitors.
import DeltaBadge from '../DeltaBadge/DeltaBadge';
import './CompetitorTable.css';

function CompetitorTable({ rows }) {
  return (
    <div className="competitor-table">
      <table>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Brand</th>
            <th scope="col" className="competitor-table__num">Share of voice</th>
            <th scope="col" className="competitor-table__num">Change</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.brandId} className={row.isBrand ? 'competitor-table__row--brand' : ''}>
              <td className="num competitor-table__rank">{i + 1}</td>
              <td>
                <span className="competitor-table__name">{row.name}</span>
                {row.isBrand && <span className="competitor-table__you">You</span>}
                <span className="competitor-table__bar" aria-hidden="true">
                  <span style={{ width: `${row.share * 3}%` }} />
                </span>
              </td>
              <td className="num competitor-table__num">{row.share}%</td>
              <td className="competitor-table__num">
                <DeltaBadge value={row.delta} unit="pts" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CompetitorTable;
