import { Link } from 'react-router';

// Present on every page: the privacy policy and the terms are always one click away.
export function Footer() {
  return (
    <footer className="site-footer">
      <Link to="/privacidade">Privacidade</Link>
      <Link to="/termos">Termos de uso</Link>
    </footer>
  );
}
