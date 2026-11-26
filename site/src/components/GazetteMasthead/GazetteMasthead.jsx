import './GazetteMasthead.css';

// The front-page masthead: issue line, the paper's name in deco capitals, motto and price.
function GazetteMasthead({ gazette }) {
  return (
    <header className="gazette-masthead">
      <div className="gazette-masthead__strip">
        <span>{gazette.issue}</span>
        <span>{gazette.dateline}</span>
        <span>{gazette.price}</span>
      </div>
      <h1 className="gazette-masthead__name">{gazette.masthead}</h1>
      <p className="gazette-masthead__motto">
        <span className="gazette-masthead__ornament" aria-hidden="true">✦</span>
        {gazette.motto}
        <span className="gazette-masthead__ornament" aria-hidden="true">✦</span>
      </p>
    </header>
  );
}

export default GazetteMasthead;
