import BriefingPage from '../../pages/BriefingPage/BriefingPage';
import ActionPlanPage from '../../pages/ActionPlanPage/ActionPlanPage';
import VisibilityPage from '../../pages/VisibilityPage/VisibilityPage';
import CompetitorsPage from '../../pages/CompetitorsPage/CompetitorsPage';
import PromptsPage from '../../pages/PromptsPage/PromptsPage';
import SourcesPage from '../../pages/SourcesPage/SourcesPage';
import ProgressPage from '../../pages/ProgressPage/ProgressPage';
import PlaceholderPage from '../../pages/PlaceholderPage/PlaceholderPage';
import './StationContent.css';

// Picks the page that fills a station's panel.
function StationContent({ station, brand, onNavigate, onActionChanged, onBoothUpdate, onRunComplete }) {
  switch (station.id) {
    case 'briefing':
      return <BriefingPage brand={brand} onNavigate={onNavigate} onActionChanged={onActionChanged} />;
    case 'actions':
      return <ActionPlanPage brand={brand} onActionChanged={onActionChanged} />;
    case 'visibility':
      return <VisibilityPage brand={brand} />;
    case 'sources':
      return <SourcesPage brand={brand} onNavigate={onNavigate} />;
    case 'progress':
      return <ProgressPage brand={brand} onNavigate={onNavigate} />;
    case 'competitors':
      return <CompetitorsPage brand={brand} />;
    case 'prompts':
      return <PromptsPage brand={brand} onBoothUpdate={onBoothUpdate} onRunComplete={onRunComplete} />;
    default:
      return <PlaceholderPage title={station.title} />;
  }
}

export default StationContent;
