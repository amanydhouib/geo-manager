// The office screen: the three.js canvas, the hotspots on the objects, the station bar,
// the mission layer and the side panel. focusedId (useState) says which room the camera is
// in; it is the app's whole "navigation". Data for the boards drawn in 3D (memo, whiteboard,
// pegboard) is loaded here from services/api.js and passed down.
import { useState, useEffect } from 'react';
import { getBriefing, getActions, getSources } from '../../services/api';
import { STATIONS, HOME_VIEW, stationById, requestedStation } from '../../lib/officeLayout';
import { paletteById } from '../../lib/officePalettes';
import { currentObjective, expectedPayoff, callVerdict } from '../../lib/mission';
import OfficeCanvas from '../OfficeCanvas/OfficeCanvas';
import OfficeHotspot from '../OfficeHotspot/OfficeHotspot';
import OfficeSplash from '../OfficeSplash/OfficeSplash';
import OfficeTopBar from '../OfficeTopBar/OfficeTopBar';
import StationBar from '../StationBar/StationBar';
import StationPanel from '../StationPanel/StationPanel';
import MissionObjective from '../MissionObjective/MissionObjective';
import MissionTitleCard from '../MissionTitleCard/MissionTitleCard';
import MissionBanner from '../MissionBanner/MissionBanner';
import ErrorState from '../ErrorState/ErrorState';
import './Office.css';

const TITLE_CARD_MS = 1300;
const BANNER_MS = 2800;
// true when the user asked the system for less motion: flights become jumps, title cards are skipped.
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The 3D office with its mission layer. Fly to a station, a title card flashes, the panel opens.
function Office({ app, brand, account, theme, palette, onPaletteChange, onToggleTheme }) {
  const [controller, setController] = useState(null);
  const [flying, setFlying] = useState(false);
  const [sceneError, setSceneError] = useState(null);
  const [boards, setBoards] = useState(null);
  const [version, setVersion] = useState(0);
  const [entered, setEntered] = useState(false);
  const [focusedId, setFocusedId] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [banner, setBanner] = useState(null);
  const [visited, setVisited] = useState([]);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    // The pegboard is a nice-to-have: if sources fail to load, the rest of the room still draws.
    Promise.all([getBriefing(brand.id), getActions(brand.id), getSources(brand.id).catch(() => null)])
      .then(([briefing, actions, sources]) => { if (active) setBoards({ briefing, actions, sources }); })
      .catch((err) => { if (active) setSceneError(err.message); });
    return () => { active = false; };
  }, [brand.id, version]);

  // Draw live data onto the boards once the web fonts (handwriting, titles) are ready.
  useEffect(() => {
    if (!controller || !boards) return undefined;
    let active = true;
    document.fonts.ready.then(() => { if (active) controller.setBoards(boards); });
    return () => { active = false; };
  }, [controller, boards]);

  // A new palette rebuilds the scene; put the camera back where the user was.
  useEffect(() => {
    if (!controller || !entered) return;
    const station = focusedId ? stationById(focusedId) : null;
    controller.flyTo(station ? station.view : HOME_VIEW, { instant: true });
  }, [controller]); // eslint-disable-line react-hooks/exhaustive-deps

  // Camera arrived at a station: the title card shows (derived below), then the panel opens.
  useEffect(() => {
    if (flying || !focusedId) return undefined;
    const id = setTimeout(() => {
      setPanelOpen(true);
      setVisited((v) => (v.includes(focusedId) ? v : [...v, focusedId]));
    }, reducedMotion() ? 0 : TITLE_CARD_MS);
    return () => clearTimeout(id);
  }, [flying, focusedId]);

  useEffect(() => {
    if (controller) controller.setPanelOffset(panelOpen && window.innerWidth >= 1024 ? 250 : 0);
  }, [controller, panelOpen]);

  useEffect(() => {
    if (!banner) return undefined;
    const id = setTimeout(() => setBanner(null), BANNER_MS);
    return () => clearTimeout(id);
  }, [banner]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape' && focusedId) goHome();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function enter() {
    setEntered(true);
    const wanted = requestedStation();
    if (wanted) {
      setFocusedId(wanted);
      controller.flyTo(stationById(wanted).view, { instant: reducedMotion() });
    } else controller.flyTo(HOME_VIEW, { instant: reducedMotion() });
  }

  function goTo(id) {
    if (id === focusedId) return;
    setPanelOpen(false);
    setFocusedId(id);
    controller.flyTo(stationById(id).view, { instant: reducedMotion() });
  }

  function goHome() {
    setPanelOpen(false);
    setFocusedId(null);
    controller.flyTo(HOME_VIEW, { instant: reducedMotion() });
  }

  function handleActionChanged(updated) {
    setVersion((v) => v + 1);
    if (updated.status === 'done') {
      setBanner({ headline: 'Task complete', title: updated.title, detail: expectedPayoff(updated) });
    }
  }

  function handleRunComplete(analysis) {
    setBanner(callVerdict(analysis, brand.shortName));
  }

  if (sceneError) return <div className="office__error"><ErrorState message={sceneError} /></div>;

  const progress = (controller ? 50 : 0) + (boards ? 50 : 0);
  const topActions = boards ? boards.briefing.topActions.map((t) => boards.actions.find((a) => a.id === t.id) || t) : [];
  const objective = boards ? currentObjective({ visited, topActions }) : null;
  const focused = focusedId ? stationById(focusedId) : null;
  const titleCard = focused && entered && !flying && !panelOpen && !reducedMotion() ? focused : null;

  return (
    <div className={`office ${flying ? 'office--flying' : ''} ${panelOpen ? 'office--panel' : ''}`}>
      <OfficeCanvas palette={paletteById(palette)} onReady={setController} onFlyChange={setFlying} onError={setSceneError}>
        {entered && !focusedId && !flying && STATIONS.map((station) => (
          <OfficeHotspot key={station.id} station={station} isObjective={objective?.stationId === station.id} onSelect={goTo} />
        ))}
      </OfficeCanvas>

      <span className="office__letterbox office__letterbox--top" aria-hidden="true" />
      <span className="office__letterbox office__letterbox--bottom" aria-hidden="true" />

      {entered && <OfficeTopBar app={app} account={account} theme={theme} palette={palette} onPaletteChange={onPaletteChange} onToggleTheme={onToggleTheme} onHome={goHome} />}
      {entered && !focusedId && !flying && objective && (
        <MissionObjective objective={objective} onGo={() => goTo(objective.stationId)} />
      )}
      {entered && !flying && (
        <StationBar stations={STATIONS} focusedId={focusedId} objectiveId={objective?.stationId} onSelect={goTo} />
      )}
      {focused && panelOpen && (
        <StationPanel
          station={focused}
          brand={brand}
          onClose={goHome}
          onNavigate={goTo}
          onActionChanged={handleActionChanged}
          onBoothUpdate={(state) => controller && controller.setBoothScreen(state)}
          onRunComplete={handleRunComplete}
        />
      )}
      {titleCard && <MissionTitleCard eyebrow={titleCard.label} title={titleCard.title} />}
      {banner && <MissionBanner {...banner} />}
      {!entered && (
        <OfficeSplash
          appName={app.name}
          period={boards?.briefing.period.label}
          headline={boards?.briefing.headline}
          progress={progress}
          onEnter={enter}
        />
      )}
    </div>
  );
}

export default Office;
