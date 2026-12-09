# 0011 — Aceite dos termos só no frontend

- **Status:** aceito
- **Data:** 2026-12-09

## Contexto
A Developer Policy do Spotify pede que o app mostre uma política de privacidade e exija que o usuário
aceite um termo de uso com cláusulas mínimas. A Jukebox Hub tem dois tipos de usuário: o host, que
entra com o Spotify, e o convidado, que entra pelo link sem conta. O projeto é um portfólio, com até 5
hosts (limite do Personal Tier do Spotify).

## Decisão
- Páginas `/privacidade` e `/termos` no frontend, em TSX, com link no rodapé de todas as telas.
- **Host:** o botão "Entrar com Spotify" só funciona depois de marcar "Li e aceito os Termos de uso e a
  Política de privacidade".
- **Convidado:** um aviso no formulário de entrada ("Ao entrar, você concorda com..."), sem checkbox,
  para não atrasar a entrada pelo QR code.
- O aceite não é gravado no banco. A data da versão aparece nas duas páginas (`LEGAL_UPDATED_AT`).

## Alternativas
- **Gravar o aceite no host (`terms_accepted_at` e versão):** daria prova de quando cada host aceitou e
  permitiria pedir um novo aceite quando o texto mudasse. Exige migração e guarda um dado a mais, o
  que é demais para um portfólio com 5 hosts.
- **Textos em Markdown:** mais fáceis de editar, mas exigiriam uma biblioteca só para renderizar.

## Consequências
- Não há registro de quem aceitou nem de qual versão. Se o texto mudar de forma importante, quem já é
  host não é avisado; a data na página é a única referência.
- Quem chama a API direto, sem passar pela home, consegue entrar sem marcar o checkbox. O aceite é
  uma etapa da interface, não uma regra do backend.
- Mudar o texto é editar `PrivacyPage.tsx` ou `TermsPage.tsx` e a data em `LegalPage.tsx`.
