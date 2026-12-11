import { useState } from 'react';
import { Link } from 'react-router';
import { spotifyLoginUrl } from '../../api/client';
import { getHostToken } from '../../auth/hostToken';

// How a host gets into the app from the landing page. A short warning sits next to the button and
// points to the limits, so nobody goes through the Spotify login only to find out their account
// can't create parties.
export function HostAccess() {
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  if (getHostToken()) {
    return (
      <div className="host-access">
        <Link className="button button-primary" to="/host">
          Abrir minha party
        </Link>
      </div>
    );
  }

  return (
    <div className="host-access">
      <label className="consent">
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(event) => {
            setAcceptedTerms(event.target.checked);
          }}
        />
        <span id="consent-text">
          Li e aceito os <Link to="/termos">Termos de uso</Link> e a{' '}
          <Link to="/privacidade">Política de privacidade</Link>
        </span>
      </label>
      <div className="host-access-actions">
        {acceptedTerms ? (
          <a className="button button-primary" href={spotifyLoginUrl}>
            Entrar com Spotify
          </a>
        ) : (
          <button type="button" className="button-primary" disabled aria-describedby="consent-text">
            Entrar com Spotify
          </button>
        )}
        <p className="hint">
          Só contas do Spotify liberadas · <a href="#limites">ver limites</a>
        </p>
      </div>
    </div>
  );
}
