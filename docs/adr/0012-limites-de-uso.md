# 0012 — Limites de uso: streams, requisições e convidados

- **Status:** aceito
- **Data:** 2026-12-09

## Contexto
A API roda num único processo do Render gratuito, com 16 threads do Puma
([ADR 0009](0009-hospedagem-render.md)). Cada tela aberta numa party mantém um stream SSE que prende
uma thread por até 5 minutos ([ADR 0004](0004-sse-com-postgres-listen-notify.md)): com uns 15 celulares
abertos, a busca, a fila, o login e o `/up` (que o Render usa para saber se o serviço está vivo)
ficariam sem thread. Não havia limite de requisições: um script podia criar convidados sem parar ou
gastar em buscas a cota do Spotify, que é da conta de desenvolvedor e vale para todas as parties.
Numa festa, todos os convidados estão no mesmo Wi-Fi e chegam com o mesmo IP.

## Decisão
- **Teto de 10 streams SSE** no processo. Acima disso, `503 stream_capacity` com `Retry-After: 60`.
  A tela recusada recarrega a fila a cada 15 s e tenta o stream de novo depois de 1 minuto. O teto
  deixa 6 threads para o resto da API. A vaga é reservada no controller (contar e registrar sob o
  mesmo lock, `Listener#try_subscribe`), então nem uma rajada passa do teto. Ela é devolvida no
  `close` da resposta, que o Puma sempre chama. Party encerrada responde na hora, sem ocupar vaga.
- **Limites por minuto com o `rate_limit` do Rails 8**, sem dependência nova, respondendo
  `429 rate_limited` com `Retry-After`:
  - por participante (token): busca 20, adicionar música 10;
  - onde não há token, sem usar o IP: entrar na party 30 **por party**; trocar o código de login,
    um teto de 60 para todos (o código tem 256 bits e vale 1 minuto, então adivinhar não é o risco).
- **Por que não por IP:** numa festa todos estão no mesmo Wi-Fi, e a documentação do Render não diz
  como ele repassa o IP do cliente. Se o `request.remote_ip` devolvesse o IP do proxy, um limite por
  IP viraria global.
- Pedidos com token inválido são recusados (401) antes do limite e não entram na conta.
- Os contadores ficam num `MemoryStore` próprio (`RateLimited::STORE`): com um processo só, não há
  o que compartilhar, e o `Rails.cache` continua livre.
- **No máximo 50 participantes por party**, conferido no `Participants::Join` sob o lock da party.

## Alternativas
- **Limitar tudo por IP:** mais simples, mas bloquearia uma festa inteira no mesmo Wi-Fi, e depende
  de o Render entregar o IP real (não documentado).
- **Mais threads no Puma (24):** mais gente ao vivo, mas com mais memória nos 512 MB do plano
  gratuito, sem medição para garantir.
- **Tirar o SSE do pool do Puma** (servidor assíncrono ou serviço separado): resolve na raiz, mas é
  uma mudança grande de arquitetura para um portfólio com 5 hosts.
- **`rack-attack`:** mais recursos, mas uma dependência nova para o que o Rails 8 já faz.
- **Constraint no banco para os 50 participantes:** um `CHECK` não conta linhas; seria preciso um
  trigger, mais difícil de manter que o lock que o projeto já usa.

## Consequências
- Uma festa grande continua funcionando: quem passa do teto vê a fila com até 15 s de atraso.
- Os contadores zeram quando o processo reinicia (deploy ou o Render acordando a API). É aceitável:
  o objetivo é cortar loops, não contar com precisão.
- Se um dia a API tiver mais de um processo, os contadores precisam ir para um store compartilhado
  (por exemplo, Solid Cache) e o teto de streams passa a valer por processo.
- Os números ficam em constantes (`EventsController::MAX_STREAMS`, `Participants::Join::MAX_PARTICIPANTS`
  e os `limit_rate` de cada controller), fáceis de ajustar.
