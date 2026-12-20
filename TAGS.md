# Registro de seletores de teste

Use `getByTestId()` para localizar os elementos dos fluxos. Cada ID completo deve
resolver exatamente um elemento em todo o documento, incluindo Teleport.
Os componentes de UI genéricos não criam IDs fixos.

## Identificadores dinâmicos

- `testScope` é obrigatório nos componentes reutilizáveis. O chamador fornece uma
  chave semântica única por instância, em lowercase kebab-case, estável durante
  toda a vida da instância. O cabeçalho usa `header`; os painéis usam `dashboard`.
  Duas tabelas ou preferências simultâneas precisam de escopos distintos.
- `key(id)` usa `src/shared/helpers/testKey.ts`: cada unidade UTF-16 vira quatro
  dígitos hexadecimais, sem separadores. É uma codificação injetiva para IDs
  públicos opacos (por exemplo, `c1 → 00630031`), inclusive pontuação e Unicode.
  Nunca passar nomes, emails, segredos ou caminhos. Os IDs de domínio devem ser
  únicos dentro de sua coleção, assim como as chaves do Vue. O schema do
  dashboard rejeita IDs repetidos nas coleções e nas tarefas de cada pessoa;
  resumos mensais são únicos pela combinação de mês e departamento.
- `metric.id`: employees, vacancies, hires, retention; `stage.id`: applications,
  screened, interviews, offers, hires; `item.id` e o filtro de departamento:
  engineering, sales, people, design. Período: 3 ou 6.
- `candidate.id`, `selected.id`, `person.id`, `job.id` e `interview.id` vêm
  das respectivas entidades do dashboard; mês vem de `month.month` (YYYY-MM).
- Idiomas: pt-br, en, es (códigos de locale convertidos para minúsculas); temas:
  light, dark, auto; etapas de candidatos: screening, interview, offer, hired.
- Rótulos do eixo usam `tick` (nível fixo 0, 1, 2, 3 ou 4 da escala; não é
  posição de item). Dependências usam a combinação de `group.id` e
  `key(pkg.name)`, nome público do pacote, único dentro do grupo.
- Grupos de pacotes usam `group.id` do catálogo: application, data, design,
  build, validation, quality, types.
- `closeTestId` é encaminhado pelo DialogContent ao botão de fechar. O ID é
  declarado pelo fluxo chamador e registrado apenas na linha profile-dismiss.

## Seletores

Cada linha registra uma declaração exata ou um padrão dinâmico, uma única vez.
O sufixo indica a ação/estado; root/page delimitam o fluxo; row/person/job/interview
identificam entidades; month contém o resumo acessível; progress e status
permitem observar o avanço do onboarding; menus e perfis incluem conteúdo teleportado.

| ID ou padrão                                                          | Fonte proprietária                                                                             | Finalidade                                    |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `vue-orbit-about-page`                                                | `src/features/About/views/AboutHomeView.vue`                                                   | Página do fluxo                               |
| `vue-orbit-packages-package-group-{group.id}`                         | `src/features/Packages/views/PackagesHomeView.vue`                                             | Grupo expansível do catálogo de pacotes       |
| `vue-orbit-packages-package-toggle-{group.id}`                        | `src/features/Packages/views/PackagesHomeView.vue`                                             | Expandir ou recolher grupo de pacotes         |
| `vue-orbit-about-explore`                                             | `src/features/About/views/AboutHomeView.vue`                                                   | Abrir Demo pela página Sobre                  |
| `vue-orbit-candidates-{testScope}-root`                               | `src/features/Business/components/CandidateTable.vue`                                          | Limite da instância reutilizável              |
| `vue-orbit-candidates-{testScope}-search`                             | `src/features/Business/components/CandidateTable.vue`                                          | Busca de candidatos                           |
| `vue-orbit-candidates-{testScope}-stage-trigger`                      | `src/features/Business/components/CandidateTable.vue`                                          | Abrir filtro de etapa                         |
| `vue-orbit-candidates-{testScope}-stage-menu`                         | `src/features/Business/components/CandidateTable.vue`                                          | Menu de etapas                                |
| `vue-orbit-candidates-{testScope}-stage-all`                          | `src/features/Business/components/CandidateTable.vue`                                          | Selecionar todas as etapas                    |
| `vue-orbit-candidates-{testScope}-stage-{value}`                      | `src/features/Business/components/CandidateTable.vue`                                          | Selecionar etapa pelo código estável          |
| `vue-orbit-candidates-{testScope}-empty`                              | `src/features/Business/components/CandidateTable.vue`                                          | Estado sem dados                              |
| `vue-orbit-candidates-{testScope}-row-{key(candidate.id)}`            | `src/features/Business/components/CandidateTable.vue`                                          | Linha do candidato                            |
| `vue-orbit-candidates-{testScope}-profile-open-{key(candidate.id)}`   | `src/features/Business/components/CandidateTable.vue`                                          | Abrir perfil do candidato                     |
| `vue-orbit-candidates-{testScope}-results`                            | `src/features/Business/components/CandidateTable.vue`                                          | Contagem de resultados e página atual         |
| `vue-orbit-candidates-{testScope}-previous`                           | `src/features/Business/components/CandidateTable.vue`                                          | Página anterior                               |
| `vue-orbit-candidates-{testScope}-next`                               | `src/features/Business/components/CandidateTable.vue`                                          | Próxima página                                |
| `vue-orbit-candidates-{testScope}-profile-{key(selected.id)}`         | `src/features/Business/components/CandidateTable.vue`                                          | Diálogo de perfil                             |
| `vue-orbit-candidates-{testScope}-profile-close-{key(selected.id)}`   | `src/features/Business/components/CandidateTable.vue`                                          | Fechar perfil pelo rodapé                     |
| `vue-orbit-onboarding-{testScope}-root`                               | `src/features/Business/components/OnboardingList.vue`                                          | Limite da instância reutilizável              |
| `vue-orbit-onboarding-{testScope}-empty`                              | `src/features/Business/components/OnboardingList.vue`                                          | Estado sem dados                              |
| `vue-orbit-onboarding-{testScope}-person-{key(person.id)}`            | `src/features/Business/components/OnboardingList.vue`                                          | Pessoa em integração                          |
| `vue-orbit-onboarding-{testScope}-progress-{key(person.id)}`          | `src/features/Business/components/OnboardingList.vue`                                          | Progresso da integração                       |
| `vue-orbit-onboarding-{testScope}-status-{key(person.id)}`            | `src/features/Business/components/OnboardingList.vue`                                          | Próxima tarefa ou conclusão da integração     |
| `vue-orbit-onboarding-{testScope}-next-{key(person.id)}`              | `src/features/Business/components/OnboardingList.vue`                                          | Concluir próxima tarefa                       |
| `vue-orbit-recruitment-{testScope}-chart`                             | `src/features/Business/components/RecruitmentChart.vue`                                        | Gráfico de contratações                       |
| `vue-orbit-recruitment-{testScope}-month-{key(month.month)}`          | `src/features/Business/components/RecruitmentChart.vue`                                        | Resumo acessível do mês                       |
| `vue-orbit-dashboard-page`                                            | `src/features/Business/views/BusinessHomeView.vue`                                             | Página do fluxo                               |
| `vue-orbit-dashboard-export`                                          | `src/features/Business/views/BusinessHomeView.vue`                                             | Exportar relatório CSV                        |
| `vue-orbit-dashboard-department-trigger`                              | `src/features/Business/views/BusinessHomeView.vue`                                             | Abrir filtro de departamento                  |
| `vue-orbit-dashboard-department-menu`                                 | `src/features/Business/views/BusinessHomeView.vue`                                             | Menu de departamentos                         |
| `vue-orbit-dashboard-department-all`                                  | `src/features/Business/views/BusinessHomeView.vue`                                             | Selecionar todos os departamentos             |
| `vue-orbit-dashboard-department-{value}`                              | `src/features/Business/views/BusinessHomeView.vue`                                             | Selecionar departamento pelo código           |
| `vue-orbit-dashboard-period-trigger`                                  | `src/features/Business/views/BusinessHomeView.vue`                                             | Abrir filtro de período                       |
| `vue-orbit-dashboard-period-menu`                                     | `src/features/Business/views/BusinessHomeView.vue`                                             | Menu de períodos                              |
| `vue-orbit-dashboard-period-{value}`                                  | `src/features/Business/views/BusinessHomeView.vue`                                             | Selecionar período em meses                   |
| `vue-orbit-dashboard-export-success`                                  | `src/features/Business/views/BusinessHomeView.vue`                                             | Confirmação de exportação                     |
| `vue-orbit-dashboard-loading`                                         | `src/features/Business/views/BusinessHomeView.vue`                                             | Estado de carregamento                        |
| `vue-orbit-dashboard-error`                                           | `src/features/Business/views/BusinessHomeView.vue`                                             | Alerta de falha                               |
| `vue-orbit-dashboard-retry`                                           | `src/features/Business/views/BusinessHomeView.vue`                                             | Tentar novamente                              |
| `vue-orbit-dashboard-empty`                                           | `src/features/Business/views/BusinessHomeView.vue`                                             | Estado sem dados                              |
| `vue-orbit-dashboard-metric-{metric.id}`                              | `src/features/Business/views/BusinessHomeView.vue`                                             | Indicador identificado pelo código da métrica |
| `vue-orbit-dashboard-pipeline-{stage.id}`                             | `src/features/Business/views/BusinessHomeView.vue`                                             | Etapa do funil                                |
| `vue-orbit-dashboard-team-{item.id}`                                  | `src/features/Business/views/BusinessHomeView.vue`                                             | Distribuição de pessoas por departamento      |
| `vue-orbit-dashboard-jobs-empty`                                      | `src/features/Business/views/BusinessHomeView.vue`                                             | Estado sem vagas abertas                      |
| `vue-orbit-dashboard-job-{key(job.id)}`                               | `src/features/Business/views/BusinessHomeView.vue`                                             | Vaga aberta                                   |
| `vue-orbit-dashboard-agenda-empty`                                    | `src/features/Business/views/BusinessHomeView.vue`                                             | Estado sem entrevistas                        |
| `vue-orbit-dashboard-interview-{key(interview.id)}`                   | `src/features/Business/views/BusinessHomeView.vue`                                             | Entrevista agendada                           |
| `vue-orbit-dashboard-guide-toggle`                                    | `src/features/Business/views/BusinessHomeView.vue`                                             | Expandir guia da Demo                         |
| `vue-orbit-navigation-skip`                                           | `src/shared/App.vue`                                                                           | Atalho de conteúdo fora da sequência de Tab   |
| `vue-orbit-navigation-brand`                                          | `src/shared/App.vue`                                                                           | Voltar ao início pela marca                   |
| `vue-orbit-navigation-content`                                        | `src/shared/App.vue`                                                                           | Conteúdo principal da rota                    |
| `vue-orbit-navigation-loading`                                        | `src/shared/App.vue`                                                                           | Estado de carregamento                        |
| `vue-orbit-preferences-{testScope}-root`                              | `src/shared/components/AppPreferences/AppPreferences.vue`                                      | Limite da instância reutilizável              |
| `vue-orbit-preferences-{testScope}-language-trigger`                  | `src/shared/components/AppPreferences/AppPreferences.vue`                                      | Abrir seletor de idioma                       |
| `vue-orbit-preferences-{testScope}-language-menu`                     | `src/shared/components/AppPreferences/AppPreferences.vue`                                      | Menu de idiomas                               |
| `vue-orbit-preferences-{testScope}-language-{locale}`                 | `src/shared/components/AppPreferences/AppPreferences.vue`                                      | Selecionar idioma                             |
| `vue-orbit-preferences-{testScope}-theme-trigger`                     | `src/shared/components/AppPreferences/AppPreferences.vue`                                      | Abrir seletor de aparência                    |
| `vue-orbit-preferences-{testScope}-theme-menu`                        | `src/shared/components/AppPreferences/AppPreferences.vue`                                      | Menu de aparência                             |
| `vue-orbit-preferences-{testScope}-theme-{option.value}`              | `src/shared/components/AppPreferences/AppPreferences.vue`                                      | Selecionar tema                               |
| `vue-orbit-error-{testScope}-root`                                    | `src/shared/components/TheAppError/TheAppError.vue`                                            | Limite da instância reutilizável              |
| `vue-orbit-error-{testScope}-details-toggle`                          | `src/shared/components/TheAppError/TheAppError.vue`                                            | Expandir detalhes técnicos                    |
| `vue-orbit-error-{testScope}-details`                                 | `src/shared/components/TheAppError/TheAppError.vue`                                            | Conteúdo dos detalhes técnicos                |
| `vue-orbit-error-{testScope}-retry`                                   | `src/shared/components/TheAppError/TheAppError.vue`                                            | Tentar novamente                              |
| `vue-orbit-error-{testScope}-copy`                                    | `src/shared/components/TheAppError/TheAppError.vue`                                            | Copiar detalhes; desabilitado durante a cópia |
| `vue-orbit-error-{testScope}-close`                                   | `src/shared/components/TheAppError/TheAppError.vue`                                            | Dispensar alerta                              |
| `vue-orbit-home-page`                                                 | `src/shared/views/HomeView.vue`                                                                | Página do fluxo                               |
| `vue-orbit-home-explore-hero`                                         | `src/shared/views/HomeView.vue`                                                                | Abrir Demo pelo destaque inicial              |
| `vue-orbit-home-about`                                                | `src/shared/views/HomeView.vue`                                                                | Abrir Sobre pelo anúncio em cápsula da hero   |
| `vue-orbit-home-explore-footer`                                       | `src/shared/views/HomeView.vue`                                                                | Abrir Demo pela chamada final                 |
| `vue-orbit-candidates-{testScope}-profile-dismiss-{key(selected.id)}` | `src/features/Business/components/CandidateTable.vue → src/shared/ui/dialog/DialogContent.vue` | Fechar perfil pelo botão superior             |
| `vue-orbit-home-title`                                                | `src/shared/views/HomeView.vue`                                                                | Título principal da página inicial            |
| `vue-orbit-about-title`                                               | `src/features/About/views/AboutHomeView.vue`                                                   | Título da página Sobre                        |
| `vue-orbit-about-description`                                         | `src/features/About/views/AboutHomeView.vue`                                                   | Proposta do projeto aberto da Suite enkai     |
| `vue-orbit-about-author`                                              | `src/features/About/views/AboutHomeView.vue`                                                   | Autoria e convite à contribuição              |
| `vue-orbit-about-project-title`                                       | `src/features/About/views/AboutHomeView.vue`                                                   | Título da seção project                       |
| `vue-orbit-about-design-title`                                        | `src/features/About/views/AboutHomeView.vue`                                                   | Título da seção design                        |
| `vue-orbit-about-ai-title`                                            | `src/features/About/views/AboutHomeView.vue`                                                   | Título da seção ai                            |
| `vue-orbit-packages-package-{group.id}-{key(pkg.name)}`               | `src/features/Packages/views/PackagesHomeView.vue`                                             | Item de dependência no catálogo               |
| `vue-orbit-packages-package-name-{group.id}-{key(pkg.name)}`          | `src/features/Packages/views/PackagesHomeView.vue`                                             | Nome da dependência                           |
| `vue-orbit-packages-package-description-{group.id}-{key(pkg.name)}`   | `src/features/Packages/views/PackagesHomeView.vue`                                             | Descrição traduzida da dependência            |
| `vue-orbit-recruitment-{testScope}-image`                             | `src/features/Business/components/RecruitmentChart.vue`                                        | Imagem acessível do gráfico                   |
| `vue-orbit-recruitment-{testScope}-axis-{tick}`                       | `src/features/Business/components/RecruitmentChart.vue`                                        | Rótulo do nível da escala vertical            |
| `vue-orbit-dashboard-title`                                           | `src/features/Business/views/BusinessHomeView.vue`                                             | Título do dashboard                           |
| `vue-orbit-dashboard-loading-spinner`                                 | `src/features/Business/views/BusinessHomeView.vue`                                             | Indicador acessível de carregamento           |
| `vue-orbit-dashboard-candidates-title`                                | `src/features/Business/views/BusinessHomeView.vue`                                             | Título do painel candidates                   |
| `vue-orbit-dashboard-agenda-title`                                    | `src/features/Business/views/BusinessHomeView.vue`                                             | Título do painel agenda                       |
| `vue-orbit-dashboard-onboarding-title`                                | `src/features/Business/views/BusinessHomeView.vue`                                             | Título do painel onboarding                   |

## Manutenção

Os identificadores vêm das constantes em `src/features/Maintenance/data/commands.ts`.
Grupos: development, validation, production, diagnostics. Comandos: install, dev,
script, check, fix, types, unit, coverage, e2e, build, preview, help, doctor,
toolchain, why. Etapas: sync, implement, verify, review. Práticas: structure,
interface, contracts, dependencies. Cada código é único e independente do idioma.

| ID ou padrão                                | Fonte proprietária                                       | Finalidade                           |
| ------------------------------------------- | -------------------------------------------------------- | ------------------------------------ |
| `vue-orbit-maintenance-page`                | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Limite da página                     |
| `vue-orbit-maintenance-title`               | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Título principal                     |
| `vue-orbit-maintenance-group-{group.id}`    | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Grupo de comandos e estado expandido |
| `vue-orbit-maintenance-toggle-{group.id}`   | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Expandir ou recolher grupo           |
| `vue-orbit-maintenance-command-{item.id}`   | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Comando e descrição                  |
| `vue-orbit-maintenance-step-{step}`         | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Etapa da rotina                      |
| `vue-orbit-maintenance-practice-{practice}` | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Orientação de manutenção             |

## Guia de uso da base

Os exemplos usam os códigos fixos `schema`, `service`, `query` e `mock` de
`src/features/Maintenance/data/examples.ts`. Cada código identifica um único
padrão, independentemente do idioma. As referências de código são texto estático.

| ID ou padrão                                 | Fonte proprietária                                       | Finalidade                                               |
| -------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------- |
| `vue-orbit-home-guide`                       | `src/shared/views/HomeView.vue`                          | Abrir o guia e os comandos pela página inicial           |
| `vue-orbit-maintenance-setup`                | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Comandos da primeira execução                            |
| `vue-orbit-maintenance-example-{example.id}` | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Exemplo de contrato, serviço, consulta, mock ou animação |

## Elementos exclusivos dos testes

| ID ou padrão                          | Fonte proprietária                                                  | Finalidade                                                                           |
| ------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `vue-orbit-demo-test-child-route`     | `src/features/Business/components/__tests__/DemoComponents.spec.ts` | Conteúdo da rota filha simulado pelo teste de layout                                 |
| `vue-orbit-selector-fixture-{suffix}` | `src/test-utils/selectors.spec.ts`                                  | Elementos isolados para testar consultas e diagnóstico; suffix: root, item-a, item-b |

## Consultas e rastreio de falhas

- Testes de interface usam `getByTestId(id, root)` para presença e ações,
  `queryByTestId(id, root)` para ausência e `getAllByTestId(pattern, root)`
  para coleções. A raiz está incluída na consulta. Todos rejeitam IDs duplicados;
  falhas de presença/duplicação incluem o ID completo e a contagem encontrada.
- Coleções usam padrões ancorados e cada ID completo encontrado é validado por
  `getByTestId()`. Não escolher um item pela posição para contornar duplicações.
- No Playwright, usar `page.getByTestId()`. Verificar papel, nome acessível,
  tradução e teclado sobre o elemento encontrado pela tag.
- Auditorias de seletores podem enumerar `[data-testid]`. Verificações da
  plataforma (como tema em `html`, localStorage e APIs do navegador) continuam
  diretas; testes de serviços e composables sem interface não precisam de tags.

## Menubar global

AppMenubar é renderizada uma única vez no cabeçalho; preserva os IDs dos links
de navegação existentes. A seleção acompanha a rota com `aria-current="page"`.

| ID                             | Fonte proprietária                                | Finalidade                                               |
| ------------------------------ | ------------------------------------------------- | -------------------------------------------------------- |
| `vue-orbit-navigation-menubar` | `src/shared/components/AppMenubar/AppMenubar.vue` | Navegação principal em cápsula, nos temas claro e escuro |

## Barra integrada do cabeçalho

| ID                         | Fonte proprietária   | Finalidade                                                                                     |
| -------------------------- | -------------------- | ---------------------------------------------------------------------------------------------- |
| `vue-orbit-navigation-bar` | `src/shared/App.vue` | Superfície única que agrupa marca, navegação e preferências, sem duplicar instâncias no mobile |

## Rodapé global

| ID                           | Fonte proprietária                              | Finalidade                                    |
| ---------------------------- | ----------------------------------------------- | --------------------------------------------- |
| `vue-orbit-footer`           | `src/shared/components/AppFooter/AppFooter.vue` | Rodapé semântico único da aplicação           |
| `vue-orbit-footer-bar`       | `src/shared/components/AppFooter/AppFooter.vue` | Superfície do rodapé nos temas claro e escuro |
| `vue-orbit-footer-copyright` | `src/shared/components/AppFooter/AppFooter.vue` | Ano e identificação da marca                  |
| `vue-orbit-footer-tagline`   | `src/shared/components/AppFooter/AppFooter.vue` | Frase de marca traduzida nos três idiomas     |

## Rodapé editorial

As chaves `group.id` são `explore`, `learn` e `build`. Links usam a combinação
injetiva de `group.id` com `link.id`: home/demo/about/github em explore; guide/vue/vite
em learn; components/state/queries em build. São códigos públicos fixos de
`AppFooter.vue`, independentes de idioma, tema ou posição.

| ID ou padrão                                 | Fonte proprietária                              | Finalidade                                                                 |
| -------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------- |
| `vue-orbit-footer-callout`                   | `src/shared/components/AppFooter/AppFooter.vue` | Chamada da Home na cor primária, com textura decorativa e acesso ao GitHub |
| `vue-orbit-footer-cta-title`                 | `src/shared/components/AppFooter/AppFooter.vue` | Título da chamada exclusiva da Home                                        |
| `vue-orbit-footer-github`                    | `src/shared/components/AppFooter/AppFooter.vue` | Abrir o repositório GitHub em nova aba pela chamada da Home                |
| `vue-orbit-footer-brand`                     | `src/shared/components/AppFooter/AppFooter.vue` | Voltar ao início pela marca do rodapé                                      |
| `vue-orbit-footer-group-{group.id}`          | `src/shared/components/AppFooter/AppFooter.vue` | Navegação de um grupo de recursos                                          |
| `vue-orbit-footer-link-{group.id}-{link.id}` | `src/shared/components/AppFooter/AppFooter.vue` | Abrir rota da base ou documentação oficial                                 |

## Página de pacotes

| ID                         | Fonte                                              | Finalidade        |
| -------------------------- | -------------------------------------------------- | ----------------- |
| `vue-orbit-packages-page`  | `src/features/Packages/views/PackagesHomeView.vue` | Entrada da página |
| `vue-orbit-packages-title` | `src/features/Packages/views/PackagesHomeView.vue` | Título traduzido  |

Os seletores dinâmicos `vue-orbit-packages-package-*` acima usam o mesmo padrão
anterior: `group.id` público fixo e `testKey(pkg.name)`, codificação hexadecimal
sem colisões do nome público da dependência. Não usam posições ou traduções.

## Instalação do ambiente em Manutenção

| ID ou padrão                              | Fonte                                                    | Finalidade                                                  |
| ----------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------- |
| `vue-orbit-maintenance-install-{step.id}` | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Etapa de instalação, com comandos por sistema e verificação |

`step.id` é o identificador público fixo `bun` ou `viteplus` do array
`installationSteps` em `src/features/Maintenance/data/installation.ts`, nessa ordem.
Não depende de posição, sistema, idioma ou tema. Cada etapa e link são únicos.

## Terminal reutilizável

| ID ou padrão                             | Fonte                                         | Finalidade                                                         |
| ---------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------ |
| `vue-orbit-terminal-{testScope}`         | `src/shared/components/Terminal/Terminal.vue` | Limite de uma instância do terminal                                |
| `vue-orbit-terminal-{testScope}-copy`    | `src/shared/components/Terminal/Terminal.vue` | Copiar o conteúdo exato; desabilitado enquanto aguarda o clipboard |
| `vue-orbit-terminal-{testScope}-content` | `src/shared/components/Terminal/Terminal.vue` | Código ou comando selecionável e rolável por teclado               |
| `vue-orbit-terminal-{testScope}-status`  | `src/shared/components/Terminal/Terminal.vue` | Região viva: confirmação ou erro recuperável de cópia              |

`testScope` é obrigatório e único no documento. Em Manutenção, os valores são:

- `maintenance-install-{step.id}-{platform}`: `step.id` é `bun` ou `viteplus`; `platform` é `unix`, `windows` ou `verify`.
- `maintenance-setup`: bloco com os três comandos da primeira execução.
- `maintenance-example-{example.id}`: `schema`, `service`, `query`, `mock` ou `motion` de `learningExamples`.
- `maintenance-command-{group.id}-{item.id}`: IDs públicos fixos de `commandGroups`; development (install, dev, script), validation (check, fix, types, unit, coverage, e2e), production (build, preview), diagnostics (help, doctor, toolchain, why).

Os identificadores vêm de `data/installation.ts`, `data/examples.ts` e
`data/commands.ts` da feature Maintenance; não usam traduções, posições ou
conteúdo dos comandos. A confirmação e o erro compartilham a mesma região de
status da instância, sem duplicar seletores. Os seletores são auditados com
múltiplos blocos e grupos expandidos nos testes de navegador.

Em Agente, `testScope` usa `agent-skill-{skill.id}`. Os oito valores públicos
de `skill.id` vêm de `src/features/Agent/data/agent.ts` e estão listados na
seção Agente abaixo. Cada skill tem sua própria instância de Terminal e estado
de cópia independente. O antigo padrão `vue-orbit-agent-skill-instructions-{skill.id}`
foi removido; o conteúdo agora usa o padrão de Terminal com sufixo `-content`.

## Skeletons da Demo

| ID ou padrão                                     | Fonte                                                    | Finalidade                                                       |
| ------------------------------------------------ | -------------------------------------------------------- | ---------------------------------------------------------------- |
| `vue-orbit-dashboard-skeleton`                   | `src/features/Business/components/DashboardSkeleton.vue` | Placeholder decorativo do dashboard durante a consulta           |
| `vue-orbit-dashboard-skeleton-metric-{metric}`   | `src/features/Business/components/DashboardSkeleton.vue` | Placeholder de indicador: employees, vacancies, hires, retention |
| `vue-orbit-dashboard-skeleton-chart`             | `src/features/Business/components/DashboardSkeleton.vue` | Espaço reservado do gráfico                                      |
| `vue-orbit-dashboard-skeleton-pipeline`          | `src/features/Business/components/DashboardSkeleton.vue` | Espaço reservado do funil                                        |
| `vue-orbit-dashboard-skeleton-candidates`        | `src/features/Business/components/DashboardSkeleton.vue` | Espaço reservado da lista de candidatos                          |
| `vue-orbit-dashboard-skeleton-panel-{panel}`     | `src/features/Business/components/DashboardSkeleton.vue` | Painéis team e jobs                                              |
| `vue-orbit-dashboard-skeleton-secondary-{panel}` | `src/features/Business/components/DashboardSkeleton.vue` | Painéis agenda e onboarding                                      |

`metric` e `panel` são identificadores públicos fixos da região representada,
independentes de dados recebidos, posição, idioma ou tema. As linhas decorativas
internas não têm seletores: o conjunto é `aria-hidden`, com uma única mensagem
acessível no estado `vue-orbit-dashboard-loading`. O dashboard informa
`aria-busy` e os filtros e exportação ficam desabilitados durante a carga inicial.

## Animações Motion

| ID ou padrão                               | Fonte                                              | Finalidade                                             |
| ------------------------------------------ | -------------------------------------------------- | ------------------------------------------------------ |
| `vue-orbit-navigation-{item.id}`           | `src/shared/components/AppMenubar/AppMenubar.vue`  | Links nativos da navegação; IDs existentes preservados |
| `vue-orbit-navigation-indicator-{item.id}` | `src/shared/components/AppMenubar/AppMenubar.vue`  | Indicador decorativo da única rota ativa               |
| `vue-orbit-home-feature-card-{area}`       | `src/shared/views/HomeView.vue`                    | Card de arquitetura com resposta ao hover              |
| `vue-orbit-dashboard-results`              | `src/features/Business/views/BusinessHomeView.vue` | Região com os dados após os skeletons                  |

`item.id` vem de `items`: home, demo, packages, about, maintenance, agent. `area` é
features, shared ou stack. São IDs públicos fixos, independentes de posição,
idioma e tema. O indicador só existe no link exatamente ativo, sem duplicar
links ou esperar uma animação de saída. O conteúdo de uma rota desmontada não
permanece no DOM; a restauração de rolagem continua usando a nova tela.

## Agente

| ID ou padrão                                | Fonte                                        | Finalidade                                      |
| ------------------------------------------- | -------------------------------------------- | ----------------------------------------------- |
| `vue-orbit-agent-page`                      | `src/features/Agent/views/AgentHomeView.vue` | Página de configurações e skills                |
| `vue-orbit-agent-title`                     | `src/features/Agent/views/AgentHomeView.vue` | Título traduzido da página                      |
| `vue-orbit-agent-project-{setting.id}`      | `src/features/Agent/views/AgentHomeView.vue` | Configuração personalizável do projeto          |
| `vue-orbit-agent-skill-{skill.id}`          | `src/features/Agent/views/AgentHomeView.vue` | Painel expansível de uma skill                  |
| `vue-orbit-agent-skill-toggle-{skill.id}`   | `src/features/Agent/views/AgentHomeView.vue` | Abrir e fechar instruções pelo teclado ou mouse |
| `vue-orbit-agent-skill-download-{skill.id}` | `src/features/Agent/views/AgentHomeView.vue` | Baixar o SKILL.md correspondente                |

Os identificadores públicos vêm de `src/features/Agent/data/agent.ts`: projeto usa
instructions, components, appearance e validation. Skills usam code-review, release-checklist, vue-packages,
component-definition, color-mode, tailwind-styling, component-unit-tests e
screen-e2e-tests. Os conjuntos são fixos, únicos e independentes de idioma,
posição e estado de expansão; cada prefixo separa a finalidade do seletor.

## Revelação progressiva da Demo

| ID ou padrão                              | Fonte                                             | Finalidade                                                       |
| ----------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------- |
| `vue-orbit-demo-reveal-{region}`          | `src/features/Business/components/DemoReveal.vue` | Região observada, foco alternativo de teclado e estado aria-busy |
| `vue-orbit-demo-reveal-{region}-content`  | `src/features/Business/components/DemoReveal.vue` | Conteúdo preservado, inert e aria-hidden até a revelação         |
| `vue-orbit-demo-reveal-{region}-skeleton` | `src/features/Business/components/DemoReveal.vue` | Overlay decorativo antes da revelação e fade após ela            |

`region` é público e único na Demo: metric-employees, metric-vacancies,
metric-hires, metric-retention, chart, pipeline, candidates, team, jobs, agenda,
onboarding. Deriva do papel do bloco, nunca de posição ou tradução. Overlays
não duplicam os seletores dos componentes reais. O conteúdo permanece montado
para preservar altura, filtros e estado; não recebe foco ou interação antes
da liberação. Após revelar, a região permanece liberada até sair da tela Demo.

## Abas Demo e Games

| ID ou padrão                         | Fonte proprietária                         | Finalidade                                                             |
| ------------------------------------ | ------------------------------------------ | ---------------------------------------------------------------------- |
| `vue-orbit-demo-notice`              | `src/features/Demo/views/DemoHomeView.vue` | Aviso informativo compartilhado pelas quatro aplicações demonstrativas |
| `vue-orbit-demo-tabs`                | `src/features/Demo/views/DemoHomeView.vue` | Controle ou estado da demonstração                                     |
| `vue-orbit-demo-tab-list`            | `src/features/Demo/views/DemoHomeView.vue` | Controle ou estado da demonstração                                     |
| `vue-orbit-demo-tab-business`        | `src/features/Demo/views/DemoHomeView.vue` | Controle ou estado da demonstração                                     |
| `vue-orbit-demo-tab-games`           | `src/features/Demo/views/DemoHomeView.vue` | Controle ou estado da demonstração                                     |
| `vue-orbit-demo-panel-business`      | `src/features/Demo/views/DemoHomeView.vue` | Controle ou estado da demonstração                                     |
| `vue-orbit-demo-panel-games`         | `src/features/Demo/views/DemoHomeView.vue` | Controle ou estado da demonstração                                     |
| `vue-orbit-games-page`               | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-search`             | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-cart`               | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-hero`               | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-explore`            | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-reset`              | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-result-count`       | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-results`            | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-empty`              | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-clear`              | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-details`            | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-add`                | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-added`              | `src/features/Games/GamesFeature.vue`      | Controle ou estado da demonstração                                     |
| `vue-orbit-games-slide-{item.id}`    | `src/features/Games/GamesFeature.vue`      | Item do catálogo com identificador estável                             |
| `vue-orbit-games-platform-{item.id}` | `src/features/Games/GamesFeature.vue`      | Item do catálogo com identificador estável                             |
| `vue-orbit-games-deal-{game.id}`     | `src/features/Games/GamesFeature.vue`      | Item do catálogo com identificador estável                             |
| `vue-orbit-games-product-{game.id}`  | `src/features/Games/GamesFeature.vue`      | Item do catálogo com identificador estável                             |
| `vue-orbit-games-budget-{value}`     | `src/features/Games/GamesFeature.vue`      | Item do catálogo com identificador estável                             |
| `vue-orbit-games-details-close`      | `src/features/Games/GamesFeature.vue`      | Fechar detalhes                                                        |

Games: `item.id` nos banners = nba, cyberpunk, elden; nas plataformas = playstation, steam, xbox, nintendo, riot, battlenet. `game.id` é a chave pública única do catálogo: blade, hades, deadzone, neon, elden, ghost. Ofertas usam rome, daemon, cyberpunk. `value` nos orçamentos = 5, 10, 15, 20. Os prefixos por região impedem colisões entre ofertas e produtos.

## Cinema

| ID ou padrão                              | Fonte proprietária                                 | Finalidade                               |
| ----------------------------------------- | -------------------------------------------------- | ---------------------------------------- |
| `vue-orbit-demo-tab-cinema`               | `src/features/Demo/views/DemoHomeView.vue`         | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-demo-panel-cinema`             | `src/features/Demo/views/DemoHomeView.vue`         | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-page`                   | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-search`                 | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-home`                   | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-favorites`              | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-snacks-link`            | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-ticket-link`            | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-hero`                   | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-favorite-toggle`        | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-result-count`           | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-movie-{item.id}`        | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-empty`                  | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-clear`                  | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-snacks`                 | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-snack-{snack.id}`       | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-snack-add-{snack.id}`   | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-snack-count-{snack.id}` | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-snacks-clear`           | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-session`                | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-seats-clear`            | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-ticket`                 | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-selected-seats`         | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-total`                  | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-book`                   | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-success`                | `src/features/Cinema/CinemaFeature.vue`            | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-seats`                  | `src/features/Cinema/components/CinemaSeatMap.vue` | Controle, item ou estado do fluxo Cinema |
| `vue-orbit-cinema-seat-{row}{number}`     | `src/features/Cinema/components/CinemaSeatMap.vue` | Controle, item ou estado do fluxo Cinema |

Cinema: `item.id` no catálogo = mavka, shazam, scream, avatar, interstellar. `snack.id` = classic, double. Assentos usam `{row}{number}`: linha a, b ou c e número 1 a 8; a combinação é única na sessão, independe de tradução e ordenação. O mapa é exclusivo do painel Cinema, com uma instância por documento. IDs distintos separam card, ação de adicionar e quantidade de cada combo.

## Dashboard CRM

| ID ou padrão                                                 | Fonte proprietária                                              | Finalidade                                      |
| ------------------------------------------------------------ | --------------------------------------------------------------- | ----------------------------------------------- |
| `vue-orbit-demo-tab-dashboard`                               | `src/features/Demo/views/DemoHomeView.vue`                      | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-demo-panel-dashboard`                             | `src/features/Demo/views/DemoHomeView.vue`                      | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-page`                                         | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-search`                                       | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-nav-{item.id}`                                | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-settings`                                     | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-news`                                         | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-help`                                         | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-customize`                                    | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-title`                                        | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-period`                                       | `src/features/Dashboard/DashboardFeature.vue`                   | Acionar Select de período                       |
| `vue-orbit-crm-metric-leads`                                 | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-metric-conversion`                            | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-metric-cycle`                                 | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-revenue-total`                                | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-lead-tab-{view}`                              | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-lead-panel-{view}`                            | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-group-{view}-{group.id}`                      | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-contact-count`                                | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-contacts-empty`                               | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-contact-{contact.id}`                         | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-search-clear`                                 | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-retention-region`                             | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-dialog`                                       | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-show-target`                                  | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-detail-{panel}-{item.id}`                     | `src/features/Dashboard/DashboardFeature.vue`                   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-revenue-{testScope}-chart`                    | `src/features/Dashboard/components/DashboardRevenueChart.vue`   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-revenue-{testScope}-target`                   | `src/features/Dashboard/components/DashboardRevenueChart.vue`   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-revenue-{testScope}-value`                    | `src/features/Dashboard/components/DashboardRevenueChart.vue`   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-revenue-{testScope}-date-{point.id}`          | `src/features/Dashboard/components/DashboardRevenueChart.vue`   | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-retention-{testScope}-chart`                  | `src/features/Dashboard/components/DashboardRetentionChart.vue` | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-retention-{testScope}-toggle-{series.id}`     | `src/features/Dashboard/components/DashboardRetentionChart.vue` | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-retention-{testScope}-bar-{date}-{series.id}` | `src/features/Dashboard/components/DashboardRetentionChart.vue` | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-retention-{testScope}-empty`                  | `src/features/Dashboard/components/DashboardRetentionChart.vue` | Controle, gráfico ou estado da demonstração CRM |
| `vue-orbit-crm-dialog-close`                                 | `src/features/Dashboard/DashboardFeature.vue`                   | Fechar painel e devolver foco                   |

Dashboard: `testScope` identifica a instância pública do gráfico, com `overview` usado na tela e valores distintos quando repetido. `point.id` usa a data ISO única da série; `date` usa o mês ISO único (2026-01 a 2026-06). `series.id` = enterprise, smb, startup. `view` = status, sources, qualification; `group.id` é o código único dentro de cada agrupamento de fixtures. `contact.id` = ana, bruno, clara, daniel. `item.id` na navegação = overview, contacts, deals, calendar, analytics, workflows; em detalhes, a combinação com `panel` usa os IDs únicos de contatos, negócios e detailRows do catálogo. Os prefixos separam essas regiões.

## Select e posicionamento da receita

| ID ou padrão                              | Fonte proprietária                                            | Finalidade                                |
| ----------------------------------------- | ------------------------------------------------------------- | ----------------------------------------- |
| `vue-orbit-crm-period-menu`               | `src/features/Dashboard/DashboardFeature.vue`                 | Lista de períodos teleportada pelo Select |
| `vue-orbit-crm-period-option-{value}`     | `src/features/Dashboard/DashboardFeature.vue`                 | Selecionar month ou week                  |
| `vue-orbit-crm-revenue-{testScope}-plot`  | `src/features/Dashboard/components/DashboardRevenueChart.vue` | Área de posicionamento do gráfico         |
| `vue-orbit-crm-revenue-{testScope}-point` | `src/features/Dashboard/components/DashboardRevenueChart.vue` | Ponto ativo e alinhamento da legenda      |

## Hero da página inicial

| Seletor               | Fonte                           | Finalidade                  |
| --------------------- | ------------------------------- | --------------------------- |
| `vue-orbit-home-hero` | `src/shared/views/HomeView.vue` | Região da hero centralizada |

## Voltar ao topo

Componente global único, renderizado uma vez em App.vue. O controle fica visível após
160 px de rolagem, somente quando existe conteúdo rolável. Os elementos
permanecem no DOM e ficam ocultos e fora da tabulação no topo.

| ID                              | Fonte proprietária                                        | Finalidade                                            |
| ------------------------------- | --------------------------------------------------------- | ----------------------------------------------------- |
| `vue-orbit-scroll-top`          | `src/shared/components/TheScrollToTop/TheScrollToTop.vue` | Contêiner fixo do controle de rolagem                 |
| `vue-orbit-scroll-top-button`   | `src/shared/components/TheScrollToTop/TheScrollToTop.vue` | Voltar ao início com movimento adaptado à preferência |
| `vue-orbit-scroll-top-ring`     | `src/shared/components/TheScrollToTop/TheScrollToTop.vue` | Anel animado que acompanha a posição na página        |
| `vue-orbit-scroll-top-progress` | `src/shared/components/TheScrollToTop/TheScrollToTop.vue` | Progresso acessível de 0 a 100 por cento              |

## Easter egg da marca no rodapé

Instância única em AppFooter. Os dois elementos são decorativos e permanecem
no DOM; `data-fill` indica a carga de 0 a 100. A camada colorida é recortada de
baixo para cima com CSS, sem criar cópias acessíveis da marca.

| ID                                 | Fonte proprietária                                              | Finalidade                                                                 |
| ---------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `vue-orbit-footer-wordmark`        | `src/shared/components/TheFooterWordmark/TheFooterWordmark.vue` | Marca decorativa e progresso do easter egg                                 |
| `vue-orbit-footer-wordmark-fill`   | `src/shared/components/TheFooterWordmark/TheFooterWordmark.vue` | Camada de preenchimento neon na marca                                      |
| `vue-orbit-footer-wordmark-sunset` | `src/shared/components/TheFooterWordmark/TheFooterWordmark.vue` | Transformação sunset com palmeiras e contorno neon, de 50% a 100% de carga |

A camada sunset é decorativa. `data-transformation` vai de 0 a 100 após a carga
ultrapassar 50%; a arte vetorial está em `src/assets/wordmark-sunset.svg`.

## Exemplos de cores na página Sobre

Todos pertencem a `src/features/About/views/AboutHomeView.vue`.
As chaves vêm de conjuntos estáticos, únicos na seção e independentes do idioma.

| ID ou padrão                         | Fonte proprietária                           | Finalidade                                                                       |
| ------------------------------------ | -------------------------------------------- | -------------------------------------------------------------------------------- |
| `vue-orbit-about-tone-{color.tone}`  | `src/features/About/views/AboutHomeView.vue` | Amostra da escala; tone: 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950.   |
| `vue-orbit-about-token-{color.name}` | `src/features/About/views/AboutHomeView.vue` | Par superfície/texto; name: primary, secondary, accent, background, card, muted. |
| `vue-orbit-about-theme-{mode}`       | `src/features/About/views/AboutHomeView.vue` | Preferência global; mode: light, dark, auto, de themeOptions.                    |
| `vue-orbit-about-theme-preview`      | `src/features/About/views/AboutHomeView.vue` | Prévia viva da superfície de cartão.                                             |
| `vue-orbit-about-variant-{variant}`  | `src/features/About/views/AboutHomeView.vue` | Amostra sem ação; variant: default, secondary, outline.                          |

| ID ou padrão                                   | Fonte proprietária                                       | Finalidade                                       |
| ---------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------ |
| `vue-orbit-about-enkai-link`                   | `src/features/About/views/AboutHomeView.vue`             | Acessar o site da Suite enkai                    |
| `vue-orbit-footer-enkai-link`                  | `src/shared/components/AppFooter/AppFooter.vue`          | Identificação da Suite enkai e acesso a enkai.cc |
| `vue-orbit-maintenance-install-docs-{step.id}` | `src/features/Maintenance/views/MaintenanceHomeView.vue` | Abrir a documentação oficial da ferramenta       |

## Sessões com Select estilizado

| Seletor                                     | Arquivo                                 | Finalidade                                                           |
| ------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------- |
| `vue-orbit-cinema-session-menu`             | `src/features/Cinema/CinemaFeature.vue` | Lista de sessões por Teleport, com role listbox.                     |
| `vue-orbit-cinema-session-option-{item.id}` | `src/features/Cinema/CinemaFeature.vue` | Opções do catálogo estável `sessions`: morning, afternoon e evening. |

O seletor `vue-orbit-cinema-session` identifica o trigger do Select (combobox).
`vue-orbit-crm-show-target` identifica o Checkbox com role checkbox e estado
`aria-checked`, mantendo seu ID anterior.
