import { render, screen } from '@testing-library/react';
import { Contact } from './Contact';

const contact = vi.hoisted(() => ({
  CONTACT_EMAIL: undefined as string | undefined,
  GITHUB_URL: 'https://github.com/pablosscosta/jukebox-hub',
}));
vi.mock('../../contact', () => contact);

describe('Contact', () => {
  it('shows the e-mail when it is configured', () => {
    contact.CONTACT_EMAIL = 'contato@example.com';

    render(<Contact />);

    expect(screen.getByRole('link', { name: 'contato@example.com' })).toHaveAttribute(
      'href',
      'mailto:contato@example.com',
    );
  });

  it('points to the GitHub issues without an e-mail', () => {
    contact.CONTACT_EMAIL = undefined;

    render(<Contact />);

    expect(screen.getByRole('link', { name: /issue no GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/pablosscosta/jukebox-hub/issues',
    );
  });
});
