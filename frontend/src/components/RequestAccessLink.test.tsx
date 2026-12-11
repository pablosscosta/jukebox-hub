import { render, screen } from '@testing-library/react';
import { RequestAccessLink } from './RequestAccessLink';

const contact = vi.hoisted(() => ({
  CONTACT_EMAIL: undefined as string | undefined,
  GITHUB_URL: 'https://github.com/pablosscosta/jukebox-hub',
}));
vi.mock('../contact', () => contact);

describe('RequestAccessLink', () => {
  it('opens a ready e-mail asking for the Spotify account to be added', () => {
    contact.CONTACT_EMAIL = 'contato@example.com';

    render(<RequestAccessLink />);

    const href = screen.getByRole('link', { name: 'Pedir acesso' }).getAttribute('href') ?? '';
    const url = new URL(href);
    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('contato@example.com');
    expect(url.searchParams.get('subject')).toBe('Acesso à Jukebox Hub');
    expect(url.searchParams.get('body')).toMatch(/E-mail da minha conta Spotify:/);
    expect(href).not.toContain('+');
  });

  it('shows nothing without a contact, instead of sending the e-mail somewhere public', () => {
    contact.CONTACT_EMAIL = undefined;

    const { container } = render(<RequestAccessLink />);

    expect(container).toBeEmptyDOMElement();
  });
});
