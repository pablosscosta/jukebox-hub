# Roadmap

## Base
- [x] Monorepo com `backend/` (Rails API) e `frontend/` (React + TS)
- [x] Lint, formatação e testes de exemplo nas duas aplicações
- [x] CI no GitHub Actions
- [x] **Cobertura de testes no CI** (`chore/test-coverage`)
  - SimpleCov no backend e `@vitest/coverage-v8` no frontend
  - O CI falha abaixo de 70% das linhas ou dos branches, em cada lado
  - Rodar os testes no dia a dia continua sem medir cobertura (`COVERAGE=1` / `--coverage` liga)
- [x] Documentação revisada e ADRs iniciais

## MVP
- [x] **Host via Spotify OAuth**
  - [x] Login com Authorization Code + PKCE, tokens criptografados e renovação automática
  - [x] Escolha de device e criação da party (só Premium, uma party ativa por host)
- [x] **Convite**: link único + QR code; participante entra sem login e recebe token anônimo
- [x] **Fila**: busca no Spotify, até 5 músicas esperando por participante (host incluso), sem
  duplicatas e sem 3 seguidas da mesma pessoa quando há outras na fila ([ADR 0007](adr/0007-fila-justa.md))
- [x] **Playback**: avanço automático ao fim da faixa; pular, remover e tocar só pelo host; música
  tocada direto no app do Spotify "fura a fila" ([ADR 0008](adr/0008-avanco-da-fila.md))
- [x] **Tempo real e ciclo de vida**: fila ao vivo por SSE, encerramento pelo host, expiração após 6 h
  sem atividade e limpeza dos dados ([ADR 0004](adr/0004-sse-com-postgres-listen-notify.md))
- [x] **Hospedagem**: no ar no Render gratuito, com a API em Docker
  ([ADR 0009](adr/0009-hospedagem-render.md)); conta Spotify não liberada vê como pedir acesso
- [x] **Acabamento visual**: tema escuro com verde, "Tocando agora" com capa e progresso, layout pensado
  para o celular e botões com alvo de toque de 44 px

## Termos do Spotify (prazo: 07/01/2027)
A Developer Policy do Spotify de 08/12/2026 passa a valer em 07/01/2027. Um PR para cada parte:
- [x] **Desconectar a conta e apagar os dados** (`feat/disconnect-account`)
  - Um botão visível na página do host apaga na hora todos os dados do host
  - A party ativa é encerrada antes, e os convidados com a tela aberta veem que ela acabou
  - O token antigo deixa de funcionar
  - Acesso revogado no Spotify (ou refresh token vencido) também apaga os dados
  - O host recebe o link para tirar o acesso também do lado do Spotify
- [x] **Política de privacidade e termo de uso** (`feat/legal-pages`)
  - Páginas `/privacidade` e `/termos`, com link no rodapé de todas as telas
  - O host só consegue entrar com o Spotify depois de marcar que aceita os termos e a política
  - O convidado vê, ao entrar na party, que entrar significa concordar com os dois
  - Os termos têm as cláusulas mínimas da Developer Policy do Spotify
- [x] **Atribuição** (`feat/spotify-attribution`)
  - O título de cada música (busca, fila e "Tocando agora") abre a música no Spotify, em nova aba
  - O logo do Spotify (versão branca, 70 px) aparece uma vez em cada bloco com conteúdo do Spotify
  - Capas sem corte (`object-fit: contain`) e com cantos de 4 px nas miniaturas e 8 px nas grandes

## Disponibilidade
- [x] **Limites de uso** (`feat/availability-limits`)
  - No máximo 10 streams ao vivo (SSE) ao mesmo tempo; acima disso, `503 stream_capacity` com
    `Retry-After`, sobrando threads do Puma para o resto da API e para o `/up`
  - Quem não consegue o stream recarrega a fila a cada 15 s e tenta o stream de novo depois de 1 min
  - Busca (20/min) e adicionar música (10/min) limitadas por participante, não por IP: numa festa
    todos estão no mesmo Wi-Fi
  - Entrar na party limitado a 30/min por party, e trocar o código de login a 60/min no total, sem
    depender do IP do cliente (que o proxy do Render pode esconder)
  - No máximo 50 participantes por party (`422 party_full`)
- [ ] **429 do Spotify e pool do banco** (`fix/spotify-429-db-pool`)
  - Um 429 do Spotify vira `503 spotify_rate_limited` com `Retry-After`, e não mais
    `502 spotify_unavailable`
  - 429 com `QUOTA_EXCEEDED` vira `503 spotify_quota_exceeded`
  - O job que acompanha a música espera o `Retry-After` (ou 15 s, sem o header) e tenta até 4 vezes;
    com a cota esgotada, para sem tentar de novo
  - Corpo do 429 fora do formato documentado continua sendo tratado como rate limit
  - `DB_POOL` cabe no pior caso de um processo e fica abaixo do limite do Postgres gratuito, mesmo
    com dois processos durante um deploy (ADR 0014)
- [x] **Apagar o plano do Spotify do host** (ADR 0015)
  - A coluna `hosts.product` não é usada desde que o Spotify tirou o plano do perfil
  - 1º deploy (`chore/ignore-hosts-product`): o model ignora a coluna e para de gravá-la
  - 2º deploy (`chore/drop-hosts-product`): a migração apaga a coluna e volta com `db:rollback`
    (a coluna volta vazia)

## Depois do MVP
- [x] **Identidade e apresentação**, neutra em relação aos serviços de streaming
  ([marca](marca.md), [ADR 0016](adr/0016-identidade-visual.md))
  - [x] Guia de marca: posicionamento, tom de voz, paleta âmbar, Bricolage Grotesque + Inter e o logo
    do arco de jukebox
  - [x] **Aplicar no app** (`feat/apply-brand`)
    - Cores do guia nos tokens de `index.css`, sem nenhum verde; cada par de texto com contraste de
      4,5:1 ou mais, e o foco visível em âmbar
    - Bricolage Grotesque nos títulos (600, 700) e Inter no texto (400, 600), servidas pelo próprio
      app, sem chamar o Google, com `font-display: swap` e `system-ui` como alternativa
    - Logo do arco ao lado do nome na página inicial, na página do host, na do convidado e nas páginas
      legais; favicon com o mesmo logo
    - Prévia de link: `og:title`, `og:description` com a frase de posicionamento e `og:image` 1200×630
      com nome, frase e um recorte do produto com dados fictícios
    - Demo regravada com a marca nova
    - Logo e links do Spotify continuam como antes, sem o nosso logo colado neles
  - [x] **Landing page em `/`** (`feat/landing-page`)
    - Explica o que é, por que existe e como funciona, sem jargão técnico; o "como foi feito" é um
      parágrafo com link para o GitHub
    - As limitações (Spotify Premium, conta liberada até 5, servidor que dorme, música que para quando
      a fila acaba) ficam a um clique do botão de entrar, com "Pedir acesso" (e-mail pronto, nunca as
      issues públicas)
    - Vídeo da demo mudo e em loop, com botão de pausar; parado quando o sistema pede menos movimento
    - Host logado vê a landing com "Abrir minha party"; todas as telas têm "Sobre" no rodapé
    - Bom no celular e no desktop, com o contraste e o foco do guia
- [ ] Votação para pular faixa
- [ ] Busca de faixas com cache
- [ ] Histórico de parties do host
- [ ] Avaliar: host reordenar a fila (hoje a ordem é calculada pela regra justa)
- [ ] Playlist de fundo: quando a fila acaba, tocar uma playlist escolhida pelo host (`context_uri`) até
  alguém adicionar uma música. Hoje a música para: o Autoplay do Spotify só continua a partir de um
  álbum ou playlist, e a jukebox toca músicas avulsas. A API de recomendações do Spotify não está
  disponível para apps novos.
- [ ] Avaliar: botões "Tocar a seguir" e "Tocar agora" na busca, só para o host
- [ ] Avaliar: transição sem silêncio entre músicas
- [ ] Avaliar: Web Playback SDK (a aba da Jukebox Hub como player, sem o app do Spotify)
- [ ] Servidor que não dorme, se o app crescer (VM da Oracle com Kamal ou plano pago)
- [ ] Avaliar: pedido de acesso de hosts (formulário e lista de pendentes para o admin). A liberação em
  si continua manual no painel do Spotify, que não tem API para isso
