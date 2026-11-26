import './GroupBox.css';

// Inset grey box with a bold title above it: the classic way to group related controls.
function GroupBox({ title, caption, aside, children, flush = false }) {
  return (
    <section className="group-box">
      <header className="group-box__header">
        <div>
          <h2 className="group-box__title">{title}</h2>
          {caption && <p className="group-box__caption">{caption}</p>}
        </div>
        {aside && <span className="group-box__aside">{aside}</span>}
      </header>
      <div className={`group-box__body ${flush ? 'group-box__body--flush' : ''}`}>{children}</div>
    </section>
  );
}

export default GroupBox;
