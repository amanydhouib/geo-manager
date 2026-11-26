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
