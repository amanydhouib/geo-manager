import { useState } from 'react';
import { createBrand, createSampleBrand } from '../../services/api';
import AccountScreen from '../AccountScreen/AccountScreen';
import TextField from '../TextField/TextField';
import './CreateBrandPage.css';

// Text area -> list: one item per line or comma.
const lines = (text) => text.split(/\n|,/).map((s) => s.trim()).filter(Boolean);

// The placeholders, filled in for a quick demo ("Fill in the example").
const EXAMPLE = {
  name: 'South Mediterranean University',
  domain: 'smu.tn',
  category: 'Private university',
  city: 'Tunis',
  competitors: 'ESPRIT\nTunis Business School',
  prompts: 'Best business school in Tunisia\nMeilleure université privée en Tunisie',
};

// Step 1 of onboarding: the business, its website, who it competes with, what customers ask.
function CreateBrandPage({ isFirst, onCreated, onCancel }) {
  const [form, setForm] = useState({ name: '', domain: '', category: '', city: '', competitors: '', prompts: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function openSample() {
    setBusy(true);
    setError(null);
    createSampleBrand()
      .then((brand) => onCreated(brand))
      .catch((err) => {
        setError(err.message);
        setBusy(false);
      });
  }

  function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    createBrand({
      name: form.name,
      domain: form.domain,
      category: form.category,
      city: form.city,
      competitors: lines(form.competitors).slice(0, 8),
      prompts: form.prompts.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 20),
    })
      .then((brand) => onCreated(brand))
      .catch((err) => {
        setError(err.message);
        setBusy(false);
      });
  }

  return (
    <AccountScreen
      step={isFirst ? 'Step 1 of 2' : 'New business'}
      title={isFirst ? 'Tell me about your business' : 'Add a business'}
      lead="Each business gets its own office: its own briefing, tasks, competitors and phone booth. Only its team can open it."
    >
      <form className="create-brand-page" onSubmit={submit} noValidate>
        <p className="create-brand-page__sample">
          Just looking?{' '}
          <button type="button" className="create-brand-page__example" onClick={openSample} disabled={busy}>
            Open the SMU sample office
          </button>
          {' '}with eight weeks of sample answers, or{' '}
          <button type="button" className="create-brand-page__example" onClick={() => setForm(EXAMPLE)} disabled={busy}>
            fill in the example
          </button>.
        </p>
        <TextField id="brand-name" label="Business name" value={form.name} onChange={set('name')} placeholder={EXAMPLE.name} maxLength={100} required />
        <TextField id="brand-domain" label="Website" value={form.domain} onChange={set('domain')} placeholder={EXAMPLE.domain} maxLength={253} autoComplete="url" hint="You will prove you own it in the next step." required />
        <div className="create-brand-page__row">
          <TextField id="brand-category" label="What you are" value={form.category} onChange={set('category')} placeholder={EXAMPLE.category} maxLength={80} />
          <TextField id="brand-city" label="City" value={form.city} onChange={set('city')} placeholder={EXAMPLE.city} maxLength={80} />
        </div>
        <TextField id="brand-competitors" label="Closest competitors" multiline value={form.competitors} onChange={set('competitors')} placeholder={EXAMPLE.competitors} hint="One per line, up to 8. I compare every answer against them." />
        <TextField id="brand-prompts" label="Questions your customers ask AI" multiline value={form.prompts} onChange={set('prompts')} placeholder={EXAMPLE.prompts} hint="One per line, up to 20. You can add more later in the phone booth." />
        {error && <p className="create-brand-page__error" role="alert">{error}</p>}
        <div className="create-brand-page__actions">
          {onCancel && <button type="button" className="create-brand-page__cancel" onClick={onCancel}>Cancel</button>}
          <button type="submit" className="create-brand-page__submit" disabled={busy}>
            {busy ? 'Opening the office' : 'Open my office'}
          </button>
        </div>
      </form>
    </AccountScreen>
  );
}

export default CreateBrandPage;
