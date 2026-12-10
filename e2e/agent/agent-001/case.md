# agent-001: instruções de skills e configuração do agente

- Implementação: IMPLEMENTED
- Execução: PASSED
- Spec: [agent-001.spec.ts](agent-001.spec.ts), títulos com prefixo agent-001.
- Unitários: `src/features/Agent/views/__tests__/AgentHomeView.spec.ts`.

## Escopo e pré-condições

Aplicação real com roteamento, traduções, temas e componentes reais. Sem chamadas
a serviços externos ou provedores de IA; o fluxo é documentação e download de arquivos
locais. Clipboard simulado: confere o conteúdo enviado à API, sem modificar ou
validar o clipboard real do desktop. A primeira cópia falha para testar recuperação.
Browser/context/storage novos por teste e encerrados pelo Playwright.
Viewports: 1440 e 375px. Em CI, build prévio e preview em localhost:4173.

## Ações e resultados

1. Abra a Home e acesse Agente pelo menu: rota, título e aria-current corretos.
2. Confira instruções do projeto; a página não deve conter referências ao harness,
   Mastra ou caminhos core/agents, inclusive nas skills expandidas.
3. Abra as oito skills pelo teclado; confira o texto integral e o download de
   cada SKILL.md contra o arquivo versionado. Copie cada skill e confira texto
   integral, erro, recuperação e isolamento entre instâncias. Mais de um painel fica aberto.
4. Verifique os temas claro/escuro, screenshots e ausência de overflow horizontal.
5. Troque entre inglês, espanhol e português. Verifique rótulos e confirmação de cópia e audite todos
   os seletores renderizados quanto ao prefixo e unicidade.
6. Recarregue a rota, confira estado inicial dos painéis e saia para Sobre.

## Histórico de execução

### 2026-12-09, America/Sao_Paulo — execução completa inicial

- Comando: `CI=1 vp run test:e2e --project=chromium --project=webkit`.
- Resultado geral: 34 passaram e quatro falharam no teste de teclado do menu,
  que ainda esperava Agente em outra posição. As quatro variantes de agent-001
  passaram, com oito downloads verificados em cada variante.
- Correção: alinhar o teste de teclado à ordem atual do menu; verificar a
  entrada Agente a partir de Pacotes no caso próprio.

### 2026-12-09 07:06 -03:00 — repetição dos fluxos afetados

- Comando: `CI=1 vp run test:e2e e2e/agent e2e/menubar.spec.ts --project=chromium --project=webkit`.
- Ambiente: preview do build em localhost:4173; sem backend do harness.
- Resultado: oito testes passaram, sem skips, incluindo as quatro variantes
  de agent-001 (Chromium/WebKit, desktop/mobile) e os quatro casos do menu.
- Assertions: etapas 1–6 concluídas, arquivos baixados iguais aos versionados,
  teclado, temas e idiomas verificados, IDs únicos com prefixo correto.
- Evidências: `test-results/agent-agent-001-*` contém screenshots
  `agent-instructions-<largura>.png`, `agent-light-<largura>.png` e
  `agent-dark-<largura>.png`. Relatório gerado em `playwright-report/index.html`.
- Inspeção visual: screenshots em desktop claro, mobile escuro e instruções
  expandidas no mobile revisados. Não valida runtime Mastra ou inferência.
- Próxima ação: nenhuma pendência neste caso; repetir ao alterar o fluxo.

### 2026-12-09 08:16 -03:00 — cópia de instruções

- Comando: `CI=1 vp run test:e2e e2e/agent --project=chromium --project=webkit`.
- Resultado: quatro testes passaram, sem skips (desktop/mobile em Chromium e WebKit).
- Clipboard simulado: primeira tentativa rejeitada, recuperação confirmada e texto integral das oito skills enviado corretamente. Não altera nem valida o clipboard real do desktop.
- Verificados: botão acionado por teclado, nome acessível e mensagens nos três idiomas, isolamento do erro entre instâncias, downloads preservados e IDs renderizados únicos.
- Screenshot `agent-instructions-375.png` revisado com o botão e confirmação visíveis; evidências em `test-results/agent-agent-001-*`.
- `vp check`, `vp run build` e `vp test --run --coverage` passaram: 133 testes, 100% em todos os limites de cobertura.
- Nenhuma pendência para este caso.

### 2026-12-09 08:20 -03:00 — instruções em inglês

- Comando: `CI=1 vp run test:e2e e2e/agent --project=chromium --project=webkit`.
- Resultado: quatro testes passaram, sem skips, em Chromium/WebKit e desktop/mobile.
- O texto exibido, copiado (clipboard simulado) e baixado das oito skills corresponde aos SKILL.md traduzidos para inglês. A interface e as confirmações continuam traduzidas nos três idiomas.
- Os oito arquivos passaram no validador de skills; `vp check`, `vp run build` e os 133 testes unitários também passaram.
- Nenhuma alteração de seletores ou etapas do caso; nenhuma pendência.

### 2026-12-09 08:35 -03:00 — página focada no Vue Orbit

- Removida a seção de configuração do runtime, os caminhos de origem e os selos de registro. Instruções e textos atuais não mencionam o harness.
- Comando: `CI=1 vp run test:e2e e2e/agent --project=chromium --project=webkit`.
- Resultado: quatro testes passaram, sem skips, em Chromium/WebKit e desktop/mobile.
- Verificada a ausência dessas referências com todas as skills expandidas; cópia (clipboard simulado), downloads, teclado, idiomas e unicidade de seletores preservados.
- `vp check`, `vp run build` e `vp test --run --coverage` passaram: 133 testes e 100% de cobertura. Os oito SKILL.md continuam válidos.
- Nenhuma pendência neste caso.
