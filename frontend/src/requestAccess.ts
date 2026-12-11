// Spotify lets an app in development mode serve only the accounts added by hand in its dashboard.
// "Pedir acesso" opens a ready e-mail to the developer; nothing is sent until the visitor sends it.
// There is no fallback to the GitHub issues on purpose: they are public, and the request carries
// the visitor's e-mail.
const SUBJECT = 'Acesso à Jukebox Hub';
const BODY = 'Quero criar parties na Jukebox Hub.\n\nE-mail da minha conta Spotify: ';

export function requestAccessUrl(email: string): string {
  const query = new URLSearchParams({ subject: SUBJECT, body: BODY }).toString();
  // mailto wants %20 for spaces; URLSearchParams writes "+" (a literal "+" becomes %2B).
  return `mailto:${email}?${query.replaceAll('+', '%20')}`;
}
