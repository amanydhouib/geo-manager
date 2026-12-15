import { useState, useEffect } from 'react';
import { getAbout } from '../../services/api';
import LoadingState from '../../components/LoadingState/LoadingState';
import ErrorState from '../../components/ErrorState/ErrorState';
import GazetteMasthead from '../../components/GazetteMasthead/GazetteMasthead';
import StaffPortrait from '../../components/StaffPortrait/StaffPortrait';
import WordSearch from '../../components/WordSearch/WordSearch';
import MiniSudoku from '../../components/MiniSudoku/MiniSudoku';
import GazetteWanted from '../../components/GazetteWanted/GazetteWanted';
import LetterRain from '../../components/LetterRain/LetterRain';
import './AboutPage.css';

// About us as a 1920s newspaper: the story, the staff, two puzzles and the classifieds.
function AboutPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rain, setRain] = useState({ word: '', run: 0 });

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getAbout()
      .then((res) => { if (active) setData(res); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <LoadingState label="Printing the Gazette" />;
  if (error) return <ErrorState message={error} />;
  if (!data) return <ErrorState message="The Gazette has no issue yet." />;

  const { gazette, cast } = data;
  const celebrate = (word) => setRain((r) => ({ word, run: r.run + 1 }));

  return (
    <article className="about-page">
      <div className="about-page__paper wrap">
        <GazetteMasthead gazette={gazette} />

        <div className="about-page__front">
          <section className="about-page__lead" aria-labelledby="lead-title">
            <h2 id="lead-title" className="about-page__headline">{gazette.lead.headline}</h2>
            <p className="about-page__deck">{gazette.lead.deck}</p>
            <div className="about-page__columns">
              {gazette.lead.paragraphs.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
            </div>
          </section>

          <aside className="about-page__staff" aria-labelledby="staff-title">
            <h2 id="staff-title" className="about-page__box-title">The Staff of This Paper</h2>
            <ul className="about-page__staff-list">
              {cast.map((m) => (
                <li key={m.id} className="about-page__member">
                  <StaffPortrait id={m.id} />
                  <div>
                    <p className="about-page__member-name">{m.name}</p>
                    <p className="about-page__member-role">{m.role}</p>
                    <p className="about-page__member-bio">{m.bio}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <section className="about-page__puzzles" aria-labelledby="puzzles-title">
          <h2 id="puzzles-title" className="about-page__section-rule">The Puzzle Page</h2>
          <div className="about-page__puzzle-row">
            <WordSearch puzzle={gazette.wordSearch} onSolved={celebrate} />
            <MiniSudoku puzzle={gazette.sudoku} onSolved={celebrate} />
          </div>
        </section>

        <div className="about-page__bottom">
          {gazette.stories.map((s) => (
            <section key={s.id} className="about-page__story" aria-labelledby={`story-${s.id}`}>
              <h2 id={`story-${s.id}`} className="about-page__story-title">{s.headline}</h2>
              <p>{s.body}</p>
            </section>
          ))}
          <section className="about-page__classifieds" aria-labelledby="classifieds-title">
            <h2 id="classifieds-title" className="about-page__box-title">Classified Advertisements</h2>
            {gazette.classifieds.map((c) => (
              <p key={c.id} className="about-page__ad"><strong>{c.title}.</strong> {c.body}</p>
            ))}
          </section>
        </div>

        {gazette.wanted && <GazetteWanted wanted={gazette.wanted} />}
      </div>
      <LetterRain word={rain.word} runKey={rain.run} />
    </article>
  );
}

export default AboutPage;
