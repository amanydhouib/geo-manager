import FolderCard from '../FolderCard/FolderCard';
import './ModuleFolders.css';

// "Seven rooms. One manager.": the office's modules as folders on a dotted sheet.
function ModuleFolders({ folders, site }) {
  return (
    <section className="module-folders" aria-labelledby="module-folders-title">
      <div className="module-folders__inner wrap">
        <header className="module-folders__head">
          <p className="module-folders__eyebrow">The office</p>
          <h2 id="module-folders-title" className="module-folders__title">{folders.heading}</h2>
          <p className="module-folders__text">{folders.text}</p>
        </header>
        <ul className="module-folders__grid">
          {folders.items.map((item) => (
            <li key={item.id} className="module-folders__item">
              <FolderCard item={item} href={`${site.appUrl}/?station=${item.id}`} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default ModuleFolders;
