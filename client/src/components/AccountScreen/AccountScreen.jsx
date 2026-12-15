import { useState, useEffect } from 'react';
import './AccountScreen.css';

// The frame for onboarding steps: the dark office behind one wide card, a step label on top.
function AccountScreen({ step, title, lead, children, aside }) {
  const [scroller, setScroller] = useState(null);

  // Each step starts at the top, not where the last screen was scrolled to.
  useEffect(() => {
    if (scroller) scroller.scrollTo(0, 0);
  }, [title, scroller]);

  return (
    <main className="account-screen" ref={setScroller}>
      <p className="account-screen__wordmark">GEO Manager</p>
      <section className="account-screen__card" aria-labelledby="account-screen-title">
        {step && <p className="account-screen__step">{step}</p>}
        <h1 id="account-screen-title" className="account-screen__title">{title}</h1>
        {lead && <p className="account-screen__lead">{lead}</p>}
        {children}
      </section>
      {aside && <div className="account-screen__aside">{aside}</div>}
    </main>
  );
}

export default AccountScreen;
