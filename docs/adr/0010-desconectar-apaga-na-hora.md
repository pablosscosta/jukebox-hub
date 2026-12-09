# 0010 — Desconectar a conta apaga os dados na hora

- **Status:** aceito
- **Data:** 2026-12-09

## Contexto
A Developer Policy do Spotify, que vale a partir de 07/01/2027, exige um jeito fácil de desconectar a
conta do Spotify e pede que os dados do usuário sejam apagados em até 5 dias depois disso. O Spotify
não oferece API para o app revogar o próprio acesso: só o usuário consegue, em
spotify.com/account/apps. Até aqui, o "Sair" só apagava o token da Jukebox Hub e mantinha os tokens
do Spotify e as parties no banco.

## Decisão
- **`DELETE /me`** (`Hosts::Disconnect`) encerra a party ativa, o que avisa os convidados pelo SSE e
  tenta pausar o Spotify, e depois apaga o host. As chaves estrangeiras com `on_delete: cascade` levam
  junto os tokens, as parties, os convidados e as filas.
- **`invalid_grant` também apaga:** quando o Spotify recusa o refresh token (acesso revogado pelo
  usuário ou token com mais de 6 meses), os dados do host não servem mais e são apagados do mesmo jeito.
- Depois de desconectar, a tela mostra o link para o usuário tirar o acesso também no Spotify.

## Alternativas
- **Marcar o host e apagar com um job em até 5 dias:** cumpriria o prazo, mas com mais peças (job,
  estado intermediário, host "meio apagado") e sem ganho para o usuário.
- **No `invalid_grant`, só deslogar (como antes):** guardaria tokens e parties que não podem mais ser
  usados, o contrário do que o Spotify pede.

## Consequências
- O apagamento é imediato, bem dentro do prazo de 5 dias, e coberto por testes de service e de request
  (o aviso aos convidados é testado com o `PartyEvents` simulado, sem um stream SSE real).
- Desconectar não depende do Spotify: ele só é chamado para pausar uma party ativa, e uma falha ali não
  impede o apagamento. Desconectar duas vezes (duas abas) também termina em sucesso.
- Um convidado que recarrega a página depois vê "party não encontrada", e não "encerrada": guardar a
  party só para isso manteria dados de quem pediu para apagar. Quem está com a tela aberta recebe o
  aviso de encerramento antes.
- Depois de 6 meses o host precisa entrar de novo e começa do zero, o que combina com parties
  efêmeras ([ADR 0002](0002-postgresql-party-efemera.md)).
- Qualquer tabela nova ligada ao host precisa de chave estrangeira com cascade, senão sobra dado.
- Um host que só some, sem desconectar, não dispara o `invalid_grant`: para ele, o
  `DeleteInactiveHostsJob` apaga os dados depois de 6 meses sem uso (o que a política de privacidade
  promete).
