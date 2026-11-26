import './ClosingCall.css';

// The close: the main action set large, sent as an email to the team.
function ClosingCall({ closing, site }) {
  const subject = encodeURIComponent('My first briefing');
  return (
    <section className="closing-call" id="contact" aria-labelledby="closing-title">
      <div className="closing-call__inner wrap">
        <h2 id="closing-title" className="closing-call__title">{closing.heading}</h2>
        <p className="closing-call__text">{closing.text}</p>
        <a className="btn btn--light closing-call__button" href={`mailto:${site.email}?subject=${subject}`}>Email the team</a>
      </div>
    </section>
  );
}

export default ClosingCall;
