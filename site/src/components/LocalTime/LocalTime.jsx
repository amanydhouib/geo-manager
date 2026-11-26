import { useState, useEffect } from 'react';
import './LocalTime.css';

// The current time in the studio's city, ticking every half minute.
function LocalTime({ timeZone, city }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const time = now.toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' });
  return (
    <p className="local-time">
      Local time in {city}: <time className="num" dateTime={now.toISOString()}>{time}</time>
    </p>
  );
}

export default LocalTime;
