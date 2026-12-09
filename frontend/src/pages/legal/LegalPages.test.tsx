import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt } from '../../test/utils';

describe('legal pages', () => {
  it('explains what data is kept, for how long, and how to delete it', () => {
    renderAt('/privacidade');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Política de privacidade' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Quais dados guardamos' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Cookies e armazenamento no navegador' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Desconectar Spotify/)).toBeInTheDocument();
    expect(screen.getByText(/6 meses sem usar a Jukebox Hub/)).toBeInTheDocument();
    expect(screen.getByText(/Pablo Costa/)).toBeInTheDocument();
  });

  it('has the terms Spotify requires', () => {
    renderAt('/termos');

    expect(screen.getByRole('heading', { level: 1, name: 'Termos de uso' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Spotify como terceiro beneficiário' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/engenharia reversa/)).toBeInTheDocument();
    expect(screen.getByText(/obras derivadas/)).toBeInTheDocument();
    expect(screen.getByText(/não o Spotify nem outros terceiros/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sem garantias' })).toBeInTheDocument();
    expect(
      screen.getByText(/nenhuma garantia nem declaração em nome do Spotify/),
    ).toBeInTheDocument();
  });

  it('can be reached from the footer of any page', async () => {
    renderAt('/');

    const footer = screen.getByRole('contentinfo');
    await userEvent.click(within(footer).getByRole('link', { name: 'Termos de uso' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Termos de uso' })).toBeInTheDocument();

    await userEvent.click(
      within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Privacidade' }),
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Política de privacidade' }),
    ).toBeInTheDocument();
  });
});
