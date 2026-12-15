// Shown for a station whose panel is not built yet (StationContent falls back to it).
import EmptyState from '../../components/EmptyState/EmptyState';
import './PlaceholderPage.css';

function PlaceholderPage({ title }) {
  return (
    <div className="placeholder-page">
      <h1 className="placeholder-page__title">{title}</h1>
      <EmptyState title="Not built yet" message="This module is next on the roadmap." />
    </div>
  );
}

export default PlaceholderPage;
