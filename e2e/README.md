# Testes de navegador com Playwright

A configuração real fica em [`playwright.config.ts`](../playwright.config.ts). Há três projetos: Chromium, Firefox e WebKit. Cada teste tem um contexto de navegador isolado. A API é interceptada com `page.route`; esses testes não validam um backend real.

## Preparar e executar

Instale os navegadores após instalar/atualizar Playwright:

```sh
vp node node_modules/@playwright/test/cli.js install chromium firefox webkit
vp run test:e2e
```

Por padrão, a configuração inicia `vp dev` na porta 5173 com `VITE_MOCKS=false`. Ela não reutiliza um servidor existente: deixe essa porta livre. O `.env` precisa ter `VITE_API_URL`, como descrito no README.

Para testar o build de produção, compile primeiro e use o modo CI, que inicia `vp preview` na porta 4173, usa um worker e permite duas novas tentativas:

```sh
vp run build
CI=1 vp run test:e2e --reporter=line
```

Para limitar navegadores ou abrir a interface:

```sh
vp run test:e2e --project=chromium --project=webkit
vp run test:e2e --project=chromium --headed
vp run test:e2e --ui
```

Em CI Linux, use o instalador do Playwright com `install --with-deps` e os navegadores desejados para provisionar as dependências do sistema.

## Onde encontrar exemplos

| Arquivo               | Comportamento verificado                                                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `vue.spec.ts`         | Entrada pela página inicial, dashboard e hero responsiva nos temas claro e escuro.                                                  |
| `tags.spec.ts`        | Navegação, traduções, temas, menus, filtros, paginação, diálogo, exportação e estados pendente/erro/vazio; auditoria de IDs no DOM. |
| `maintenance.spec.ts` | Acesso ao guia pela página inicial, exemplos, comandos expansíveis por teclado e persistência do idioma.                            |
| `menubar.spec.ts`     | Navegação desktop/mobile, catálogo completo de pacotes, expansão por teclado, temas, idiomas, histórico e unicidade dos seletores.  |

`terminal.spec.ts` verifica instalação Bun/Vite+, comandos multilinha, cópia por
teclado, confirmação, isolamento e recuperação de permissão negada em desktop e
mobile. O clipboard é simulado com `addInitScript`: o teste confirma o texto
entregue à API e os estados da interface, sem alterar o clipboard real do desktop.

Os dados de exemplo vêm de `src/mocks/demo/data.ts`. Sobrescreva respostas no teste para simular vazio ou falha; controle uma resposta com Promise para verificar carregamento sem pausas arbitrárias. `page.route` deve estar configurado antes da navegação que inicia a consulta.

Use `page.getByTestId()` nos fluxos e registre os IDs em [TAGS.md](../TAGS.md). Confira cada ID completo uma única vez no DOM, inclusive com menus e diálogos abertos. Verifique também nome acessível, papel, foco, teclado e tradução. Não use `.first()` ou `.nth()` para esconder IDs duplicados.

Os testes unitários ficam em `src/**/__tests__/` e também em `src/test-utils/`; execute `vp test` e `vp test --coverage`. Não há limite de cobertura configurado atualmente em `vitest.config.ts`; não confunda uma execução aprovada com 100% de cobertura.

## Relatórios

O reporter padrão gera `playwright-report/`; falhas e traces ficam em `test-results/`. Com `trace: 'retain-on-failure'`, cada tentativa é gravada e o trace é preservado quando ela falha, inclusive na primeira tentativa local sem retries. Traces de tentativas aprovadas são descartados. São arquivos ignorados pelo Git. Para abrir o relatório:

```sh
vp node node_modules/@playwright/test/cli.js show-report
```

Erros comuns: porta ocupada, build ausente no modo CI, navegadores ainda não instalados ou `.env` incompleto. A execução com API interceptada é determinística e não comprova persistência, permissões nem funcionamento do backend em produção.

`skeleton.spec.ts` mantém a API da Demo pendente por Promise para auditar os
skeletons, controles desabilitados, IDs únicos e ausência de overflow em desktop
e mobile. A resposta é liberada explicitamente para verificar a substituição
pelos dados. O atraso de 1,2 s do MSW é apenas para demonstração local, não uma
espera obrigatória dos testes nem uma latência adicionada à API de produção.

`motion.spec.ts` verifica navegação por teclado, indicador ativo único, conteúdo
visível ao terminar a entrada e hover normal versus movimento reduzido. O modo
reduzido também percorre as páginas no viewport móvel. As animações não seguram
navegação, dados ou foco até uma transição de saída terminar.

Quando o teste compara coordenadas, espere o estado final do elemento animado
com `toHaveCSS('transform', 'none')` e `toHaveCSS('opacity', '1')`, como em
`maintenance.spec.ts`. Medir dois elementos em frames diferentes durante uma
entrada pode produzir uma diferença de subpixel. Não use pausas fixas para
contornar essa condição; para fluxos comuns, aguarde o estado ou conteúdo esperado.

`reveal.spec.ts` verifica cada região da Demo antes e após a rolagem, skeletons,
conteúdo inert, altura preservada e entradas mantidas ao voltar. O atraso exato
de 300 ms é validado com timers controlados em DemoReveal.spec.ts; no navegador,
o teste aguarda aria-busy e opacidade final, sem pausas fixas. Role até o limite
`vue-orbit-demo-reveal-{region}` antes de interagir com controles de um bloco.

## Hero da Home — 2026-12-09, America/Sao_Paulo

- Implementação: IMPLEMENTED. Execução: PASSED. Spec: `vue.spec.ts`;
  referência unitária: `src/shared/views/__tests__/HomeView.spec.ts`.
- Pré-condições: build local e navegadores Chromium/WebKit instalados.
  Casos isolados em 390 × 844 e 1440 × 1000, com `theme.mode` definido
  antes da navegação; o Playwright limpa os contextos ao terminar.
- Conferir título centralizado, descrição com termos e ícones, nomes acessíveis
  dos três links, ausência de overflow e unicidade/prefixo de todos os IDs.
  Acionar o guia pelo teclado deve abrir Manutenção. O caso existente
  valida entrada na Demo com API interceptada; `tags.spec.ts` verifica
  tradução e navegação pelo anúncio Sobre. Não comprova backend real.
- Comando: `CI=1 vp run test:e2e --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`.
- Evidências visuais: `/private/tmp/vue-orbit-hero-{390|1440}-{light|dark}-{chromium|webkit}.png`.
- Primeira tentativa impedida pelo sandbox ao abrir localhost:4173 (EPERM),
  antes de executar testes; repetição com permissão para servidor local.

- Resultado: 78 testes passaram em Chromium/WebKit (2,4 min), sem retries
  nem skips. Capturas de desktop e celular em claro/escuro revisadas.
  `vp check`, `vp run build` e `vp test --run --coverage` passaram;
  157 testes unitários, 100% em statements, branches, functions e lines.

## Chamada do rodapé na cor primária — 2026-12-09, America/Sao_Paulo

- Implementação: IMPLEMENTED. Execução: PASSED. Spec: `footer.spec.ts`.
- Ajuste solicitado: remover moldura e usar a cor primária do tema.
- Escopo: chamada exclusiva da Home em 390 e 1440 px, nos temas claro e
  escuro. Pré-condições: build local e Chromium/WebKit instalados.
- Dados locais, sem API para a chamada. Acessar Home, rolar até a chamada,
  verificar região e nome acessível, nome do botão, tema aplicado, ausência
  de overflow e unicidade dos IDs de todo o documento. Acionar o botão por
  teclado abre o repositório GitHub, interceptado com HTML local para validar
  o destino sem depender da rede. Alterar a variável primária deve atualizar o fundo. Contextos isolados e limpos
  pelo Playwright; não valida backend real.
- Regressões: `menubar.spec.ts` e `tags.spec.ts` cobrem links do rodapé,
  idiomas, navegação e seletores nas outras rotas. Referência unitária:
  `src/shared/components/__tests__/AppFooter.spec.ts`.
- Comando: `CI=1 vp run test:e2e e2e/footer.spec.ts e2e/menubar.spec.ts e2e/tags.spec.ts --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`.
- Capturas: `/private/tmp/vue-orbit-callout-{390|1440}-{light|dark}-{chromium|webkit}.png`.

- Versão verde inicial: 22 testes passaram em Chromium/WebKit (53,6 s), sem retries ou skips.

- Primeira validação da cor primária: 6 passaram, 2 falharam em WebKit ao
  comparar a cor com outro botão durante uma transição de hover. A validação
  passa a alterar a variável primária e observar o fundo da própria chamada.
- Destino atualizado para GitHub, com ícone e seletor `vue-orbit-footer-github`.

- Validação final na cor primária, sem moldura e com botão GitHub: 22 testes
  passaram em Chromium/WebKit (50,6 s), sem retries ou skips. Capturas em
  desktop/mobile e claro/escuro revisadas. `vp check`, `vp run build` e
  `vp test --run --coverage` passaram: 157 testes e 100% nos quatro indicadores.

## GitHub em nova aba — 2026-12-09, America/Sao_Paulo

- Implementação: IMPLEMENTED. Execução: PASSED. `footer.spec.ts` verifica
  o botão da chamada e o novo link GitHub na coluna Explore em 390/1440 px,
  temas claro/escuro, Chromium e WebKit.
- Ambos devem usar `target="_blank"` e `rel="noopener noreferrer"`.
  Acionar por Enter deve abrir uma nova aba com a URL do repositório,
  preservando a Home. O teste fecha cada aba criada em `finally`.
  O link da coluna Explore também deve permanecer na página Sobre.
- A rota do GitHub é interceptada no contexto com HTML local: verifica
  o destino e a abertura da aba, sem validar o site externo ou o backend.
- Unitários: `src/shared/components/__tests__/AppFooter.spec.ts` verifica
  destinos, atributos e os dez links nos três idiomas, além da presença
  do link GitHub quando a chamada está oculta.

- Ícones decorativos adicionados aos dez links do rodapé, com nomes acessíveis
  preservados; auditoria do DOM verifica ícones e seletores únicos.
- Primeira cobertura com build simultâneo: três testes de Cinema/Games/Manutenção
  excederam 5 s; repetição sem build e com `--maxWorkers=2` passou (157 testes, 100%).

- Nova aba e ícones: 22 testes passaram em Chromium/WebKit (57,1 s), sem
  retries ou skips. Capturas do rodapé revisadas em desktop/mobile e claro/escuro.
- Ícone Início do rodapé alinhado ao menu superior: `Compass01Icon`.

## Remoção do autor no rodapé — 2026-12-09, America/Sao_Paulo

- Implementação: IMPLEMENTED. Execução: PASSED. Removidos o crédito de
  autoria, suas traduções em `footer.author` e o seletor correspondente.
- `AppFooter.spec.ts` e `menubar.spec.ts` verificam ausência do nome
  no rodapé nos três idiomas, mantendo os destinos e a identificação da marca.
- Regressão: `footer.spec.ts` mantém a validação dos links GitHub em nova
  aba, em desktop/mobile e claro/escuro. A navegação externa usa HTML
  interceptado; não valida o GitHub real. Contextos e abas são encerrados.

- Validação: `vp check`, `vp run build` e
  `vp test --run --coverage --maxWorkers=2` passaram (157 testes, 100% nos
  quatro indicadores). `CI=1 vp run test:e2e e2e/footer.spec.ts e2e/menubar.spec.ts --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`: 14 passaram em 38,3 s, sem retries ou skips.
  Captura do rodapé sem crédito de autoria revisada.

## Cor do foco por teclado — 2026-12-09, America/Sao_Paulo

- Implementação: IMPLEMENTED. Execução: PASSED. `menubar.spec.ts` verifica
  foco por Tab/Option+Tab, contorno sólido de 2 px e uso da variável primária
  pelos links do cabeçalho, navegação e rodapé. Sem novos seletores.
- Casos em 390/1440 px, claro/escuro, Chromium/WebKit, com contextos
  isolados. Após capturar o foco padrão, alterar `--primary` deve atualizar
  a cor do contorno. Os testes de navegação existentes preservam Enter,
  mudança de idioma/tema, rotas e unicidade dos IDs. API da Demo interceptada.
- Capturas: `/private/tmp/vue-orbit-focus-{390|1440}-{light|dark}-{chromium|webkit}.png`.

- Resultado: `vp check`, `vp run build` e `vp test --run --maxWorkers=2`
  passaram (157 testes). `CI=1 vp run test:e2e e2e/menubar.spec.ts --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`: 14 passaram em 31,3 s, sem retries ou skips.
  Capturas do foco claro/escuro em desktop/mobile revisadas.

## Atalho de conteúdo fora da tabulação — 2026-12-09, America/Sao_Paulo

- Implementação: IMPLEMENTED. Execução: PASSED. O link de conteúdo usa
  `tabindex="-1"`; o primeiro Tab passa para a marca do cabeçalho.
- `menubar.spec.ts` verifica a sequência na Home e Demo, o atalho sem
  foco e visualmente recolhido (1 px), e preserva o contrato de ativação
  programática sem alterar a rota hash. API da Demo interceptada.
- `bootstrap.spec.ts` verifica tabindex e transferência programática de foco.
  Nenhum seletor novo; registro do atalho atualizado em TAGS.md.

- Primeira execução: 12 passaram e 2 falharam na expectativa de primeiro
  Tab na Demo. A navegação por hash reutilizava o mesmo documento e o foco
  no conteúdo deixado pela etapa anterior. Home e Demo passam a ser casos
  independentes, cada um com contexto novo para validar o primeiro Tab.

- Repetição dos casos independentes: `CI=1 vp run test:e2e e2e/menubar.spec.ts --grep 'tabulação começa' --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`: 4 passaram em 9,3 s, sem retries ou skips. Os outros 12 cenários passaram na execução anterior.
- `vp check`, `vp run build` e `vp test --run --coverage --maxWorkers=2`
  passaram: 157 testes e 100% em statements, branches, functions e lines.
