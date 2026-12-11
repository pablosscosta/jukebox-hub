import { CONTACT_EMAIL } from '../contact';
import { requestAccessUrl } from '../requestAccess';

// "Pedir acesso": a ready e-mail to the developer. Without a configured contact (local dev, for
// example) there is nowhere private to send the request, so nothing is shown.
export function RequestAccessLink({ className }: { className?: string }) {
  if (!CONTACT_EMAIL) return null;

  return (
    <a className={className} href={requestAccessUrl(CONTACT_EMAIL)}>
      Pedir acesso
    </a>
  );
}
