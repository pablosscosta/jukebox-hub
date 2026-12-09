import type { ReactNode } from 'react';
import { spotifyTrackUrl } from '../spotify';

type Props = { trackId: string; title: string; children: ReactNode };

// A song title that opens the song on Spotify, in a new tab.
export function SpotifyTrackLink({ trackId, title, children }: Props) {
  return (
    <a
      className="track-link"
      href={spotifyTrackUrl(trackId)}
      target="_blank"
      rel="noreferrer"
      aria-label={`Abrir ${title} no Spotify (abre em nova aba)`}
    >
      {children}
    </a>
  );
}
