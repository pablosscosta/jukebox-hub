import { CONTACT_EMAIL, GITHUB_URL } from '../../contact';

// How to reach the developer: the e-mail when it is configured, the GitHub repository otherwise.
export function Contact() {
  if (CONTACT_EMAIL) return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

  return <a href={`${GITHUB_URL}/issues`}>uma issue no GitHub do projeto</a>;
}
