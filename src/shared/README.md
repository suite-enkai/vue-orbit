# Código compartilhado

Use `shared` para responsabilidades comuns da aplicação. Código exclusivo de uma funcionalidade pertence à sua feature. O [tutorial Products](../features/README.md) mostra como compor ambos sem importar uma feature dentro de outra.

| Caminho         | Responsabilidade                                     | Quando alterar                                                    |
| --------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| `App.vue`       | Estrutura, menu e área das rotas.                    | Adicionar links ou mudar o shell global.                          |
| `globals.ts`    | Instalar i18n, registrar features e instalar router. | Integrar plugins globais. Não cria variáveis em window.           |
| `env.ts`        | Validar as variáveis de ambiente.                    | Adicionar configuração pública e documentá-la em `.env.example`.  |
| `components/`   | Componentes globais da aplicação.                    | Compartilhar comportamento entre áreas.                           |
| `ui/`           | Primitives shadcn-vue editáveis.                     | Compor interfaces; procure aqui antes de criar componentes novos. |
| `composables/`  | Cliente HTTP, tema e lógica reativa comum.           | Extrair uma responsabilidade compartilhada.                       |
| `helpers/`      | Registro de features e helpers como `testKey`.       | Funções sem interface.                                            |
| `plugins/i18n/` | Instalação e mensagens nos três idiomas.             | Acrescentar textos visíveis e acessíveis.                         |
| `router/`       | Router com hash e rota inicial.                      | Configuração global; rotas de negócio pertencem à feature.        |
| `stores/`       | Estado de cliente compartilhado.                     | Estado entre telas; use Colada para dados da API.                 |
| `views/`        | Telas globais, como Início.                          | Personalizar a apresentação da base para seu produto.             |

Consulte os READMEs das pastas para exemplos de HTTP, estado, traduções e roteamento. Evite abstrações compartilhadas antes de existir uma necessidade real. `counter.ts` é um exemplo opcional; não é requisito para criar uma feature.
