// Home = the Manager's Desk: the 3D desk and process book (DeskStory), the seven case
// files (ModuleFolders), then the chat demo, Maestro's cards, the office teaser and the
// closing call. All words come from GET /api/site/home.
import { useState, useEffect } from 'react';
import { getHome } from '../../services/api';
import LoadingState from '../../components/LoadingState/LoadingState';
import ErrorState from '../../components/ErrorState/ErrorState';
import DeskStory from '../../components/DeskStory/DeskStory';
import ModuleFolders from '../../components/ModuleFolders/ModuleFolders';
import ManagerCards from '../../components/ManagerCards/ManagerCards';
import ChatDemo from '../../components/ChatDemo/ChatDemo';
import OfficeTeaser from '../../components/OfficeTeaser/OfficeTeaser';
import ClosingCall from '../../components/ClosingCall/ClosingCall';
import './HomePage.css';

// The home page: loads its words from GET /api/site/home, then shows the desk story and the sections.
function HomePage({ site }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getHome()
      .then((res) => { if (active) setData(res); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <LoadingState label="Loading the home page" variant="night" />;
  if (error) return <ErrorState message={error} />;
  if (!data) return <ErrorState message="Nothing to show yet." />;

  return (
    <div className="home-page">
      <DeskStory hero={data.hero} desk={data.desk} site={site} />
      <ModuleFolders folders={data.folders} site={site} />
      <ChatDemo demo={data.chatDemo} />
      <ManagerCards cards={data.managerCards} />
      <OfficeTeaser office={data.office} site={site} />
      <ClosingCall closing={data.closing} site={site} />
    </div>
  );
}

export default HomePage;
