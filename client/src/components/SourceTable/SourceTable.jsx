import './SourceTable.css';

// Sites named or linked in answers: how often, and how often you were named alongside.
function SourceTable({ sources }) {
  return (
    <div className="source-table">
      <table>
        <thead>
          <tr>
            <th scope="col">Site</th>
            <th scope="col" className="source-table__num">In answers</th>
            <th scope="col" className="source-table__num">You named too</th>
          </tr>
        </thead>
        <tbody>
          {sources.map((s) => (
            <tr key={s.domain} className={s.isOwnSite ? 'source-table__row--own' : ''}>
              <th scope="row" className="source-table__domain">
                {s.domain}
                {s.isOwnSite && <span className="source-table__tag">Your site</span>}
              </th>
              <td className="source-table__num num">{s.share}%</td>
              <td className="source-table__num num">{s.withBrand} of {s.runs}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default SourceTable;
