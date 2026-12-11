import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { saveHostToken } from '../auth/hostToken';
import { renderAt } from '../test/utils';

const contact = vi.hoisted(() => ({
  CONTACT_EMAIL: undefined as string | undefined,
  GITHUB_URL: 'https://github.com/pablosscosta/jukebox-hub',
}));
vi.mock('../contact', () => contact);

describe('HomePage', () => {
  beforeEach(() => {
    contact.CONTACT_EMAIL = 'contato@example.com';
  });

  it('shows what the Jukebox Hub is, what makes it different and how a party works', () => {
    renderAt('/');

    expect(screen.getByRole('heading', { level: 1, name: 'Jukebox Hub' })).toBeInTheDocument();
    expect(screen.getByText(/Cada convidado pede a próxima pelo celular/)).toBeInTheDocument();
    const features = screen.getByRole('region', { name: 'O que a Jukebox Hub tem de diferente' });
    expect(within(features).getByText('Sem conta, sem app')).toBeInTheDocument();
    expect(within(features).getByText('Fila justa')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Como funciona' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Tela do convidado no celular/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Código no GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/pablosscosta/jukebox-hub',
    );
  });

  it('warns next to the login that only allowed accounts get in, and lists the limits', () => {
    renderAt('/');

    expect(screen.getByText(/Só contas do Spotify liberadas/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ver limites' })).toHaveAttribute('href', '#limites');

    const limits = screen.getByRole('region', { name: 'Antes de começar' });
    expect(within(limits).getByText(/Spotify Premium/)).toBeInTheDocument();
    expect(within(limits).getByText(/só 5 contas liberadas/)).toBeInTheDocument();
    expect(within(limits).getByText(/até 1 minuto/)).toBeInTheDocument();
    expect(within(limits).getByText(/a música para/)).toBeInTheDocument();
    expect(within(limits).getByRole('link', { name: 'Pedir acesso' })).toBeInTheDocument();
  });

  it('leaves out "Pedir acesso" when there is no contact to send it to', () => {
    contact.CONTACT_EMAIL = undefined;

    renderAt('/');

    expect(screen.queryByRole('link', { name: 'Pedir acesso' })).not.toBeInTheDocument();
  });

  it('lets the visitor log in with Spotify only after accepting the terms', async () => {
    renderAt('/');

    expect(screen.queryByRole('link', { name: 'Entrar com Spotify' })).not.toBeInTheDocument();
    const disabledLogin = screen.getByRole('button', { name: 'Entrar com Spotify' });
    expect(disabledLogin).toBeDisabled();
    expect(disabledLogin).toHaveAccessibleDescription(/Li e aceito os Termos de uso/);

    await userEvent.click(
      screen.getByRole('checkbox', {
        name: /Li e aceito os Termos de uso e a Política de privacidade/,
      }),
    );

    expect(screen.getByRole('link', { name: 'Entrar com Spotify' })).toHaveAttribute(
      'href',
      'http://127.0.0.1:3000/auth/spotify',
    );
  });

  it('shows the landing to a logged-in host too, with the way back to their party', () => {
    saveHostToken('host-token');

    renderAt('/');

    expect(screen.getByRole('heading', { name: 'Como funciona' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Abrir minha party' })).toHaveAttribute(
      'href',
      '/host',
    );
    expect(screen.queryByRole('button', { name: 'Entrar com Spotify' })).not.toBeInTheDocument();
  });

  it('links every page back to the landing from the footer', () => {
    renderAt('/termos');

    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'Sobre' })).toHaveAttribute('href', '/');
    expect(within(footer).getByRole('link', { name: 'Termos de uso' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('leaves "Sobre" out of the footer on the landing page itself', () => {
    renderAt('/');

    const footer = screen.getByRole('contentinfo');
    expect(within(footer).queryByRole('link', { name: 'Sobre' })).not.toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: 'Privacidade' })).toBeInTheDocument();
  });
});
