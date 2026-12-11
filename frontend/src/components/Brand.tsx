import logoUrl from '../assets/logo.svg';

// The jukebox arch next to the name (docs/marca.md). The logo is decorative: the name is the text.
export function Brand() {
  return (
    <span className="brand">
      <img src={logoUrl} alt="" className="brand-logo" />
      Jukebox Hub
    </span>
  );
}
