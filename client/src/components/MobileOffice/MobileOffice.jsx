import { useState, useEffect } from 'react';
import { getBriefing, getActions } from '../../services/api';
import { STATIONS, stationById, requestedStation } from '../../lib/officeLayout';
import { currentObjective, expectedPayoff, callVerdict } from '../../lib/mission';
import Icon from '../Icon/Icon';
import OfficeSplash from '../OfficeSplash/OfficeSplash';
import OfficeTopBar from '../OfficeTopBar/OfficeTopBar';
import StationPanel from '../StationPanel/StationPanel';
import MissionObjective from '../MissionObjective/MissionObjective';
import MissionBanner from '../MissionBanner/MissionBanner';
import ErrorState from '../ErrorState/ErrorState';
import './MobileOffice.css';

const BANNER_MS = 2800;

// Phones skip the 3D room: the same places as a list of rooms, with the same mission layer.
function MobileOffice({ app, brand, account, theme, palette, onPaletteChange, onToggleTheme }) {
  const [boards, setBoards] = useState(null);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);
  const [entered, setEntered] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [visited, setVisited] = useState([]);
  const [banner, setBanner] = useState(null);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    Promise.all([getBriefing(brand.id), getActions(brand.id)])
      .then(([briefing, actions]) => { if (active) setBoards({ briefing, actions }); })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [brand.id, version]);

  useEffect(() => {
    if (!banner) return undefined;
    const id = setTimeout(() => setBanner(null), BANNER_MS);
    return () => clearTimeout(id);
  }, [banner]);

  function open(id) {
    setOpenId(id);
    setVisited((v) => (v.includes(id) ? v : [...v, id]));
  }

  function handleActionChanged(updated) {
    setVersion((v) => v + 1);
    if (updated.status === 'done') setBanner({ headline: 'Task complete', title: updated.title, detail: expectedPayoff(updated) });
  }

  if (error) return <div className="mobile-office__error"><ErrorState message={error} /></div>;

  const topActions = boards ? boards.briefing.topActions.map((t) => boards.actions.find((a) => a.id === t.id) || t) : [];
  const objective = boards ? currentObjective({ visited, topActions }) : null;

  if (!entered) {
    return (
      <OfficeSplash
        appName={app.name}
        period={boards?.briefing.period.label}
        headline={boards?.briefing.headline}
        progress={boards ? 100 : 40}
        onEnter={() => { setEntered(true); if (requestedStation()) open(requestedStation()); }}
        hint="Pick a room to open it."
      />
    );
  }

  return (
    <div className="mobile-office">
      <OfficeTopBar app={app} account={account} theme={theme} palette={palette} onPaletteChange={onPaletteChange} onToggleTheme={onToggleTheme} onHome={() => setOpenId(null)} />
      {objective && <MissionObjective objective={objective} onGo={() => open(objective.stationId)} />}
      <ul className="mobile-office__rooms">
        {STATIONS.map((station) => (
          <li key={station.id}>
            <button
              type="button"
              className={`mobile-office__room mobile-office__room--${station.id} ${objective?.stationId === station.id ? 'mobile-office__room--objective' : ''}`}
              onClick={() => open(station.id)}
            >
              <span className="mobile-office__icon"><Icon name={station.id} size={22} /></span>
              <span className="mobile-office__place">{station.label}</span>
              <span className="mobile-office__title">{station.title}</span>
              {objective?.stationId === station.id && <span className="mobile-office__flag">Objective</span>}
            </button>
          </li>
        ))}
      </ul>
      {openId && (
        <StationPanel
          station={stationById(openId)}
          brand={brand}
          onClose={() => setOpenId(null)}
          onNavigate={open}
          onActionChanged={handleActionChanged}
          onRunComplete={(analysis) => setBanner(callVerdict(analysis, brand.shortName))}
        />
      )}
      {banner && <MissionBanner {...banner} />}
    </div>
  );
}

export default MobileOffice;
