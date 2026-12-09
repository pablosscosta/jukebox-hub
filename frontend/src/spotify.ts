// Spotify's Developer Policy asks that songs and covers link back to Spotify.
export function spotifyTrackUrl(trackId: string) {
  return `https://open.spotify.com/track/${encodeURIComponent(trackId)}`;
}
