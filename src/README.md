# Mapa de `src`

- `main.ts`: inicia Vue, Pinia, Pinia Colada e o registro dos plugins.
- `assets/`: recursos globais, incluindo `logo.svg` e `style.css`.
- `features/`: módulos independentes por capacidade do produto. `Demo` exemplifica consulta de API, validação, componentes e testes; `Maintenance` ensina os padrões e comandos; `About` apresenta o projeto, o design system, as referências para assistentes de IA e o catálogo contextualizado de dependências.
- `features/index.ts`: lista explícita de features registradas por `shared/helpers/registerFeatures.ts`.
- `mocks/`: inicialização do MSW, handlers e dados organizados por feature.
- `shared/App.vue`: navegação, tema e estrutura global.
- `shared/views/`: telas globais, como `HomeView.vue`.
- `shared/components/`: componentes globais, incluindo `TheTemplate` e `TheAppError`.
- `shared/ui/`: componentes shadcn-vue.
- `shared/composables/`: lógica reativa compartilhada, como o cliente HTTP `useFetch`.
- `shared/plugins/i18n/`: configuração e mensagens de tradução.
- `shared/router/`: criação do roteador e rota inicial.
- `shared/stores/`: estado global de cliente; `counter.ts` é um exemplo opcional.
- `shared/env.ts`: validação das variáveis de ambiente.
- `shared/globals.ts`: registro do i18n, das features e do roteador.

Comece pelo [guia de features](./features/README.md): ele explica o fluxo da Demo, como registrar sua primeira funcionalidade e quando adicionar novas camadas.
