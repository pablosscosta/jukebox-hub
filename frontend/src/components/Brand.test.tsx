import { render, screen } from '@testing-library/react';
import { renderAt } from '../test/utils';
import { Brand } from './Brand';

describe('Brand', () => {
  it('shows the name with the logo as decoration only', () => {
    const { container } = render(<Brand />);

    expect(screen.getByText('Jukebox Hub')).toBeInTheDocument();
    // alt="" keeps the logo out of the accessible name: screen readers read "Jukebox Hub" once.
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('links back home from the legal pages', () => {
    renderAt('/termos');

    expect(screen.getByRole('link', { name: 'Jukebox Hub' })).toHaveAttribute('href', '/');
  });
});
