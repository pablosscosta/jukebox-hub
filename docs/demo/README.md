# Vídeo de demonstração

Grava a interface real do `frontend/` com o Playwright, respondendo todas as chamadas da API com dados
fictícios (`fixtures.mjs`). Assim dá para mostrar a Jukebox Hub funcionando sem conta do Spotify e sem
dado pessoal na tela. A música não toca de verdade.

## O que a gravação mostra
Duas telas gravadas ao mesmo tempo, com o mesmo estado:

- **Host** (desktop, 1000×844): a party "Churrasco de sábado" com a música atual e a fila.
- **Convidado** (celular, 390×844): entra pelo link como Bruno, busca "Tim Maia" e adiciona uma música.

A fila do host atualiza ao vivo com a música do Bruno (que entra antes da segunda música da Ana, pela
regra justa). Depois a música atual acaba e a próxima começa nas duas telas.

## Como as duas telas ficam distintas
As gravações são montadas num palco (`stage.mjs`): fundo claro que contrasta com o app escuro, uma
janela de navegador em volta do host, um aparelho em volta do convidado e um rótulo acima de cada tela,
dizendo o aparelho e quem está usando. O layout fica só nesse arquivo: dele saem a moldura (um SVG com
"buracos" transparentes onde as telas aparecem) e as posições que o `ffmpeg` usa para encaixar cada
gravação.

## Como funciona
- `page.route` intercepta tudo que vai para `http://127.0.0.1:3000` e responde segundo o contrato de
  `docs/api.md`. O script sobe o Vite na porta 5174 com `VITE_API_URL` apontando para esse endereço.
- O tempo real usa o `EventSource` de verdade: a conexão SSE fica parada até algo mudar, recebe
  `queue_changed` e termina; o navegador reconecta e espera o próximo aviso.
- O login é pulado gravando um token fictício no `localStorage` do host.
- As capas são SVGs gerados, sem arte de álbum.

## Regravar
Requisitos: Node 24, as dependências do `frontend/` instaladas e o `ffmpeg` no PATH.

```bash
cd docs/demo
npm install
npx playwright install chromium   # só na primeira vez (cerca de 170 MB)
npm run record
```

Saída em `docs/assets/`:

| Arquivo | Uso |
| --- | --- |
| `demo.mp4`, `demo.jpg` | o palco com as duas telas (1606×1060), para embutir em sites |
| `demo-host.mp4`, `demo-host.jpg` | vídeo e poster da tela do host |
| `demo-convidado.mp4`, `demo-convidado.jpg` | vídeo e poster da tela do convidado |
| `demo.gif` | o palco em tamanho menor, para o README |

Os vídeos e posters `demo` (o palco) e `demo-convidado` também são copiados para `frontend/public/demo/`,
onde a landing page do app os mostra.

## Prévia de link
`npm run og` gera `frontend/public/og-image.png` (1200×630, a imagem do `og:image`): o logo, o nome e
a frase de posicionamento de `docs/marca.md` ao lado de um recorte de `docs/assets/demo-host.jpg`. Como
o recorte vem do poster, rode `npm run record` antes quando o visual do app mudar.

O Playwright fica só aqui, com `package.json` próprio: não entra nas dependências do app nem no CI.
