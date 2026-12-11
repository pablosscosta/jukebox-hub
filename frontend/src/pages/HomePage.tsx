import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { spotifyLoginUrl } from '../api/client';
import { getHostToken } from '../auth/hostToken';
import { Brand } from '../components/Brand';

// Where Spotify users remove an app's access on their side.
const SPOTIFY_APPS_URL = 'https://www.spotify.com/account/apps/';

export function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  // Read once: the state is then cleared, so a reload doesn't show the notice again.
  const [disconnected] = useState(
    () => (location.state as { disconnected?: boolean } | null)?.disconnected === true,
  );

  useEffect(() => {
    if (disconnected) void navigate('.', { replace: true, state: null });
  }, [disconnected, navigate]);

  if (getHostToken()) return <Navigate to="/host" replace />;

  return (
    <main className="hero">
      {disconnected && (
        <p role="status" className="notice">
          Sua conta do Spotify foi desconectada. Seus dados foram apagados da Jukebox Hub.{' '}
          <a href={SPOTIFY_APPS_URL} target="_blank" rel="noreferrer">
            Remover o acesso no Spotify também (abre em nova aba)
          </a>
        </p>
      )}
      <h1>
        <Brand />
      </h1>
      <p>Crie uma festa e deixe seus convidados escolherem a próxima música.</p>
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
      {acceptedTerms ? (
        <a className="button button-primary" href={spotifyLoginUrl}>
          Entrar com Spotify
        </a>
      ) : (
        <button type="button" className="button-primary" disabled aria-describedby="consent-text">
          Entrar com Spotify
        </button>
      )}
      <p className="hint" style={{ marginTop: 'var(--space-6)' }}>
        Quem cria a party precisa de Spotify Premium. Os convidados entram pelo link, sem conta.
      </p>
    </main>
  );
}
