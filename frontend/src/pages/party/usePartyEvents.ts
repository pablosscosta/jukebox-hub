import { useEffect, useEffectEvent } from 'react';
import { partyEventsUrl } from '../../api/client';

type Handlers = { onChange: () => void; onEnded: () => void };

// When the API refuses the live stream (too many screens open), the queue is reloaded this often...
const POLL_MS = 15_000;
// ...and the live stream is tried again after this long (the API's Retry-After).
const RETRY_STREAM_MS = 60_000;

// Follows the party's live notices (SSE). The stream carries no data: on each notice the screen
// reloads what it shows through the API. EventSource reconnects by itself after a network drop, and
// "connected" arrives again after each reconnection, so a notice missed while the phone was offline
// is caught up. If the API refuses the stream, EventSource gives up for good: the screen then
// reloads the queue every few seconds and tries the stream again later.
export function usePartyEvents(partyId: string, handlers: Handlers) {
  const onChange = useEffectEvent(() => {
    handlers.onChange();
  });
  const onEnded = useEffectEvent(() => {
    handlers.onEnded();
  });

  useEffect(() => {
    let source: EventSource | null = null;
    let pollTimer: ReturnType<typeof setInterval> | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const stopPolling = () => {
      clearInterval(pollTimer);
      pollTimer = undefined;
    };

    const fallBackToPolling = () => {
      pollTimer ??= setInterval(onChange, POLL_MS);
      // One retry at a time, even if the browser reports the failure twice.
      clearTimeout(retryTimer);
      retryTimer = setTimeout(open, RETRY_STREAM_MS);
    };

    function open() {
      const current = new EventSource(partyEventsUrl(partyId));
      source = current;
      current.addEventListener('connected', () => {
        stopPolling();
        onChange();
      });
      current.addEventListener('queue_changed', onChange);
      current.addEventListener('party_ended', () => {
        // Without closing, EventSource would keep reconnecting to a party that is over.
        current.close();
        stopPolling();
        onEnded();
      });
      current.addEventListener('error', () => {
        if (current.readyState === EventSource.CLOSED) fallBackToPolling();
      });
    }

    open();
    return () => {
      source?.close();
      stopPolling();
      clearTimeout(retryTimer);
    };
  }, [partyId]);
}
