# Regressões de navegação e contrato do dashboard

- Implementação: IMPLEMENTED.
- Execução: PASSED (suíte completa no preview).
- Specs: [menubar.spec.ts](menubar.spec.ts) e [tags.spec.ts](tags.spec.ts).
- Unitários: `src/shared/__tests__/bootstrap.spec.ts` e
  `src/features/Business/services/__tests__/demo.spec.ts`.

## Escopo e pré-condições

Componentes e roteador reais em Chromium e WebKit. Dados determinísticos de
`src/mocks/demo/data.ts`; `page.route` substitui a API. Não valida backend real
nem o worker MSW. Playwright cria e encerra contextos isolados e limpa as rotas.
Os seletores existentes permanecem registrados em TAGS.md, sem novos IDs.

## Casos e resultados esperados

1. Em Home e Demo, focar o link “Ir para o conteúdo” e pressionar Enter.
   A URL deve permanecer igual, o conteúdo principal deve receber foco e o
   título permanecer no viewport. Link e conteúdo devem existir uma única vez.
2. Responder à consulta do dashboard com dois candidatos de mesmo ID.
   Exibir erro, não renderizar resultados e desabilitar exportação; auditar
   prefixo e unicidade de todos os IDs do documento. Liberar resposta válida
   e tentar novamente; conferir resultados, múltiplos candidatos e IDs únicos.
3. Nos unitários, rejeitar duplicações em departamentos, vagas, candidatos,
   entrevistas, onboarding, tarefas por pessoa e par mês/departamento. Os dados
   válidos preservam meses repetidos entre departamentos e tarefas entre pessoas.

## Histórico de execução

- 2026-12-09, America/Sao_Paulo: unitários com cobertura passaram (140 testes,
  100% em statements, branches, functions e lines); build e tipos passaram.
- Primeira checagem estática apontou tipo ausente em um mock de scrollIntoView;
  mock tipado antes da repetição.
- Primeira execução E2E com configuração temporária herdada do projeto, porta
  5174 e quatro workers para preservar o servidor já ativo em 5173.

- Primeira suíte E2E: 40 passaram e dois falharam no Chromium (Agente desktop
  e menu desktop, ambos sem aplicação montada). O servidor dev registrou
  `SyntaxError: Invalid or unexpected token` e `Unexpected token '}'` na
  inicialização. Os quatro testes novos passaram em Chromium/WebKit.
- Repetição completa no preview do build, sem servidor dev:
  `CI=1 vp run test:e2e --project=chromium --project=webkit --workers=4 --retries=0 --reporter=line --output=/private/tmp/vue-orbit-fixes-preview-results`.

- Resultado do preview: 42 testes passaram em Chromium/WebKit em 49,3 s,
  sem retries e sem skips. Todos os cenários de regressão passaram.
- Checagem estática repetida após tipar o mock: PASSED.
- Evidências: `/private/tmp/vue-orbit-fixes-preview-results`; histórico das duas
  falhas iniciais em `/private/tmp/vue-orbit-review-results`.

- Repetição isolada dos dois cenários que falharam no dev: ambos passaram no
  Chromium em 13,7 s, com um worker, sem mudança de código da aplicação.
  Comando: `vp run test:e2e --config /private/tmp/vue-orbit-review.config.ts --project=chromium --workers=1 --grep='menubar: rotas, teclado e temas em desktop|agent-001: configurações, instruções e downloads em 1440px' --output=/private/tmp/vue-orbit-fixes-dev-retest-results`.
  A causa exata dos erros de sintaxe iniciais não foi determinada.

## Investigação dos erros de sintaxe — 2026-12-09, America/Sao_Paulo

Conclusão até aqui: causa exata NÃO CONFIRMADA. Não há evidência suficiente para
atribuir os dois erros originais à concorrência, ao cache ou às correções da aplicação.

### Evidência original e limite de diagnóstico

Os dois cenários do Chromium falharam antes de a aplicação aparecer; o snapshot
continha apenas o controle do Vue DevTools. O log trouxe `SyntaxError: Invalid or
unexpected token` e `Unexpected token '}'`, sem URL, linha ou stack útil.
Não existe trace original: `playwright.config.ts` configura `trace:
'on-first-retry'` e, fora de CI, `retries: 0`. Portanto, o primeiro erro local
não guarda as respostas HTTP nem o código que o navegador recebeu.

A implementação instalada do Vite confirma que `[Unhandled error]` é um erro
encaminhado do navegador pelo handler de `window.error`, não uma mensagem do
parser de transformação do servidor. Em `node_modules/vite/dist/vite/client/client.mjs`,
`sendError` envia nome, mensagem e stack, mas não `filename`, `lineno` e `colno`
do ErrorEvent. Sem stack, o log do servidor perde a localização.

### Experimentos controlados

| Experimento                                                     | Resultado                                                                         |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 16 carregamentos da Home, quatro contextos Chromium em paralelo | Todos montaram; nenhum pageerror                                                  |
| 20 carregamentos com build e cobertura simultâneos              | Todos montaram; nenhum pageerror                                                  |
| 12 carregamentos com cache inicialmente vazio, isolado em /tmp  | Todos montaram; nenhum pageerror                                                  |
| Build e `vp check`                                              | Passaram                                                                          |
| Primeira cobertura sob carga simultânea                         | 139 passaram; um timeout de 5 s em `src/test-utils/tags.spec.ts`, sem SyntaxError |
| Segunda cobertura sob carga simultânea                          | 140 passaram; cobertura de 100% em todos os indicadores                           |

O depurador capturou em cada contexto uma exceção tratada no `JSON.parse` de
`readScrollPositions`, em Vue Router, ao ler `sessionStorage['vue-router:scroll']`
ainda ausente. O código usa try/catch e continua com `{}`. Esses eventos não
emitiram pageerror e não explicam as falhas originais.

O cache do servidor existente não foi apagado. O diagnóstico usou porta 5174,
contextos novos, mocks desativados e cache separado apenas no experimento frio.
Não houve alteração de código da aplicação nem atualização de dependências.

### Captura para recorrência

A repetição completa usa a mesma configuração temporária da primeira execução,
quatro workers e build/checagem/cobertura simultâneos, agora com trace desde a
primeira tentativa:

`vp run test:e2e --config /private/tmp/vue-orbit-review.config.ts --project=chromium --project=webkit --trace=on --reporter=line --output=/private/tmp/vue-orbit-syntax-traces`

Log: `/private/tmp/vue-orbit-syntax-e2e.log`. Traces:
`/private/tmp/vue-orbit-syntax-traces/**/trace.zip`. Capturas CDP dos três
experimentos: `/private/tmp/vue-orbit-syntax-probe`,
`/private/tmp/vue-orbit-syntax-concurrent` e `/private/tmp/vue-orbit-syntax-cold`.
São artefatos temporários locais. Para novas investigações, usar `--trace=on`
ou considerar `trace: 'retain-on-failure'` na configuração, que preserva a
primeira falha mesmo sem retry. Não foi alterada a configuração permanente.

### Resultado da repetição completa instrumentada

41 passaram e um cenário WebKit (menu desktop) excedeu 30 s; os dois cenários
Chromium que haviam falhado originalmente passaram. Nenhum `SyntaxError`
reapareceu. Foram gerados 42 traces; a auditoria dos eventos `pageError`
não encontrou erros de página. No trace do timeout, a aplicação já estava
montada e o teste estava auditando seletores da tela Manutenção, portanto
esse timeout não reproduz a falha original de inicialização.
Uma repetição isolada desse cenário WebKit está registrada em
`/private/tmp/vue-orbit-syntax-webkit-retest.log`.

A concorrência continua sendo apenas uma hipótese não demonstrada para os
SyntaxErrors originais. A recomendação verificável é preservar traces desde
a primeira falha; sem uma recorrência com URL/linha/resposta HTTP, não é
possível apontar responsavelmente um arquivo ou dependência como causa.

- Repetição isolada do timeout WebKit: PASSED, com trace ativo e um worker.
  A falha de 30 s sob carga não se repetiu; nenhuma alteração de código foi
  necessária. A última cobertura completa passou com 140 testes e 100%;
  `vp check` e build também passaram.

## Configuração permanente de traces — 2026-12-09, America/Sao_Paulo

- Implementação: IMPLEMENTED. `playwright.config.ts` agora usa
  `trace: 'retain-on-failure'`; a documentação de relatórios foi atualizada.
  A configuração anterior descrita na investigação acima é histórica.
- Execução: PASSED. `vp check`, `vp test --run` (140 testes) e `vp run build`
  passaram. O build inclui checagem de tipos.
- E2E: `CI=1 vp run test:e2e --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`.
  Preview em localhost:4173, API simulada, 42 testes passaram em 1,6 min,
  sem retries, skips ou sobrescrita de trace pela CLI. Não valida backend real.
- Log local: `/private/tmp/vue-orbit-retain-traces-e2e.log`. Os traces das
  tentativas aprovadas são descartados pelo modo configurado; falhas futuras
  preservarão o trace desde a primeira tentativa, mesmo sem retry.

## Publicação Cloudflare — 2026-12-09, America/Sao_Paulo

Worker `vue-orbit`, domínio `vue-orbit.enkai.cc`, assets estáticos, compatibility
2026-12-09, logs e traces habilitados. Cloudflare configura DNS e certificado.
Configuração versionável em cloudflare.config.ts; CLI cf 1.0.0 no catálogo.
Build de deploy inclui snapshot JSON fictício /api/demo/dashboard, validado
por Zod; em produção respondeu HTTP 200, JSON e 262 colaboradores. APIs
inexistentes retornaram 404. Nenhum token foi gravado no projeto.

- vp check, build:worker e 168 unitários com cobertura 100% passaram.
- deploy:check passou sem envio ou troca de tráfego.
- Primeira execução do E2E de navegação: 4 passaram e 12 falharam por
  expectativas da ordem antiga dos links. A interface já tinha Sobre após
  Início; apenas as expectativas dos testes foram atualizadas. Reexecução:
  16/16 passaram em 30,6 s, Chromium/WebKit, sem retries/skips.
- Smoke real no domínio, sem mocks: Home, dados de Business, quatro abas e
  catálogo de pacotes passaram no Chromium/WebKit, sem erros de página.
- Atualização com 15 imagens locais e remoção de saídas apenas nas abas:
  50/50 testes passaram; detalhes no catálogo demo-001.
- Publicação final: versão e1b9e5b8103e4e7d99e164a984f1f102.

A tentativa opcional de desativar workers.dev foi rejeitada pela revisão
automática. Consulta somente leitura confirmou que workers.dev e previews já
estavam desativados; nenhuma alteração adicional foi aplicada ou necessária.

## Deploy automático por release — 2026-12-09, America/Sao_Paulo

Implementação local: IMPLEMENTED. Ativação GitHub: BLOCKED por configuração externa pendente.

release-please.yml expõe release_created/tag_name e chama deploy-worker.yml
somente quando publica a release. O workflow reutilizável também aceita
workflow_dispatch, faz checkout explícito de refs/tags/<tag>, confere a versão
de package.json, executa checks/testes/build/dry run e publica o Worker.
Concorrência serializada por domínio; secret disponível somente na checagem
de credencial e no deploy. Nenhuma tag, release ou publicação foi criada para
validar esse fluxo. O site já publicado permanece na versão existente.

- vp install e vp check: PASSED.
- vp test --run --coverage: 168 PASSED e cobertura 100% em todas as métricas.
- vp run build:worker e vp run deploy:check: PASSED; aviso de bundle >500 kB permanece.
- actionlint oficial, download com checksum verificado: PASSED nos dois workflows.
- Nove casos locais exercitam os blocos reais do workflow: tags válidas/inválidas,
  rejeição de tag diferente de package.json e falha explícita para secret vazio.
- E2E de interface não repetido: esta mudança afeta somente workflows e documentação.
- GitHub Actions não executado: consulta ao repositório confirmou somente LICENSE
  na main; projeto/workflows ainda não foram enviados. O conector não oferece
  operação para cadastrar ou verificar o secret CLOUDFLARE_API_TOKEN. README
  descreve a ativação e as permissões. Nenhum segredo foi solicitado no chat,
  gerado ou salvo em arquivo versionado.

## Reexecução direta das cinco falhas — 2026-12-10, America/Sao_Paulo

- Execução: PASSED. Os cinco casos que falharam no relatório anterior passaram
  em 49,3 s, com um worker, zero retries e zero skips, no preview do novo build.
  Firefox: voltar ao topo em 1440 px/light e tags/filtros/paginação/perfil.
  WebKit: Games com movimento reduzido, rodapé em 390 px/light e menubar mobile.
- Comando direto, fora da tarefa cacheada `commit:e2e` do Vite Task:
  `CI=1 node node_modules/@playwright/test/cli.js test --test-list=/private/tmp/vue-orbit-five-tests.txt --workers=1 --retries=0 --reporter=line --trace=on --output=/private/tmp/vue-orbit-five-direct-results`.
  A lista contém os cinco nomes completos e respectivos projetos do relatório
  original. A seleção por nomes evitou depender dos IDs de `--last-failed`,
  que não localizaram os casos nesta execução.
- Evidências: traces em `/private/tmp/vue-orbit-five-direct-results/**/trace.zip`.
  Cópia do relatório e resultados anteriores em
  `/private/tmp/vue-orbit-e2e-original/`; os diretórios originais do projeto
  não foram substituídos pela reexecução.
- A primeira tentativa de iniciar o preview foi bloqueada pelo sandbox
  (`listen EPERM ::1:4173`); a execução autorizada com acesso ao servidor local
  passou. Esse bloqueio ocorreu antes dos testes.
- Nenhuma falha persistiu; não houve alteração na aplicação, nos specs ou na
  configuração de cache. O sucesso direto não isola a causa das falhas antigas:
  a interação entre rastreamento do Vite Task, sandbox e navegadores continua
  sendo uma hipótese, com erro `fspy_preload_unix` documentado no trace original.
- Validação adicional: instalação com cache temporário gravável passou;
  `vp run build`, `vp check` e `vp test --run --coverage` passaram.
  Foram 168 testes unitários, com 100% em statements, branches, functions e lines.
  A API do dashboard foi simulada pelos specs; isso não valida backend real.

## E2E no gcommit sem rastreamento de arquivos — 2026-12-10, America/Sao_Paulo

- Implementação: IMPLEMENTED. Execução: PASSED.
- O alias local `gcommit` executa `bun ~/.local/bin/gcommit.ts`, que termina
  em `git commit`. Na main, o pre-commit chama `vp run check:main-commit`.
- `commit:e2e` agora declara `cache: false`: os navegadores deixam de herdar
  o rastreamento de arquivos da tarefa cacheada. Checagem, unitários e build
  mantêm cache. Não houve alteração dos testes, timeouts, retries ou seletores.
- Motivação: o trace original registra panic em `fspy_preload_unix` com EPERM
  no subprocesso do Firefox; os cinco casos passaram na execução direta.
  A alteração elimina esse mecanismo do caminho do hook sem atribuir todas
  as falhas originais a uma única causa demonstrada.
- Validação: `vp run check:main-commit`, com acesso autorizado ao preview e aos
  navegadores locais. Executa checagem, 168 unitários com cobertura, build e
  os 183 E2E em Chromium, Firefox e WebKit. Não cria commit, não executa o
  gerador de mensagem do gcommit e não altera o stage via `vp staged`.
- Os E2E usam componentes e roteador reais; as respostas da API são simuladas
  pelos specs. Não valida backend real. Contextos são encerrados pelo Playwright.
- Relatório original preservado em `/private/tmp/vue-orbit-e2e-original/`;
  a nova execução grava `playwright-report/` e `test-results/` no projeto.

- Resultado da sequência do hook: PASSED, `5/5 successful`, sem reaproveitar
  resultados nesta execução (`0/4 cache hit`). O log confirmou
  `CI=1 playwright test ⊘ cache disabled`.
- Os 183 E2E passaram em 8,7 min: 61 por navegador, zero flaky, zero falhas,
  zero skips e nenhuma repetição automática necessária. Os 168 unitários
  passaram com 100% em statements, branches, functions e lines; checagem
  estática e build também passaram. Não houve recorrência do panic de fspy.
- A checagem posterior da documentação apontou formatação em regressions.md;
  o arquivo foi formatado antes da checagem final.
