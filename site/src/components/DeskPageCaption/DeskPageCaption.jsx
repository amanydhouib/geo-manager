import './DeskPageCaption.css';

// The page counter under the open book: "02 / 05  We read", and the step in one sentence.
function DeskPageCaption({ pages, page }) {
  const step = page >= 0 ? pages[page] : null;
  const total = String(pages.length).padStart(2, '0');

  return (
    <div className={`desk-caption ${step ? 'desk-caption--on' : ''}`} aria-hidden="true">
      {step && (
        <div key={step.id} className="desk-caption__inner">
          <p className="desk-caption__count num">{`${step.number} / ${total}`}</p>
          <p className="desk-caption__title">{step.title}</p>
          <p className="desk-caption__text">{step.text}</p>
        </div>
      )}
      <ol className="desk-caption__dots">
        {pages.map((p, i) => (
          <li key={p.id} className={`desk-caption__dot ${i <= page ? 'desk-caption__dot--done' : ''}`} />
        ))}
      </ol>
    </div>
  );
}

export default DeskPageCaption;
