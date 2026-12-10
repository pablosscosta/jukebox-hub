# 0014 — Tamanho do pool de conexões com o banco (DB_POOL)

- **Status:** aceito
- **Data:** 2026-12-10

## Contexto
A API roda num único processo no Render ([ADR 0009](0009-hospedagem-render.md)), e tudo divide o
mesmo pool do Active Record: as 16 threads do Puma, o Solid Queue em modo `async` (threads dentro do
Puma) e as threads que o stream SSE abre para olhar o Spotify a cada 20 s
(`EventsController#check_spotify_if_due`). O `render.yaml` tinha `DB_POOL=10`. Quando o pool acaba,
quem pede uma conexão espera 5 s e depois recebe erro 500.

O Postgres gratuito do Render aceita no máximo **100 conexões** (planos com menos de 8 GB de RAM,
[docs do Render](https://render.com/docs/databases#connection-limits)).

## Decisão
**`DB_POOL=30`.** A conta, no pior caso de um processo:

| Quem | Conexões |
|---|---|
| Threads do Puma servindo requisições **+** threads de checagem do SSE | até 16 |
| Solid Queue `async`: 3 threads de job, polling e heartbeat do worker, dispatcher, scheduler e supervisor | até ~12 |
| **Total** | **~28 → 30** |

- **Stream aberto não ocupa conexão.** Medido localmente: com 3 streams abertos, o pool tinha 0
  conexões ocupadas. Toda a consulta do stream acontece antes de ele começar
  ([ADR 0004](0004-sse-com-postgres-listen-notify.md)).
- **Por isso Puma e checagens do SSE somam 16, não 26.** Cada stream ocupa uma thread do Puma e abre
  no máximo uma checagem por vez. Com 10 streams, sobram 6 threads para requisições e há até 10
  checagens: 16 no total. Uma checagem pode terminar logo depois de o stream fechar e a thread do
  Puma voltar a atender. Isso é raro, porque `claim_playback_check!` deixa passar no máximo uma
  checagem a cada 20 s por party, e cabe na margem.
- A conexão do `LISTEN` (`PartyEvents::Listener`) é aberta fora do pool: mais 1.
- **No banco:** 31 conexões por processo. Num deploy o processo novo sobe antes de o antigo sair, e os
  dois juntos usam 62 de 100. Sobra espaço para um `psql` de manutenção.

## Alternativas
- **Manter 10:** com a party cheia (busca, fila e jobs ao mesmo tempo), as requisições podiam esperar
  5 s por uma conexão e dar 500.
- **Igualar ao Puma (16):** não conta o Solid Queue, que roda no mesmo processo.
- **Usar o máximo (~95):** gasta a margem para deploy e manutenção sem ganho, porque o processo nunca
  usa mais que ~28.

## Consequências
- Se `PUMA_MAX_THREADS` ou as `threads` do worker em `config/queue.yml` mudarem, refazer a conta
  acima e ajustar `DB_POOL`. O mesmo vale ao trocar o Solid Queue para o modo `fork`: aí cada
  processo (`JOB_CONCURRENCY`) tem o seu próprio pool. No modo `async` essa variável é ignorada.
- Com mais de um processo, cada um abre até 31 conexões: 3 processos já passam de 90 e esbarram no
  limite de 100. Antes disso é preciso diminuir o pool ou usar um pooler (o plano gratuito não tem).
- O número 28 é o pior caso. No uso real a conexão volta ao pool depois de cada consulta, e o pool
  fica bem abaixo disso.
