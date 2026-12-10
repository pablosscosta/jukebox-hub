# 0015 — Apagar a coluna do plano do Spotify (`hosts.product`), em dois deploys

- **Status:** aceito
- **Data:** 2026-12-10

## Contexto
A coluna `hosts.product` guardava o plano do Spotify ("premium", "free"), lido do perfil a cada
login, para recusar parties de quem não tinha Premium. Em fevereiro de 2026 o Spotify tirou esse campo
do perfil. Desde o PR #24 a API não lê mais o plano: um `403` ao tocar vira `playback_forbidden`. A
coluna ficou no banco sem uso.

No Render, o container novo roda `db:prepare` ao subir, enquanto o antigo ainda atende requisições.
O Rails 8.1 grava todas as colunas em cada INSERT (`partial_inserts = false`), e o processo antigo
ainda acha que `product` existe. Se a coluna sumir nesse intervalo, o INSERT de um host novo falha
com `PG::UndefinedColumn`. Reproduzido localmente: com a coluna apagada depois de o model carregar o schema, `Host.create!` falha.

## Decisão
**Apagar a coluna em dois deploys:**
1. `self.ignored_columns += ["product"]` no `Host`. Daí em diante o processo no ar não lê nem grava a
   coluna. Um teste confere que o INSERT de `hosts` não cita `product`.
2. Depois desse deploy, uma migração reversível
   (`remove_column :hosts, :product, :string`) apaga a coluna, e o `ignored_columns` sai do model.

## Alternativas
- **Manter a coluna:** não quebra nada, mas deixa no schema um campo que o Spotify não fornece mais, e
  a documentação precisaria explicar por que ele existe.
- **Apagar em um deploy só:** é mais simples, mas o primeiro login de um host novo pode dar 500 durante
  os segundos em que os dois containers rodam juntos.

## Consequências
- O plano dos hosts que já estão no banco se perde. Ele já estava parado: desde fevereiro de 2026
  ninguém atualiza esse valor. O `db:rollback` recria a coluna, mas vazia.
- O segundo PR só pode ir para a `main` depois que o primeiro estiver no ar.
- Para apagar outras colunas daqui para frente, seguir o mesmo caminho: ignorar a coluna primeiro e
  apagá-la no deploy seguinte.
