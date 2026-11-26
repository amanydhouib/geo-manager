import StepFragment from '../StepFragment/StepFragment';
import './HowItWorks.css';

// Four rooms of the office, each a card with a real piece of the app.
function HowItWorks({ how }) {
  return (
    <section className="how-it-works" id="how" aria-labelledby="how-title">
      <div className="wrap">
        <h2 id="how-title" className="how-it-works__title">{how.heading}</h2>
        <ol className="how-it-works__grid">
          {how.steps.map((step, i) => (
            <li key={step.id} className={`how-it-works__card how-it-works__card--${step.id}`}>
              <span className="how-it-works__number num">0{i + 1}</span>
              <h3 className="how-it-works__card-title">{step.title}</h3>
              <p className="how-it-works__text">{step.text}</p>
              <StepFragment fragment={step.fragment} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorks;
