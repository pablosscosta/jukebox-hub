import logo from '../assets/spotify-logo-white.svg';

// Full Spotify logo, required next to content that comes from Spotify. The white version: the
// green one is only allowed on pure black or white, and the app's background is dark grey.
// 70px wide is the minimum the brand guidelines allow.
export function SpotifyLogo() {
  return <img className="spotify-logo" src={logo} alt="Spotify" width={70} height={19} />;
}
