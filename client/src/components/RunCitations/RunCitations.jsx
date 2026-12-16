// The pages a searching engine read before answering (Gemini with Google Search). Shown under
// the call's verdict in the phone booth; each link opens the page in a new tab. Engines that
// answer from memory send no citations, and then nothing is shown.
import './RunCitations.css';

function RunCitations({ citations }) {
  if (!citations || citations.length === 0) return null;
  return (
    <div className="run-citations">
      <p className="run-citations__title">Searched the web · {citations.length} {citations.length === 1 ? 'page' : 'pages'} used</p>
      <ul className="run-citations__list">
        {citations.map((c) => (
          <li key={c.uri}>
            <a className="run-citations__link" href={c.uri} target="_blank" rel="noopener noreferrer">{c.title || 'Source'}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default RunCitations;
