import { NavLink } from 'react-router';

// Present on every page: what the Jukebox Hub is, the privacy policy and the terms are always one
// click away, also for a guest who arrived through an invite link. NavLink marks the current page
// with aria-current.
export function Footer() {
  return (
    <footer className="site-footer">
      <NavLink to="/" end>
        Sobre
      </NavLink>
      <NavLink to="/privacidade">Privacidade</NavLink>
      <NavLink to="/termos">Termos de uso</NavLink>
    </footer>
  );
}
