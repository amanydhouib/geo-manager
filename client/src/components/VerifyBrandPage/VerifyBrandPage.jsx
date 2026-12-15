import { useState, useEffect } from 'react';
import { getBrand, verifyBrand } from '../../services/api';
import AccountScreen from '../AccountScreen/AccountScreen';
import LoadingState from '../LoadingState/LoadingState';
import ErrorState from '../ErrorState/ErrorState';
import CopyField from '../CopyField/CopyField';
import './VerifyBrandPage.css';

// Step 2 of onboarding: prove you own the domain with a DNS TXT record, so nobody can claim
// your business (or a competitor's). "Skip for now" lets the project run without DNS access.
function VerifyBrandPage({ brandId, isFirst, allowSkip = true, onDone }) {
  const [brand, setBrand] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState(null);

  // Load the data from the API. `active` turns false on cleanup, so an answer that arrives
  // after the panel closed (or the business changed) is ignored.
  useEffect(() => {
    let active = true;
    getBrand(brandId)
      .then((res) => { if (active) setBrand(res); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [brandId]);

  function check() {
    setChecking(true);
    setCheckError(null);
    verifyBrand(brandId)
      .then((updated) => onDone(updated))
      .catch((err) => setCheckError(err.message))
      .finally(() => setChecking(false));
  }

  if (loading) return <div className="verify-brand-page__center"><LoadingState label="Loading your business" /></div>;
  if (error) return <div className="verify-brand-page__center"><ErrorState message={error} /></div>;

  const record = brand.verification;
  const isOwner = brand.role === 'owner';

  return (
    <AccountScreen
      step={isFirst ? 'Step 2 of 2 · Security' : 'Security'}
      title={`Prove you own ${brand.domain}`}
      lead="Only the people who control a domain can add a DNS record to it. Once it is verified, the domain is locked to your business and no one else can claim it."
      aside={allowSkip && (
        <button type="button" className="verify-brand-page__skip" onClick={() => onDone(null)}>
          Skip for now
          <span>Your office works without it. You can verify later from the account menu.</span>
        </button>
      )}
    >
      {brand.verified ? (
        <p className="verify-brand-page__ok">{brand.domain} is verified.</p>
      ) : (
        <>
          <ol className="verify-brand-page__steps">
            <li>Open the DNS settings where {brand.domain} is managed (your registrar or hosting).</li>
            <li>Add a <strong>TXT</strong> record with these values.</li>
            <li>Come back and press Check. DNS changes can take a few minutes.</li>
          </ol>
          <div className="verify-brand-page__record">
            <CopyField label="Type" value={record.type} />
            <CopyField label="Host / name" value="@" note={`or ${record.altHost}`} />
            <CopyField label="Value" value={record.value} />
          </div>
          {checkError && <p className="verify-brand-page__error" role="alert">{checkError}</p>}
          {isOwner ? (
            <button type="button" className="verify-brand-page__check" onClick={check} disabled={checking}>
              {checking ? 'Checking DNS' : 'Check now'}
            </button>
          ) : (
            <p className="verify-brand-page__note">Only an owner of this business can run the check.</p>
          )}
        </>
      )}
    </AccountScreen>
  );
}

export default VerifyBrandPage;
