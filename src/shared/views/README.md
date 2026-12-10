# Views globais

Esta pasta contém telas que pertencem à aplicação como um todo, como `HomeView.vue`, a apresentação inicial do starter.

Telas próprias de uma funcionalidade ficam em `src/features/<Feature>/views/`. Por exemplo, `src/features/Business/views/BusinessHomeView.vue` coordena a consulta, os filtros e os painéis do dashboard de RH, e a Demo a apresenta na aba Business.

Views compõem componentes e coordenam dados. Extraia elementos visuais específicos para `features/<Feature>/components`; componentes usados em várias features podem ir para `shared/components`. Use i18n para os textos da interface.
