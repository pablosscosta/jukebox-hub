import { useEffect, useRef, useState } from 'react';
import { ApiError, disconnectAccount } from '../../api/client';

type Props = {
  token: string;
  onDisconnected: () => void;
  onUnauthorized: () => void;
};

// Lets the host disconnect their Spotify account: the API deletes everything the Jukebox Hub keeps
// about them. Asks first, on the page itself (some in-app browsers block confirm()).
export function DisconnectAccount({ token, onDisconnected, onUnauthorized }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  // The button that opened the confirmation disappears: keep the keyboard focus on the safe option.
  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  async function handleDisconnect() {
    setDisconnecting(true);
    setError(null);
    try {
      await disconnectAccount(token);
      onDisconnected();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onUnauthorized();
      else setError('Não conseguimos desconectar sua conta. Tente de novo.');
      setDisconnecting(false);
    }
  }

  return (
    <section className="account-section" aria-labelledby="account-title">
      <h2 id="account-title">Sua conta</h2>
      {!confirming ? (
        <button
          type="button"
          className="button-ghost button-small"
          onClick={() => {
            setConfirming(true);
          }}
        >
          Desconectar Spotify
        </button>
      ) : (
        <div className="confirm-box" role="group" aria-label="Confirmar desconexão">
          {error && <p role="alert">{error}</p>}
          <p>
            Desconectar apaga todos os seus dados da Jukebox Hub: parties, convidados e filas. Uma
            party ativa é encerrada.
          </p>
          <div className="confirm-actions">
            <button
              type="button"
              className="button-danger"
              onClick={() => void handleDisconnect()}
              disabled={disconnecting}
            >
              {disconnecting ? 'Desconectando...' : 'Sim, desconectar'}
            </button>
            <button
              ref={cancelRef}
              type="button"
              className="button-ghost"
              onClick={() => {
                setConfirming(false);
              }}
              disabled={disconnecting}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
