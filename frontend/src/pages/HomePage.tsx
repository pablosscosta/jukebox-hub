import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Brand } from '../components/Brand';
import { DemoVideo } from '../components/DemoVideo';
import { RequestAccessLink } from '../components/RequestAccessLink';
import { GITHUB_URL } from '../contact';
import { HostAccess } from './home/HostAccess';
import {
  ClockIcon,
  FairIcon,
  LiveIcon,
  LockIcon,
  PremiumIcon,
  QrIcon,
  StopIcon,
} from './home/icons';

// Where Spotify users remove an app's access on their side.
const SPOTIFY_APPS_URL = 'https://www.spotify.com/account/apps/';

// The landing page: the product first (a phone playing the guest's screen), then what makes it
// different, how a party works, the full demo and what a host needs before starting.
export function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  // Read once: the state is then cleared, so a reload doesn't show the notice again.
  const [disconnected] = useState(
    () => (location.state as { disconnected?: boolean } | null)?.disconnected === true,
  );

  useEffect(() => {
    if (disconnected) void navigate('.', { replace: true, state: null });
  }, [disconnected, navigate]);

  return (
    <main className="landing">
      {disconnected && (
        <p role="status" className="notice">
          Sua conta do Spotify foi desconectada. Seus dados foram apagados da Jukebox Hub.{' '}
          <a href={SPOTIFY_APPS_URL} target="_blank" rel="noreferrer">
            Remover o acesso no Spotify também (abre em nova aba)
          </a>
        </p>
      )}

      <header className="landing-hero">
        <div className="landing-hero-text">
          <h1>
            <Brand />
          </h1>
          <p className="landing-lead">
            A festa escolhe a música. Cada convidado pede a próxima pelo celular, sem conta e sem
            app.
          </p>
          <HostAccess />
        </div>
        <div className="phone">
          <DemoVideo
            name="demo-convidado"
            width={390}
            height={844}
            description="Tela do convidado no celular: ele busca uma música e ela entra na fila."
            label="o vídeo do convidado"
          />
        </div>
      </header>

      <section className="landing-band" aria-label="O que a Jukebox Hub tem de diferente">
        <ul className="features" role="list">
          <li>
            <QrIcon />
            <strong>Sem conta, sem app</strong>
            <span>O convidado só abre um link.</span>
          </li>
          <li>
            <FairIcon />
            <strong>Fila justa</strong>
            <span>Cada um tem a sua vez, e ninguém domina a playlist.</span>
          </li>
          <li>
            <LiveIcon />
            <strong>Ao vivo</strong>
            <span>A fila muda na hora em todos os celulares.</span>
          </li>
        </ul>
      </section>

      <section className="landing-section" aria-labelledby="como-funciona">
        <h2 id="como-funciona">Como funciona</h2>
        <ol className="steps" role="list">
          <li>O host cria a party e escolhe onde a música toca.</li>
          <li>Os convidados entram pelo QR code ou pelo link.</li>
          <li>A fila toca sozinha, na ordem justa.</li>
        </ol>
      </section>

      <section className="landing-band" aria-labelledby="veja-funcionando">
        <h2 id="veja-funcionando">Veja funcionando</h2>
        <DemoVideo
          name="demo"
          className="stage-video"
          width={1606}
          height={1060}
          label="a demonstração"
          description="O host no computador e um convidado no celular: o convidado adiciona uma música e a fila do host muda na hora. Dados fictícios."
        />
      </section>

      <section className="landing-section" aria-labelledby="limites">
        <div className="limits-card">
          <h2 id="limites">Antes de começar</h2>
          <ul className="limits" role="list">
            <li>
              <PremiumIcon />
              Quem cria a party precisa de Spotify Premium.
            </li>
            <li>
              <LockIcon />
              Versão de demonstração: só 5 contas liberadas pelo Spotify.
            </li>
            <li>
              <ClockIcon />O primeiro acesso pode levar até 1 minuto.
            </li>
            <li>
              <StopIcon />
              Quando a fila acaba, a música para.
            </li>
          </ul>
          <RequestAccessLink className="button" />
        </div>
      </section>

      <p className="landing-credits">
        Projeto de portfólio de Pablo Costa · <a href={GITHUB_URL}>Código no GitHub</a>
      </p>
    </main>
  );
}
