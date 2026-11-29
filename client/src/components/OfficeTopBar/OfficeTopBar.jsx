import Icon from '../Icon/Icon';
import AccountMenu from '../AccountMenu/AccountMenu';
import { PALETTES } from '../../lib/officePalettes';
import './OfficeTopBar.css';

// Wordmark on the left (returns to the room); palette, theme and the account menu on the right.
function OfficeTopBar({ app, account, theme, palette, onPaletteChange, onToggleTheme, onHome }) {
  return (
    <header className="office-top-bar">
      <button type="button" className="office-top-bar__wordmark" onClick={onHome} aria-label="Back to the room">
        {app.name}
      </button>
      <div className="office-top-bar__right">
        <label className="office-top-bar__palette">
          <span className="sr-only">Office theme</span>
          <span className={`office-top-bar__swatch office-top-bar__swatch--${palette}`} aria-hidden="true" />
          <select value={palette} onChange={(e) => onPaletteChange(e.target.value)}>
            {Object.values(PALETTES).map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="office-top-bar__icon"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch panels to light' : 'Switch panels to dark'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
        </button>
        <AccountMenu account={account} />
      </div>
    </header>
  );
}

export default OfficeTopBar;
