import { splitMentions } from '../../lib/mentions';
import './LiveAnswer.css';

// The engine's answer as it streams in, with the brand in amber and competitors underlined.
function LiveAnswer({ engine, model, text, brands, isStreaming }) {
  // Engines answer in Markdown; drop bold markers so they don't show as asterisks.
  const segments = splitMentions(text.replace(/\*\*/g, ''), brands);

  return (
    <section className="live-answer" aria-live="polite" aria-busy={isStreaming}>
      <header className="live-answer__header">
        <span className={`live-answer__dot ${isStreaming ? 'live-answer__dot--on' : ''}`} aria-hidden="true" />
        <span className="live-answer__engine">{engine}</span>
        <span className="live-answer__model">{model}</span>
        <span className="live-answer__state">{isStreaming ? 'On the line' : 'Call ended'}</span>
      </header>
      <p className="live-answer__text">
        {text === '' && isStreaming && <span className="live-answer__waiting">Ringing…</span>}
        {segments.map((seg) =>
          seg.brand ? (
            <mark
              key={seg.start}
              className={seg.brand.isBrand ? 'live-answer__mark live-answer__mark--brand' : 'live-answer__mark'}
            >
              {seg.text}
            </mark>
          ) : (
            <span key={seg.start}>{seg.text}</span>
          ),
        )}
        {isStreaming && <span className="live-answer__caret" aria-hidden="true" />}
      </p>
    </section>
  );
}

export default LiveAnswer;
