# Revisão visual — rodapé editorial

final result: passed

## Referência e evidências

Referência: `/var/folders/b1/7tcypwk53j5frf6dvtydthmw0000gn/T/codex-clipboard-ebf74310-a41a-49b5-8234-8079073da38b.png` (736 × 552 px).

Implementação: [preview local](http://localhost:5173/), rodapé da página inicial.
O pedido adapta a composição à marca Vue Orbit: chamada preta com halo superior,
cartão de links em três colunas e marca ampliada recortada abaixo do cartão.
A frase “Suas ideias em órbita.” permanece nos dois temas.

Ajuste posterior: a chamada com halo é exclusiva da rota Home, controlada por
`App.vue` pela prop `showCallout`. O cartão de links e a frase continuam globais.
Os seletores da chamada não existem nas rotas Demo, Sobre e Manutenção, e voltam
a aparecer ao navegar para o início.

Evidências em `/Users/dev/.codex/visualizations/2026/12/08/01a255c0-8a07-7851-a069-15d39579c57d/`:

- `editorial-footer-comparison.jpg`: referência, claro e escuro lado a lado.
- `editorial-footer-light.jpg` e `editorial-footer-dark.jpg`: rodapé desktop completo, 1280 × 998 px.
- `editorial-footer-mobile.jpg`: região inferior no viewport móvel de 375 × 812 CSS px.
- `editorial-footer-preview.jpg`: preview compacto do tema claro.

A comparação normaliza cada imagem para 640 px de largura, preservando a
proporção. A referência mostra uma região maior ao redor do rodapé; a captura
da implementação concentra a mesma composição. As três imagens foram revisadas
juntas, além da inspeção direta no navegador desktop e mobile. Sem erros no console.

## Superfícies de fidelidade

| Superfície           | Resultado                                                                                                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fontes e tipografia  | Família existente da aplicação; título central com peso semibold, descrições discretas e hierarquia clara entre marca, grupos e links.                                           |
| Espaçamento e layout | CTA arredondado sobre cartão inset, marca à esquerda e três colunas à direita no desktop. No mobile, marca acima dos grupos e colunas que se reorganizam sem rolagem horizontal. |
| Cores e tokens       | Preto e branco no CTA, superfícies neutras, contornos delicados e sombra suave no cartão. Tema escuro usa grafite com textos de contraste adequado.                              |
| Assets e ícones      | Logo original, Hugeicons e halo raster gerado e otimizado em WebP (9,61 kB). Marca grande é texto decorativo, oculto da árvore de acessibilidade.                                |
| Conteúdo             | Textos adaptados à base Vue; nove links reais de navegação e documentação. CTA leva ao guia da base. Traduções em português, inglês e espanhol; frase existente preservada.      |

Não foram criadas redes sociais ou páginas legais fictícias. Os links de
produto da referência foram substituídos por destinos úteis da base. O mobile
e o tema escuro são adaptações, pois a referência fornecida mostra apenas desktop claro.

## Interações e seletores

- CTA abre o guia; marca retorna ao início; links internos usam RouterLink.
- Navegação por novas rotas começa no topo; Voltar/Avançar restaura a posição salva.
- Seletores do rodapé registrados em TAGS.md; grupos e links usam IDs públicos estáveis.
- Unicidade dos IDs verificada no DOM, incluindo menus de preferência abertos e fechados na suíte existente.
- Temas, persistência e traduções verificados por testes; destinos externos verificados pelos hrefs, sem validar serviços de terceiros.

## Histórico da revisão

Comparação visual aprovada: composição, raio das superfícies, espaçamento,
contraste e marca recortada seguem a direção da imagem. A navegação pelo rodapé
revelou retenção da rolagem ao trocar de rota, corrigida com scrollBehavior.
A restauração aguarda o próximo frame para considerar a altura da tela renderizada.
O wrapper Transition, sem estilos de animação, foi removido: ele adiava a montagem
e podia limitar a posição salva à altura da tela anterior.
A validação do histórico inclui os navegadores Chromium, Firefox e WebKit.

## Validação

- `vp install`: aprovado.
- `vp check`: formatação, lint e tipos aprovados.
- `vp test --coverage`: 66 testes unitários aprovados em 15 arquivos.
- `vp run build`: aprovado; permanece o aviso de chunk acima de 500 kB.
- `CI=1 vp run test:e2e --reporter=line --retries=0`: 21 testes aprovados em Chromium, Firefox e WebKit, sem retries. Inclui navegação no desktop e mobile, histórico, temas, idiomas e seletores.

Sem achados P0/P1/P2 pendentes. As primeiras rodadas expuseram a restauração
prematura da rolagem; a rodada completa acima foi executada após a correção.

## Revisão complementar — Motion para Vue

Integração `motion-v` 2.14.0: entradas de 240 ms nas cinco páginas, indicador
compartilhado da rota ativa, resposta de hover nos cards da Home e hover/press
na chamada do rodapé. Dados da Demo entram após os skeletons sem reter uma
cópia anterior no DOM. RouterView mantém montagem direta, sem saída bloqueante.

Revisão no navegador local: Home, Sobre, Pacotes (grupo de design expandido),
Manutenção (novo exemplo copiado no Terminal) e Demo no mobile escuro.
Conferido o estado final da Home: `opacity: 1; transform: none`, com uma única
instância do indicador ativo. Menus e grupos nativos preservam semântica e foco.

Movimento reduzido: MotionConfig respeita a preferência do sistema; useAppMotion
remove também fade, duração e gestos dos padrões compartilhados. Testado em
Chromium, Firefox e WebKit, incluindo navegação móvel, teclado, dados visíveis,
controle ativo e catálogo de dependências. Não há movimento contínuo novo.

Documentação: README da raiz, guia em shared/composables/README.md, exemplo
traduzido em Comandos e manutenção e descrição na página Pacotes.

Validação desta integração: vp check e build aprovados; 76 testes unitários com
cobertura. A suíte E2E executou 39 casos: 36 passaram inicialmente; os três casos
de Manutenção foram ajustados para medir coordenadas após a entrada terminar e
revalidados separadamente. O aviso de chunk acima de 500 kB permanece; o arquivo
principal passou de aproximadamente 527 kB para 683 kB (227 kB gzip) com a biblioteca.

## Verde do tema escuro — 2026-12-09, America/Sao_Paulo

Implementação: IMPLEMENTED. Execução: PASSED.

- `--primary` no modo escuro passa de primary-400 para primary-700.
- `--primary-foreground` usa o fundo escuro como cor de texto sobre botões
  claros. Ring e sidebar-primary acompanham os tokens existentes.
- Ícones ativos do AppMenubar usam o token semântico primary nos dois modos.
- A explicação do tema na página Sobre foi atualizada em português, inglês e espanhol.
- Sem novos seletores ou controles; registro TAGS.md preservado. Os seletores
  existentes de Home, navegação e Sobre são auditados nos respectivos E2E.

Validação prevista: `vp check`, `vp test --run --coverage`, `vp run build` e
`CI=1 vp run test:e2e e2e/vue.spec.ts e2e/about.spec.ts e2e/menubar.spec.ts --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`.
Home e Sobre em celular/desktop e claro/escuro; menus de preferência abertos,
teclado, persistência, mudança do sistema e IDs únicos. API do dashboard mockada;
não valida backend. Contextos isolados fechados pelo Playwright.

Resultados: `vp check`, `vp run build` e 168 unitários com cobertura 100%
aprovados. O build mantém o aviso de bundle acima de 500 kB.
Na rodada E2E, 30 cenários passaram e dois móveis falharam porque o aviso da
Demo deixou a métrica abaixo da dobra: a animação por visibilidade mantinha 0.
O teste de navegação agora usa scrollIntoViewIfNeeded no indicador antes de
validar 262, preservando o contrato de revelação da aplicação. Reexecução
isolada desses dois casos: 2/2 aprovados em 10,6 s, Chromium/WebKit,
sem retries ou skips. Nenhuma falha pendente nos 32 cenários exercitados.

Capturas `/private/tmp/vue-orbit-hero-1440-{light|dark}-chromium.png`
inspecionadas: ícone ativo, destaques de texto e botões mostram o verde esperado;
texto dos botões escuro sobre o verde claro no modo escuro. Os E2E também
conferiram ausência de overflow em celular e a troca/persistência dos temas.

## Card do rodapé acompanha o tema — 2026-12-09, America/Sao_Paulo

Implementação: IMPLEMENTED. Execução: PASSED.

Superfície externa usa bg-muted/30 e text-foreground; card interno usa bg-card
com text-card-foreground. Bordas e divisor usam border-border. Descrição,
metadados e links usam text-muted-foreground, com hover:text-foreground.
Títulos e frase final usam text-foreground. As cores fixas zinc/hex do card
foram substituídas pelos tokens globais, que já variam em claro e escuro.

Seletores existentes preservados; nenhum ID novo, movido ou removido.
Sem mudança de controles, traduções, navegação ou estados de carregamento.
A chamada verde da Home continua com seu estilo próprio.

Validação: vp install, vp check, vp run build e vp test --run --coverage
passaram. 168 unitários e 100% em statements, branches, functions e lines.
O build mantém o aviso de bundle acima de 500 kB.

`CI=1 vp run test:e2e e2e/footer.spec.ts --project=chromium --project=webkit --workers=2 --retries=0 --reporter=line`:
8/8 passaram em 11,0 s, sem retries ou skips. Celular/desktop nos dois temas,
links por teclado, popup GitHub interceptado, IDs únicos/prefixados e ausência
de overflow. Não valida destinos externos reais.

Revisão visual do card completo na rota Pacotes, nos modos claro e escuro:
`/private/tmp/vue-orbit-footer-system-light.png` e
`/private/tmp/vue-orbit-footer-system-dark.png` inspecionados. As superfícies,
bordas e textos acompanham o restante do sistema. Cores calculadas do card:
claro oklch(1 0 0), escuro oklch(0.218 0.008 223.9), conforme --card.
Preview temporário e contextos Chromium encerrados após a captura.
