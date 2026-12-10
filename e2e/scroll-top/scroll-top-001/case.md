# scroll-top-001 — Botão global de voltar ao topo

- Implementação: IMPLEMENTED.
- Execução: PASSED.
- Data: 2026-12-09, America/Sao_Paulo.
- Pré-condições: dependências instaladas, build local, Chromium e WebKit.
- Escopo: Home real em 390/1440 px e claro/escuro; movimento reduzido no
  celular e animação normal no desktop. Traduções em português, inglês e espanhol.
- Dados: sem API. Alteração temporária de padding simula crescimento do conteúdo;
  não valida backend. Contextos isolados encerrados pelo Playwright.

## Passos e resultados esperados

1. Abrir Home no topo: controle oculto e fora da sequência de Tab.
2. Rolar até 50% e voltar a 25%: anel e progresso acessível acompanham a posição.
3. Chegar ao fim: progresso 100 e stroke-dashoffset zero. Auditar prefixo e
   unicidade de todos os IDs, inclusive listas. Capturar a interface.
4. Voltar à metade e aumentar a altura do conteúdo: progresso diminui sem outra rolagem;
   voltar ao fim completa 100% novamente.
5. Acionar por clique: rolagem retorna a zero e controle desaparece.
6. Redimensionar viewport e repetir com Enter: mesmo resultado, respeitando
   movimento reduzido. Verificar nomes traduzidos após mudança de idioma.
7. Navegar para Sobre: recalcular a posição e esconder o controle no topo.

Unitários: `src/shared/components/__tests__/TheScrollToTop.spec.ts` verificam
limite de exibição, posições negativas, overscroll, arredondamento no fim,
página sem rolagem, resize e mudança de altura, traduções e scrollTo smooth/instant.

## Execução

Comando: `CI=1 vp run test:e2e e2e/scroll-top/scroll-top-001/scroll-top-001.spec.ts --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`.
Capturas: `/private/tmp/vue-orbit-scroll-top-{390|1440}-{light|dark}-{chromium|webkit}.png`.

- Unitários e build: PASSED. 162 testes e cobertura de 100% em todos os
  indicadores, mantendo os limites configurados. `vp check` passou.
- O primeiro ensaio unitário identificou consultas antes da atualização do DOM
  após onMounted; a verificação agora aguarda nextTick. Mock scrollTo tipado.
- Ícone solicitado: `ArrowUpFromDotIcon`, da biblioteca já instalada.

- Primeira suíte completa identificou uma corrida na auditoria de IDs: o controle
  era desmontado durante a enumeração ao voltar ao topo. Ele agora permanece
  no DOM com v-show e fica oculto e fora da tabulação, mantendo IDs estáveis.

- Resultado da primeira suíte: 97 passaram e 7 falharam, todos na enumeração
  de IDs durante a remoção do controle de rolagem. O ajuste para v-show
  está incluído no novo build, junto ao easter egg.

- Novo build: os oito cenários do botão passaram na suíte completa de
  Chromium/WebKit, e as auditorias que falharam com v-if passaram com v-show.
  A suíte teve 111 aprovados e uma falha no novo teste de roda do easter egg,
  descrita no catálogo próprio; nenhum skip ou retry.

- Validação final conjunta: 166 unitários passaram com cobertura 100%.
  O easter egg passou nos 8 cenários finais; o botão segue validado nos
  8 cenários da suíte anterior, sem falhas pendentes de aplicação.
