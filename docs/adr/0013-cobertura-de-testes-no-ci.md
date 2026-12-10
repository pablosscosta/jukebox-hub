# 0013 — Cobertura de testes medida no CI, com piso de 70%

- **Status:** aceito
- **Data:** 2026-12-10

## Contexto
O projeto tem ~305 exemplos RSpec e ~75 testes Vitest, mas nenhum dos lados media cobertura: uma
mudança podia apagar ou pular testes sem o CI perceber. O padrão do portfólio pede cobertura medida no
CI com piso de 70%, como rede de segurança e não como meta; teste escrito só para subir o número não
vale. Na primeira medição, o backend tinha 98,1% das linhas e 89,1% dos branches cobertos, e o
frontend 96,8% e 88,0%.

## Decisão
- **Backend:** SimpleCov (só no grupo `:test`), iniciado no topo do `spec/spec_helper.rb` com o perfil
  `rails` (ignora `spec/`, `config/` e `db/`) e `minimum_coverage line: 70, branch: 70`. Só liga com
  `COVERAGE=1`, que o `bin/ci` e o workflow do GitHub Actions definem.
- **Frontend:** `@vitest/coverage-v8`, configurado em `vite.config.ts` com `thresholds` de 70 em
  linhas, statements, funções e branches. Ignora `src/test/`, os próprios testes, `main.tsx` e
  `vite-env.d.ts`. Só mede com `--coverage`, que o CI passa.
- O piso vale para o total de cada lado, não para cada arquivo.

## Alternativas
- **Piso igual à cobertura atual (~95%):** qualquer arquivo novo um pouco menos testado quebraria o CI
  e empurraria para testes só para bater o número.
- **Piso por arquivo:** pelo mesmo motivo. Arquivos pequenos com um branch defensivo ficariam abaixo
  sem que isso signifique risco real.
- **Cobertura sempre ligada no backend:** rodar um único arquivo de spec falharia por "cobertura de
  20%". Com o opt-in, o dia a dia continua igual e o piso vale onde importa.
- **Serviço externo (Codecov, Coveralls):** mais um cadastro e um token para manter; o resumo no log do
  CI basta para um projeto deste tamanho.

## Consequências
- O CI falha se a cobertura total de qualquer um dos lados ficar abaixo de 70%.
- `bundle exec rspec` e `npm test` sem as opções continuam sem medir nada, e mais rápidos.
- O relatório HTML fica em `coverage/` (ignorado pelo git) para ver as linhas não cobertas.
- A folga é grande de propósito: o número sobe ou desce com os testes que fazem sentido, e o piso só
  pega uma queda grande, como uma pasta inteira sem testes.
