# Marca da Jukebox Hub

O guia de identidade do produto. O app, o README, a landing page e o card do portfólio seguem o que
está aqui. Decisão registrada na [ADR 0016](adr/0016-identidade-visual.md).

## Posicionamento
> Uma jukebox para festas: quem recebe toca a música no próprio streaming, e os convidados escolhem a
> próxima pelo celular, sem precisar de conta.

- **Para quem:** quem recebe gente em casa (o host) e quem chega na festa (os convidados).
- **Problema:** uma pessoa só controla a música, e pedir música vira fila de gente em volta do celular.
- **Diferencial:** fila justa (ninguém monopoliza), convidados sem login e a música no streaming que o
  host já usa.
- O nome e a marca não citam nenhum serviço de streaming. O serviço aparece só como integração ("funciona
  com Spotify"), seguindo as regras de marca dele, porque a ideia é suportar outros no futuro.

## Nome
**Jukebox Hub**, sempre assim: duas palavras, iniciais maiúsculas. Nada de "JukeboxHub", "jukebox hub"
ou "JBH" em texto. No código e em URLs, `jukebox-hub`.

## Tom de voz
Direto, acolhedor e festivo sem exagero. Fala como um amigo que organiza a festa, sem marketing.

| Situação | Assim | Não assim |
|---|---|---|
| Botão | "Criar party" | "Comece agora sua experiência musical!" |
| Erro | "Essa música já está na fila." | "Ops! Algo deu errado :(" |
| Tela vazia | "A fila está vazia. Busque uma música para começar." | "Nada por aqui..." |

- Verbo no começo dos botões, frases curtas, sem ponto de exclamação no texto do sistema.
- "Party" e "convidado" são o vocabulário do produto (ADR 0003).

## Cores
Escuro quente com âmbar, a luz de uma jukebox de bar. Neutra em relação aos serviços de streaming:
nada de verde (Spotify), vermelho (YouTube), roxo (Deezer) ou rosa (Apple Music) como cor de marca.

| Papel | Nome | Hex | Uso |
|---|---|---|---|
| Fundo | Noite | `#16120F` | fundo das páginas |
| Superfície | Madeira | `#221C18` | cards, campos, listas |
| Borda | Fresta | `#3A302A` | divisórias e contornos |
| Texto | Creme | `#F6EEE3` | texto principal |
| Texto secundário | Areia | `#B8AA9A` | legendas, artista, dicas |
| Destaque | Âmbar | `#FFB23F` | ação principal, links, progresso, o logo |
| Destaque (hover) | Âmbar claro | `#FFC266` | hover do destaque |
| Texto sobre o destaque | Brasa | `#1A1208` | texto dentro de botões âmbar |
| Sucesso | Menta | `#8FD3B6` | confirmações |
| Erro | Coral | `#FF8A7A` | erros e ações destrutivas |

Contraste (WCAG, mínimo 4,5:1 para texto), conferido sobre o fundo e sobre a superfície:
Creme 16,2 e 14,6 · Areia 8,2 e 7,4 · Âmbar 10,4 e 9,4 · Menta 10,8 e 9,7 · Coral 8,1 e 7,4 ·
Brasa sobre Âmbar 10,3.

## Tipografia
Duas famílias do Google Fonts, licença aberta (OFL):

| Papel | Fonte | Pesos | Alternativa |
|---|---|---|---|
| Títulos, nome da party, números grandes | Bricolage Grotesque | 600, 700 | `system-ui, sans-serif` |
| Texto, botões, campos | Inter | 400, 600 | `system-ui, sans-serif` |

Carregar só os pesos listados, com `font-display: swap`. O app serve os arquivos das fontes ele mesmo
(pacotes `@fontsource`), sem chamar o Google a cada visita: assim o IP de quem usa não vai para o Google
e a política de privacidade não precisa citá-lo.

## Logo
O **arco de jukebox**: a silhueta clássica de uma jukebox, com três linhas dentro que são a fila.

- Arquivos: [`brand/logo.svg`](brand/logo.svg) (âmbar com as linhas na cor do fundo) e
  [`brand/logo-mono.svg`](brand/logo-mono.svg) (uma cor só, segue a cor do texto em volta).
- Legível de 16 px (favicon) para cima. Abaixo de 16 px, não usar.
- Sobre fundo escuro, a versão âmbar; sobre fundo claro ou foto, a monocromática em Noite.
- Ao lado do nome, o logo tem a altura das letras maiúsculas mais um pouco, e espaço livre de meia
  largura do arco em volta.
- Não girar, esticar, recolorir com outras cores nem pôr sombra ou brilho.

## Uso com serviços de streaming
- A marca do serviço (hoje, o Spotify) segue o guia dele: logo oficial, sem misturar com o nosso (nada de
  "Jukebox Hub for Spotify" como marca), e capas no formato original.
- Nosso logo nunca fica dentro ou colado no logo do serviço.
