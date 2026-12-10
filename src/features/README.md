# Sua primeira feature: Products

Uma feature representa uma capacidade do produto: Products pode listar, cadastrar e editar produtos; Orders pode reunir pedidos e entregas. Comece com uma tela simples e acrescente camadas quando houver necessidade. Este tutorial é um exemplo para copiar e adaptar; Products não vem registrada na aplicação.

Os caminhos abaixo são relativos à raiz do repositório. Execute primeiro o passo a passo do [README](../../README.md). A Demo em `/#/demo` compõe quatro features públicas: `Business` (PeopleOps / recursos humanos), `Dashboard` (CRM e indicadores), `Games` (vitrine de jogos) e `Cinema` (sessões e ingressos). Cada uma exporta sua tela pelo próprio `index.ts`; a Demo controla apenas as abas. Use Business como referência de consulta e estados de API, e Games como exemplo de catálogo local interativo.

## 1. Crie uma página

Crie `src/features/Products/views/ProductsHomeView.vue`:

```vue
<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'

const { t } = useI18n()
</script>

<template>
  <section data-testid="vue-orbit-products-page" class="space-y-6 py-8">
    <Card>
      <CardHeader>
        <CardTitle><h1>{{ t('products.title') }}</h1></CardTitle>
      </CardHeader>
      <CardContent>{{ t('products.description') }}</CardContent>
    </Card>
  </section>
</template>
```

Adicione a chave `products` **na raiz** dos três arquivos em `src/shared/plugins/i18n/`. Mescle com o conteúdo existente, sem substituir as outras traduções:

| Chave                  | pt-BR.json                             | en-US.json               | es-ES.json                           |
| ---------------------- | -------------------------------------- | ------------------------ | ------------------------------------ |
| `products.title`       | Produtos                               | Products                 | Productos                            |
| `products.description` | Catálogo do seu produto.               | Your product catalog.    | Catálogo de tu producto.             |
| `products.loading`     | Carregando produtos…                   | Loading products…        | Cargando productos…                  |
| `products.error`       | Não foi possível carregar os produtos. | Could not load products. | No se pudieron cargar los productos. |
| `products.retry`       | Tentar novamente                       | Try again                | Reintentar                           |
| `products.empty`       | Nenhum produto cadastrado.             | No products yet.         | No hay productos registrados.        |

Por exemplo, a entrada em português será um objeto `"products": { "title": "Produtos", ... }`. Os nomes de arquivo são `en-US.json` e `es-ES.json`, mas os códigos usados pelo i18n são `en` e `es`.

## 2. Registre a rota e a feature

Crie `src/features/Products/router/index.ts`:

```ts
import type { Router } from 'vue-router'

export default (router: Router): void => {
  router.addRoute({
    path: '/products',
    name: 'ProductsHomeView',
    component: () => import('../views/ProductsHomeView.vue'),
    meta: { title: 'products.title' },
  })
}
```

Crie `src/features/Products/index.ts`:

```ts
import router from './router'

export default { router }
```

Em `src/features/index.ts`, preserve as features existentes e acrescente Products:

```ts
import demo from './Demo'
import about from './About'
import maintenance from './Maintenance'
import products from './Products'

export default { demo, about, maintenance, products }
```

`shared/globals.ts` registra as rotas antes de instalar o roteador. Você não precisa alterar o roteador global para cada feature. Abra `/#/products`: a página deve mostrar “Produtos” e o título da aba deve acompanhar o idioma.

Se quiser um item no menu, adicione um `RouterLink` em `src/shared/components/AppMenubar/AppMenubar.vue`, seguindo o estilo dos links existentes:

```vue
<RouterLink data-testid="vue-orbit-navigation-products" to="/products">
  {{ t('products.title') }}
</RouterLink>
```

Registre os novos seletores em TAGS.md, com fonte e finalidade. Até aqui, você já tem uma feature funcional, sem API. Não é necessário criar um layout próprio: para várias telas com layout comum, use `ProductsFeature.vue` com `RouterView` e rotas filhas, seguindo a Demo.

## 3. Quando precisar de API, defina o contrato

Crie `src/features/Products/schemas/product.ts`:

```ts
import { z } from 'zod'

export const ProductSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
})
export const ProductsSchema = z.array(ProductSchema)
export type Product = z.infer<typeof ProductSchema>
```

O exemplo espera uma lista `[{ "id": "p1", "name": "Caderno" }]`. `id` é público, estável e único na coleção. O schema valida o formato de cada registro; a API e os mocks também devem garantir a unicidade dos IDs.

Crie `src/features/Products/services/products.ts`:

```ts
import { useFetch } from '@/shared/composables/useFetch'
import { ProductsSchema } from '../schemas/product'

export async function fetchProducts() {
  const { data, error } = await useFetch('/products').get().json<unknown>()
  if (error.value) throw error.value
  return ProductsSchema.parse(data.value)
}
```

Com `VITE_API_URL=/api`, a chamada será `GET /api/products`. O serviço devolve dados validados ou lança um erro que a consulta poderá apresentar. `.json<Product[]>()` sozinho declara um tipo; não verifica se a API cumpriu o contrato.

## 4. Simule o endpoint

Crie `src/mocks/products/handlers.ts`:

```ts
import { http, HttpResponse } from 'msw'

export const productsHandlers = [
  http.get('*/products', () => {
    return HttpResponse.json([
      { id: 'p1', name: 'Caderno' },
      { id: 'p2', name: 'Caneta' },
    ])
  }),
]
```

Acrescente o handler em `src/mocks/handlers.ts`, preservando os existentes:

```ts
import { demoHandlers } from './demo/handlers'
import { productsHandlers } from './products/handlers'

export const handlers = [...demoHandlers, ...productsHandlers]
```

Com `VITE_MOCKS=true`, o navegador recebe esses dados sem backend. Em produção, a API real deve responder ao mesmo contrato. Veja [mocks](../mocks/README.md) para simular erros ou listas vazias.

## 5. Conecte a view à consulta

Substitua a view do passo 1 por esta versão. O componente Button já existe em `shared/ui`; não é necessário criar um novo botão para a feature.

```vue
<script setup lang="ts">
import { useQuery } from '@pinia/colada'
import { useI18n } from 'vue-i18n'
import { Button } from '@/shared/ui/button'
import { testKey } from '@/shared/helpers/testKey'
import { fetchProducts } from '../services/products'

const { t } = useI18n()
const { data, error, isPending, refetch } = useQuery({
  key: ['products', 'list'],
  query: fetchProducts,
})
</script>

<template>
  <section data-testid="vue-orbit-products-page" class="space-y-6 py-8">
    <h1 class="text-3xl font-bold">{{ t('products.title') }}</h1>
    <p v-if="isPending" data-testid="vue-orbit-products-loading" role="status">
      {{ t('products.loading') }}
    </p>
    <div v-else-if="error" data-testid="vue-orbit-products-error" role="alert">
      <p>{{ t('products.error') }}</p>
      <Button data-testid="vue-orbit-products-retry" @click="refetch()">
        {{ t('products.retry') }}
      </Button>
    </div>
    <p v-else-if="!data?.length" data-testid="vue-orbit-products-empty">
      {{ t('products.empty') }}
    </p>
    <ul v-else data-testid="vue-orbit-products-list" class="space-y-2">
      <li
        v-for="product in data"
        :key="product.id"
        :data-testid="`vue-orbit-products-item-${testKey(product.id)}`"
        class="rounded-xl border p-4"
      >
        {{ product.name }}
      </li>
    </ul>
  </section>
</template>
```

Abra `/#/products`: você deve ver Caderno e Caneta. Alterne o idioma para conferir os rótulos; os nomes de produtos são dados da API, não traduções da interface.

A chave `['products', 'list']` identifica o cache remoto. Se o backend passar a receber filtros, inclua os valores reativos na chave, por exemplo `key: () => ['products', 'list', category.value]`, e use a mesma categoria no serviço. Não use uma chave fixa para respostas que mudam por categoria, conta ou usuário. Evite guardar uma segunda cópia dos dados remotos no Pinia.

Neste exemplo, uma falha mostra o estado de erro; se quiser preservar dados anteriores durante uma atualização, defina explicitamente esse comportamento na view. Para mutações, invalidação e paginação remota, consulte a API da versão instalada de Pinia Colada antes de ampliar o padrão.

## 6. Teste os estados e a navegação

Mantenha testes unitários em `__tests__/` junto ao código. Use o teste de serviço da Demo como referência para respostas válidas, falhas HTTP e dados inválidos. Use os testes de view da Demo como referência para primeira carga, erro, nova tentativa, vazio e sucesso.

Exemplo E2E em `e2e/products.spec.ts` (requer os passos anteriores):

```ts
import { test, expect } from '@playwright/test'

test('lista produtos usando uma API simulada', async ({ page }) => {
  await page.route('**/products', (route) =>
    route.fulfill({
      json: [
        { id: 'p1', name: 'Caderno' },
        { id: 'p2', name: 'Caneta' },
      ],
    }),
  )
  await page.goto('/#/products')
  await expect(page.getByTestId('vue-orbit-products-page')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-products-item-00700031')).toHaveText('Caderno')
  await expect(page.getByTestId('vue-orbit-products-item-00700032')).toHaveText('Caneta')
})
```

O E2E simula a API com Playwright; ele não comprova integração com um backend real. Acrescente cenários com resposta pendente controlada, HTTP 500, nova tentativa, lista vazia e erro de contrato. Confira roles, foco e teclado separadamente dos seletores.

Registre uma única vez cada declaração/padrão usado pela versão final da tela em [TAGS.md](../../TAGS.md):

- `vue-orbit-products-page`, `loading`, `error`, `retry`, `empty`, `list` (cada sufixo forma um ID completo).
- `vue-orbit-products-item-{testKey(product.id)}`: ID público único da API, codificado por `testKey`.
- `vue-orbit-navigation-products`, se criou o link.

Não mantenha as duas versões da view renderizadas ao mesmo tempo. Para um componente reutilizável, adote um escopo semântico por instância como os componentes da Demo; isso evita repetir IDs no documento e nos diálogos teleportados.

```sh
vp check
vp test
vp test --coverage
vp run type-check
vp run build
vp run test:e2e --project=chromium --project=webkit
```

## Onde colocar cada responsabilidade

| Pasta          | Responsabilidade                                           | Referência real                          |
| -------------- | ---------------------------------------------------------- | ---------------------------------------- |
| `views/`       | Coordenar consulta, estados e interações da tela.          | `Business/views/BusinessHomeView.vue`    |
| `components/`  | Partes de interface exclusivas da feature.                 | `Business/components/CandidateTable.vue` |
| `schemas/`     | Validar contratos externos e derivar tipos.                | `Business/schemas/dashboard.ts`          |
| `services/`    | Executar operações de API.                                 | `Business/services/demo.ts`              |
| `composables/` | Extrair lógica reativa e valores derivados.                | `Business/composables/useDashboard.ts`   |
| `stores/`      | Compartilhar estado de cliente entre telas da feature.     | Padrão em `shared/stores/counter.ts`     |
| `router/`      | Registrar rotas, layouts e regras de navegação da feature. | `Demo/router/index.ts`                   |

Não crie todas as pastas antecipadamente. Layout global fica em `shared/App.vue`; componentes globais em `shared/components`; primitives shadcn-vue em `shared/ui`. Extraia para `shared` quando houver uma responsabilidade comum real. Features não devem importar código umas das outras.

## Substituir os exemplos pelo seu produto

1. Crie suas features e registre-as em `src/features/index.ts`. Atualize os links em `shared/App.vue` e `shared/views/HomeView.vue`.
2. Remova `demo` do registro e apague `src/features/Demo/`, `src/features/Business/`, `src/features/Dashboard/`, `src/features/Games/`, `src/features/Cinema/` e `src/mocks/demo/`. Remova também `demoHandlers` de `src/mocks/handlers.ts`; se não houver handlers, use `export const handlers = []`.
3. Remova as mensagens `demo` e `dashboard` nos três idiomas, depois de conferir que nenhum componente restante as utiliza.
4. Atualize/remova os cenários da Demo em `e2e/vue.spec.ts` e `e2e/tags.spec.ts`, além dos testes unitários e seletores associados em TAGS.md. Não há `e2e/demo.spec.ts` nem `e2e/fixtures.ts` nesta base.
5. Sobre e Manutenção também são opcionais: remova registro, pastas, links, mensagens, testes e tags se não fizerem parte do produto. Se mantiver Manutenção, adapte os caminhos e exemplos que apontam para a Demo.
6. Personalize nome, logo e cores, atualize os READMEs e execute a validação completa. Mantenha somente as dependências necessárias; se mantiver a página Pacotes, sincronize seu catálogo com `package.json`.

O exemplo de onboarding da Demo mantém progresso local; exportação gera CSV no navegador; consultas são simuladas. Essas ações não implementam gravação no backend. Antes de aproveitar uma delas em produção, acrescente o contrato de persistência e os testes correspondentes.
