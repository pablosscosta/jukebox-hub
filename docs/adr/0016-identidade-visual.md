# 0016 — Identidade visual própria, neutra em relação aos serviços de streaming

- **Status:** aceito
- **Data:** 2026-12-10

## Contexto
O visual da Jukebox Hub nasceu parecido com o do Spotify: tema escuro com o verde dele, fontes do
sistema e o favicon padrão do Vite. Três motivos pedem uma identidade própria:
- a Developer Policy do Spotify pede que o app seja visualmente diferente do Spotify;
- a ideia é suportar outros serviços de streaming no futuro, então a marca não pode pertencer a um deles;
- uma landing page vai apresentar o projeto no portfólio, e ela precisa de uma cara própria.

## Decisão
- **Nome mantido: Jukebox Hub.** Não cita nenhum serviço, e a busca não achou produto com o mesmo nome
  (só apps chamados "Jukebox", palavra comum). Trocar custaria repositório, domínio, vídeo e portfólio.
- **Paleta "neon de jukebox":** fundo escuro quente (`#16120F`) com destaque âmbar (`#FFB23F`), cores
  que nenhum serviço grande de streaming usa como marca. Todas as combinações de texto passam de 4,5:1.
- **Fontes:** Bricolage Grotesque nos títulos e Inter no texto (Google Fonts, OFL).
- **Logo:** o arco de jukebox com as três linhas da fila, legível a 16 px.
- O guia completo fica em [`docs/marca.md`](../marca.md); os logos, em `docs/brand/`.

## Alternativas
- **Paleta clara "vinil e papel"** (creme com coral queimado): bonita, mas trocaria o tema inteiro do
  app, e a tela da festa costuma ser usada à noite.
- **Paleta "fita cassete"** (azul-noite com mostarda): boa, mas menos ligada ao assunto.
- **Logo de vinil com a fila no selo:** recusado pelo dono do produto, que preferiu uma forma mais
  própria.
- **Logo de nota com lista:** parece o ícone genérico de playlist de muitos apps.
- **Logo de ficha com "play":** o triângulo num círculo lembra botões de player, inclusive o do YouTube.

## Consequências
- O app troca o verde pelos tokens novos, ganha favicon e prévia de link (Open Graph), e a demo é
  regravada: um PR próprio, antes da landing page.
- As fontes web pesam no carregamento: só os pesos usados, com `font-display: swap`.
- Daqui em diante, texto e visual novos seguem o `docs/marca.md`.
