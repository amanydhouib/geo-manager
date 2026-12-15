// The checks on the business's website (fix / improve / OK) shown on the briefing.
import Icon from '../Icon/Icon';
import './SiteFindings.css';

const STATUS_LABEL = { fail: 'Fix', warn: 'Improve', pass: 'OK' };

function SiteFindings({ findings }) {
  return (
    <ul className="site-findings">
      {findings.map((finding) => (
        <li key={finding.id} className="site-findings__item">
          <span className={`site-findings__status site-findings__status--${finding.status}`}>
            {STATUS_LABEL[finding.status]}
          </span>
          <div className="site-findings__body">
            <p className="site-findings__title">{finding.title}</p>
            <p className="site-findings__detail">{finding.detail}</p>
          </div>
          <a className="site-findings__link" href={finding.url} target="_blank" rel="noreferrer" aria-label={`Open ${finding.url}`}>
            <Icon name="external" size={16} />
          </a>
        </li>
      ))}
    </ul>
  );
}

export default SiteFindings;
