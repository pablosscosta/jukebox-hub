# Decisões de arquitetura (ADRs)

Cada arquivo registra uma decisão: o contexto, o que foi decidido, as alternativas e as consequências.

| ADR | Decisão |
|---|---|
| [0001](0001-monorepo.md) | Monorepo com backend e frontend independentes |
| [0002](0002-postgresql-party-efemera.md) | PostgreSQL, com party efêmera como regra de negócio |
| [0003](0003-nomes-party-participant.md) | Nomes `Party` e `Participant` |
| [0004](0004-sse-com-postgres-listen-notify.md) | Tempo real com SSE e Postgres `LISTEN/NOTIFY` |
| [0005](0005-rspec-factorybot.md) | Testes com RSpec e FactoryBot |
| [0006](0006-autenticacao-do-host.md) | Login do host: OAuth no backend e token Bearer no frontend |
| [0007](0007-fila-justa.md) | Fila justa: limite de músicas esperando e ordem calculada |
| [0008](0008-avanco-da-fila.md) | Avanço da fila: job agendado que confere o Spotify |
| [0009](0009-hospedagem-render.md) | Hospedagem: Render gratuito, com a API em Docker |
| [0010](0010-desconectar-apaga-na-hora.md) | Desconectar a conta apaga os dados na hora |
| [0011](0011-aceite-dos-termos-no-frontend.md) | Aceite dos termos só no frontend |
| [0012](0012-limites-de-uso.md) | Limites de uso: streams, requisições e convidados |
| [0013](0013-cobertura-de-testes-no-ci.md) | Cobertura de testes medida no CI, com piso de 70% |
| [0014](0014-pool-de-conexoes.md) | Pool de conexões com o banco: `DB_POOL=30` no Render |
| [0015](0015-remover-plano-do-host.md) | Apagar a coluna do plano do Spotify (`hosts.product`) em dois deploys |
| [0016](0016-identidade-visual.md) | Identidade visual própria, neutra em relação aos serviços de streaming |
