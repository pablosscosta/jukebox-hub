import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Brand } from '../../components/Brand';

// When the texts last changed. Update it with any change to the privacy policy or the terms.
export const LEGAL_UPDATED_AT = '9 de dezembro de 2026';

type Props = { title: string; children: ReactNode };

// Shared frame of the privacy policy and the terms of use.
export function LegalPage({ title, children }: Props) {
  return (
    <main className="legal">
      <p className="brand-line">
        <Link to="/">
          <Brand />
        </Link>
      </p>
      <h1>{title}</h1>
      <p className="hint">Última atualização: {LEGAL_UPDATED_AT}</p>
      {children}
    </main>
  );
}
