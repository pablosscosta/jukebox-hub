import { NavLink, useLocation } from 'react-router';

// Present on every page: the privacy policy and the terms are always one click away. "Sobre" leads
// to the landing page, so it is left out on the landing page itself. NavLink marks the current
// page with aria-current.
export function Footer() {
  const onLanding = useLocation().pathname === '/';

  return (
    <footer className="site-footer">
      {!onLanding && <NavLink to="/">Sobre</NavLink>}
      <NavLink to="/privacidade">Privacidade</NavLink>
      <NavLink to="/termos">Termos de uso</NavLink>
    </footer>
  );
}
