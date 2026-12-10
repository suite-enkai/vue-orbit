# Vue Orbit — base para aplicações Vue

<img src="./src/assets/logo.svg" width="96" alt="Vue Orbit">

O **Vue Orbit** é um projeto aberto da **Suite enkai**, criado por **Eduardo R. Cunha** como contribuição à comunidade. Sua proposta é acelerar a criação de projetos front-end de forma rápida e moderna, oferecendo uma base pronta para estudar, adaptar e evoluir.

Conheça a Suite enkai e o trabalho do autor em [enkai.cc](https://enkai.cc).

Use este repositório como ponto de partida para um produto Vue com TypeScript. Rotas, traduções, temas, componentes de interface, consultas de API, mocks e testes já estão conectados. O dashboard de RH é uma **demonstração dos padrões**, com dados fictícios; substitua-o pelo domínio da sua aplicação.

## 1. Execute pela primeira vez

### 1.1. Instale o Bun

[Bun](https://bun.sh/) é um runtime JavaScript e gerenciador de pacotes. Esta base usa seu gerenciador para instalar dependências e manter o arquivo `bun.lock`.

No macOS ou Linux (Bash):

```sh
curl -fsSL https://bun.sh/install | bash
```

No Windows (PowerShell):

```powershell
powershell -c "irm bun.sh/install.ps1|iex"
```

Escolha somente o comando do seu sistema. No Linux, tenha `unzip` instalado. Abra um novo terminal e confirme:

```sh
bun --version
```

Consulte a [instalação oficial do Bun](https://bun.sh/docs/installation) para requisitos e ajuste do PATH caso `bun` não seja encontrado.

### 1.2. Instale a CLI global Vite+

A CLI disponibiliza `vp`, que reúne desenvolvimento, build, testes e checagens. Esta sequência prepara a base; o instalador do Vite+ é independente e não exige Bun ou Node previamente instalados.

No macOS ou Linux (Bash):

```sh
curl -fsSL https://vite.plus | bash
```

No Windows (PowerShell):

```powershell
irm https://vite.plus/ps1 | iex
```

Abra um novo terminal após instalar e confirme:

```sh
vp --version
vp help
```

Veja a [documentação da CLI global Vite+](https://viteplus.dev/guide/global-cli). O pacote local `vite-plus` já está declarado nesta base; não é necessário adicioná-lo novamente.

### 1.3. Execute o projeto

Abra o terminal na raiz do repositório. O projeto declara Node `^22.18.0 || >=24.12.0` e Bun `1.4.4`; `vp` resolve o ambiente conforme sua configuração. Se houver problema, execute `vp env doctor`.

```sh
vp install
cp .env.example .env
vp dev
```

Copie o arquivo de ambiente somente na primeira configuração; preserve um `.env` existente. Abra a URL exibida no terminal (normalmente `http://localhost:5173`). Com `VITE_MOCKS=true`, a Demo funciona **sem backend** no desenvolvimento.

Você deverá conseguir abrir a Demo e ver os indicadores, pesquisar candidatos e abrir um perfil. Na página **Comandos e manutenção**, o mesmo passo a passo Bun → CLI Vite+ aparece antes da primeira execução. Há também uma introdução com trechos de código, referências de arquivos e comandos por tarefa.

| Página                        | O que aprender                                                               |
| ----------------------------- | ---------------------------------------------------------------------------- |
| Início (`/#/`)                | Objetivo da base e acesso ao guia.                                           |
| Demo (`/#/demo`)              | Consulta de API, estados da tela, filtros, tabela, diálogo e exportação CSV. |
| Manutenção (`/#/maintenance`) | Como os padrões se conectam e como desenvolver, testar e compilar.           |
| Pacotes (`/#/packages`)       | O que é cada dependência e para que ela serve nesta aplicação.               |
| Sobre (`/#/about`)            | Organização, design system e contexto para desenvolver na base.              |
| Agente (`/#/agent`)           | Instruções personalizáveis e skills reutilizáveis para agentes de front-end. |

## 2. Entenda onde alterar

```text
src/
├── main.ts                # Aguarda mocks; instala Pinia, Colada e globals
├── features/
│   ├── index.ts           # Registro explícito das features
│   ├── Demo/              # Exemplo de funcionalidade com dados remotos
│   ├── Maintenance/       # Guia de uso e comandos
│   ├── About/             # Apresentação da base
│   ├── Agent/             # Configurações e instruções de skills do agente
│   └── Packages/          # Catálogo e responsabilidades das dependências
├── mocks/                 # Handlers MSW e dados fictícios por feature
├── assets/style.css       # Tailwind e tokens de tema
└── shared/
    ├── App.vue            # Estrutura e links do menu
    ├── globals.ts         # Instala i18n, registra features e instala o router
    ├── env.ts             # Valida o ambiente com Zod
    ├── views/             # Página inicial
    ├── components/        # Componentes globais da aplicação
    ├── ui/                # Componentes shadcn-vue editáveis
    ├── composables/       # HTTP e lógica reativa compartilhada
    ├── stores/            # Estado de cliente compartilhado (Pinia)
    ├── plugins/i18n/      # Textos pt-BR, en e es
    └── router/            # Router com hash e rotas globais
```

Uma **feature** reúne uma capacidade do produto, como Products, Orders ou Auth. Ela pode ter várias telas. Comece com `index.ts`, `router/` e `views/`; adicione camadas quando forem necessárias. Código exclusivo fica na feature; código realmente compartilhado fica em `shared`. Não importe uma feature dentro de outra.

| Preciso…                          | Onde começar                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| Criar uma tela e uma rota         | [Tutorial Products](./src/features/README.md).                                        |
| Buscar dados e tratar erros       | [Serviços e consultas](./src/shared/composables/README.md) e `Demo/services/demo.ts`. |
| Simular uma API                   | [Guia MSW](./src/mocks/README.md).                                                    |
| Escolher onde guardar estado      | [Guia Pinia](./src/shared/stores/README.md).                                          |
| Montar uma interface              | [Componentes shadcn-vue](./src/shared/ui/README.md).                                  |
| Trocar idioma ou adicionar textos | [Plugins e i18n](./src/shared/plugins/README.md).                                     |
| Configurar navegação              | [Roteamento](./src/shared/router/README.md).                                          |
| Escrever testes de navegador      | [Guia E2E](./e2e/README.md) e [registro de seletores](./TAGS.md).                     |

## 3. Crie sua primeira funcionalidade

Siga o [tutorial completo de Products](./src/features/README.md). Ele começa com uma página traduzida e uma rota, mostra um serviço validado por Zod, consulta com Pinia Colada e um handler MSW, e termina com os testes e a substituição da Demo.

Use a Demo como referência de implementação:

```text
Rota → View → useQuery (Colada) → Serviço → useFetch → API ou MSW
         ↓                          ↓
  loading / erro / vazio / dados   Zod valida o contrato
```

Escolha o recurso pelo tipo de responsabilidade:

- `ref` / `computed`: estado de uma tela e valores derivados, como filtros locais.
- Pinia: estado de cliente que várias telas precisam compartilhar.
- Pinia Colada: dados vindos da API, cache, consultas e novas tentativas.
- Zod: validação de dados externos em tempo de execução; TypeScript sozinho não valida respostas HTTP.
- MSW: API simulada durante o desenvolvimento; Playwright intercepta a API nos E2E.

A base não inclui login funcional, autorização ou backend. Os textos de login existentes são mensagens de exemplo, não uma implementação de autenticação. Tema e idioma são persistidos no localStorage; filtros e conclusões da Demo são locais. Adicione persistência e segurança conforme o produto.

## 4. Configure o ambiente e a API

O arquivo [`.env.example`](./.env.example) contém:

```env
VITE_BASE_URL=/
VITE_API_URL=/api
VITE_MOCKS=true
```

- `VITE_BASE_URL`: base do roteador com hash, por exemplo `/#/demo`.
- `VITE_API_URL`: prefixo que `useFetch('/products')` usa para chamar `/api/products`.
- `VITE_MOCKS`: inicia o MSW somente no desenvolvimento. Em produção, conecte uma API real; `vp preview` não habilita mocks.

As variáveis são validadas em `src/shared/env.ts`. Reinicie o servidor depois de alterá-las. Variáveis `VITE_` são expostas ao navegador; não guarde segredos nelas. Se usar uma API externa, configure seu CORS ou um proxy de desenvolvimento conforme o ambiente.

## 5. Valide sua alteração

Execute os comandos na raiz. `vp <comando>` usa uma ferramenta integrada; `vp run <script>` executa um script do projeto. Por exemplo, `vp run build` inclui checagem de tipos, enquanto `vp build` apenas compila.

| Comando              | Resultado esperado                                               |
| -------------------- | ---------------------------------------------------------------- |
| `vp install`         | Sincroniza dependências com o lockfile.                          |
| `vp dev`             | Inicia o servidor de desenvolvimento.                            |
| `vp check`           | Verifica formatação, lint e tipos configurados.                  |
| `vp check --fix`     | Aplica correções automáticas; revise o diff.                     |
| `vp test`            | Executa a suíte unitária.                                        |
| `vp test --coverage` | Mede cobertura V8 com o provedor já instalado.                   |
| `vp run type-check`  | Verifica tipos, incluindo arquivos `.vue`.                       |
| `vp run build`       | Verifica tipos e gera `dist/`.                                   |
| `vp preview`         | Serve o build localmente; requer build prévio e API para a Demo. |
| `vp run test:e2e`    | Executa os projetos Chromium, Firefox e WebKit.                  |
| `vp outdated`        | Consulta versões disponíveis sem atualizar os pacotes.           |

Antes dos E2E, instale os navegadores da versão atual do Playwright:

```sh
vp node node_modules/@playwright/test/cli.js install chromium firefox webkit
vp run test:e2e --project=chromium --project=webkit
```

O Playwright inicia o servidor configurado; mantenha a porta livre. Consulte os detalhes e a execução com preview em [e2e/README.md](./e2e/README.md).

Teste comportamento, erros e estados vazios; use `getByTestId()` nos fluxos. Cada seletor deve começar com `vue-orbit-`, ser único no documento e estar registrado em [TAGS.md](./TAGS.md). IDs de listas usam identificadores estáveis, sem depender do texto traduzido ou da posição.

### Verificações automáticas no Git

A base já inclui hooks gerenciados pelo Vite+. `vp install` executa o script
`prepare` (`vp config`), que instala o dispatcher neste clone, salvo se os hooks
estiverem desativados ou outro gerenciador já controlar a configuração.

- **Antes do commit (`pre-commit`):** `vp staged` verifica os arquivos preparados com `git add` em todas as branches; na `main`, executa também `vp run check:main-commit`. Checagem, unitários e build usam cache do Vite Task; os E2E sempre executam sem cache para preservar o sandbox dos navegadores, inclusive via `gcommit`.
- **Mensagem do commit (`commit-msg`):** valida o padrão Conventional Commits via `tools/validate-commit-msg.mjs` (sem dependências extras).
- **Antes do push (`pre-push`):** `vp test --run` executa a suíte unitária e, se passar,
  `vp run type-check` verifica os tipos. Uma falha bloqueia o envio.

### Versionamento automatizado (Release Please)

O repositório usa **Release Please** em `.github/workflows/release-please.yml`,
configurado por `release-please-config.json` e `.release-please-manifest.json`:

1. Cada push na `main` com commits Conventional Commits (`feat:`, `fix:`, `perf:`, `feat!:`, etc.) cria ou atualiza automaticamente um **Release PR**.
2. O PR atualiza `package.json`, `.release-please-manifest.json` e `CHANGELOG.md` conforme SemVer (enquanto em `0.x`, `feat:` incrementa patch e breaking changes incrementam minor; para promover para `1.0.0`, use um footer `Release-As: 1.0.0`).
3. Ao fazer merge do Release PR, o workflow cria a tag `v<versão>` e publica o **GitHub Release**.
4. Quando uma release é criada, o mesmo workflow chama `deploy-worker.yml` com a tag publicada e atualiza **https://vue-orbit.enkai.cc** após checks, testes e build.

> No GitHub, mantenha habilitada a opção **Allow GitHub Actions to create and approve pull requests** em _Settings → Actions → General → Workflow permissions_.

#### Como escrever mensagens de commit

O hook `.vite-hooks/commit-msg` exige o padrão **Conventional Commits**:

```text
<tipo>(<escopo opcional>)<! opcional>: <descrição curta no imperativo>

[corpo opcional explicando o contexto ou motivo da mudança]

[rodapé opcional, ex.: BREAKING CHANGE: ... ou Release-As: 1.0.0]
```

| Tipo       | Quando usar                                | Aparece no `CHANGELOG.md` | Impacto na versão (`0.x` / `1.0+`) |
| ---------- | ------------------------------------------ | ------------------------- | ---------------------------------- |
| `feat`     | Nova funcionalidade                        | Sim (**Novidades**)       | Patch / Minor                      |
| `fix`      | Correção de bug                            | Sim (**Correções**)       | Patch / Patch                      |
| `perf`     | Melhoria de performance                    | Sim (**Performance**)     | Patch / Patch                      |
| `revert`   | Reversão de um commit anterior             | Sim (**Reversões**)       | Patch / Patch                      |
| `refactor` | Refatoração sem alterar comportamento      | Sim (**Refatorações**)    | Sem bump                           |
| `docs`     | Alterações apenas em documentação          | Sim (**Documentação**)    | Sem bump                           |
| `test`     | Adição ou ajuste de testes                 | Não                       | Sem bump                           |
| `style`    | Formatação/estilo sem alterar lógica       | Não                       | Sem bump                           |
| `build`    | Sistema de build ou dependências           | Não                       | Sem bump                           |
| `ci`       | Workflows e automações de CI               | Não                       | Sem bump                           |
| `chore`    | Tarefas de manutenção e configuração geral | Não                       | Sem bump                           |

Regras principais:

- Use sempre o **tipo em minúsculas** e um espaço após `:`.
- O **escopo** é opcional e deve usar apenas minúsculas, números, `.`, `_`, `/` ou `-` (ex.: `demo`, `hooks`, `ui/card`).
- Para **breaking changes**, adicione `!` antes de `:` (`feat!: ...` ou `feat(demo)!: ...`) e/ou inclua o rodapé `BREAKING CHANGE: <descrição>` (incrementa minor em `0.x` e major em `1.0+`).
- Mensagens geradas automaticamente pelo Git (`Merge ...`, `Revert "..."`, `fixup!`, `squash!`, `amend!`) são aceitas automaticamente.

Exemplos válidos:

```text
feat(demo): adicionar sequenciação de animações nos cards
fix: corrigir filtro de período no dashboard
docs(hooks): documentar validação de commit-msg
feat(router)!: remover rota legada de manutenção
```

Exemplos rejeitados pelo hook:

```text
### Resumo da alteração        (sem tipo Conventional Commits)
Feat: nova tela                (tipo em maiúscula)
feat(Demo): nova tela          (escopo em maiúscula)
feat:sem espaço após os pontos (falta espaço após :)
atualizar arquivos             (sem tipo)
```

Confira a instalação com `vp hooks status`. Para executar a sequência do push
sem enviar alterações, use `sh .vite-hooks/pre-push`. O hook verifica o checkout
atual, inclusive alterações não commitadas. Cobertura, build e E2E continuam na
validação completa; hooks locais não substituem as verificações da CI.

Veja o [guia dos hooks](./.vite-hooks/README.md) para ativação, diagnóstico,
tratamento de falhas e personalização da política da equipe.

## 6. Adapte para seu produto

1. Crie e registre suas features seguindo o tutorial.
2. Troque nome, logo, textos, cores e links. Use i18n para textos visíveis nos três idiomas.
3. Substitua os mocks pela API do produto e configure o ambiente de produção.
4. Remova a Demo e, se desejar, Sobre e Manutenção seguindo o [checklist de remoção](./src/features/README.md#substituir-os-exemplos-pelo-seu-produto).
5. Atualize os testes, o catálogo da página Pacotes, os READMEs e TAGS.md junto com as alterações.

Vue e seus overrides estão no canal `rc`; Vite é um alias do core usado pelo Vite+. Preserve esses vínculos ao atualizar a toolchain. O [AGENTS.md](./AGENTS.md) registra as convenções de contribuição.

## Se algo não funcionar

| Sintoma                             | Verificação                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| `vp` não encontrado                 | Instale a CLI Vite+ e confira o PATH; depois execute `vp env doctor`.                            |
| Erro de variáveis de ambiente       | Confira `.env`, especialmente `VITE_API_URL`, e reinicie o servidor.                             |
| Demo sem dados no desenvolvimento   | Confira `VITE_MOCKS=true` e `public/mockServiceWorker.js`; veja o guia MSW.                      |
| Demo sem dados no preview           | Produção não inicia MSW. Disponibilize a API ou use os E2E com respostas simuladas.              |
| Porta em uso nos E2E                | Pare apenas o seu servidor nessa porta, ou use o modo CI com preview em 4173.                    |
| Navegador Playwright não encontrado | Reinstale os navegadores após atualizar `@playwright/test`.                                      |
| Falha de catálogo de dependências   | Atualize `src/features/Packages/data/packages.ts` e suas traduções ao adicionar/remover pacotes. |

## Animações com Motion para Vue

A base integra `motion-v`. Veja o exemplo “Anime com intenção” em **Comandos e
manutenção** e o [guia com padrões e critérios](src/shared/composables/README.md#animações-com-motion-para-vue).
`App.vue` configura MotionConfig; `useAppMotion` centraliza entradas de 240 ms,
resposta discreta dos cards e preferência por movimento reduzido. O catálogo em
Pacotes explica o papel da biblioteca. Para adicionar a dependência em outro
projeto Vite+, use `vp add motion-v`; ela já está instalada nesta base.

## Skills do agente de front-end

A página **Agente** apresenta as configurações que você pode personalizar e oito
skills de front-end: `code-review`, `release-checklist`, `vue-packages`,
`component-definition`, `color-mode`, `tailwind-styling`, `component-unit-tests` e
`screen-e2e-tests`.

Os arquivos ficam em `.agents/skills/<nome>/SKILL.md`, com nome, descrição e
instruções em inglês. O conteúdo mostrado, copiado e baixado pela página vem
desses mesmos arquivos. As skills seguem Vite+, shadcn-vue, TAGS.md e o Release
Please desta base. Use-as com um agente compatível com `SKILL.md` e personalize
seus critérios conforme o projeto.

## Contribua com o projeto

O Vue Orbit é aberto à comunidade. Compartilhe dúvidas, sugestões e problemas nas [issues](https://github.com/suite-enkai/vue-orbit/issues) ou envie um pull request com melhorias no código, nos exemplos ou na documentação. Antes de contribuir, consulte as convenções do [AGENTS.md](./AGENTS.md) e execute as verificações descritas neste README.

O projeto é distribuído sob a [licença MIT](./LICENSE), que permite usar, modificar e distribuir a base, inclusive em projetos comerciais, respeitando os termos da licença.

## Publicação no Cloudflare Workers

A aplicação é publicada em **https://vue-orbit.enkai.cc** como um Worker de
assets estáticos. `cloudflare.config.ts` define o nome `vue-orbit`, a conta,
o domínio e a observabilidade. O roteador continua usando URLs com hash,
como `/#/about`; arquivos e endpoints desconhecidos retornam 404.

### Compartilhamento em redes sociais

O `index.html` inclui descrição, URL canônica, Open Graph e cartão do X/Twitter
com imagem grande. As tags ficam no HTML inicial para leitores de links que não
executam JavaScript. A thumbnail está em `public/images/vue-orbit-social.jpg`
(1200 × 630 px), criada com geração de imagem por IA e exportada em JPEG.
As rotas com hash compartilham a mesma apresentação do projeto.
Ao adaptar a base para outro domínio, atualize a URL canônica, `og:url` e as URLs
absolutas da imagem no `index.html`, além dos textos e da própria thumbnail.
Esses recursos ficam disponíveis no domínio público após o deploy.

```sh
# Autenticar a CLI local para as próximas publicações
vp exec cf auth login

# Gerar o build de produção e o snapshot fictício da Demo
vp run build:worker

# Validar a publicação sem enviar arquivos ou mudar tráfego
vp run deploy:check

# Regerar o build e publicar no domínio configurado
vp run deploy
```

`build:worker` fixa `VITE_BASE_URL=/`, `VITE_API_URL=/api` e `VITE_MOCKS=false`.
Depois do build, `tools/prepare-worker-assets.ts` valida o catálogo fictício
existente com Zod e gera `/api/demo/dashboard` como um asset JSON público.
Assim, a aba Business funciona na demonstração hospedada sem MSW ou backend
de RH. O arquivo não contém dados pessoais reais; as operações da Demo
continuam demonstrativas. Para um produto real, substitua esse snapshot por
uma API própria e ajuste a URL no build.

`public/_headers` define JSON para o snapshot e cache longo para assets com
hash. `dist/` e `.cloudflare/` são gerados e ignorados pelo Git. Não coloque
segredos em variáveis `VITE_*`: elas são incorporadas ao código público.

A primeira publicação pode ser feita pela conexão Cloudflare do Codex usando
o upload direto de assets e a associação do domínio. As publicações pela CLI
usam o mesmo `cloudflare.config.ts`; em CI, configure `CLOUDFLARE_API_TOKEN`
como segredo com permissões de Workers e do domínio, sem gravá-lo no repositório.

As imagens das abas Games e Cinema são servidas de `public/images`, incluindo
capas, banners e cartazes. Os 15 arquivos são compartilhados entre listas e
detalhes; suas origens estão registradas em `public/images/sources.json`.
As abas da Demo não abrem sites externos. Os links institucionais e de
documentação nas demais páginas continuam disponíveis.

### Deploy automático por versão

O job `deploy` de `release-please.yml` roda somente quando `release_created`
é `true`. Ele chama o workflow reutilizável `deploy-worker.yml` com a tag
exata da release. Assim, o deploy funciona com o GITHUB_TOKEN padrão do Release
Please, sem depender de um segundo workflow disparado pelo evento release.
Um push normal que apenas atualiza o Release PR não publica o site.

Para habilitar no GitHub:

1. Envie os arquivos do projeto, incluindo `.github/workflows`, `bun.lock`,
   `cloudflare.config.ts`, `public/images` e `tools/prepare-worker-assets.ts`,
   para a branch `main` do repositório `suite-enkai/vue-orbit`.
2. Em **Settings → Secrets and variables → Actions**, crie o secret
   `CLOUDFLARE_API_TOKEN` para a conta configurada em `cloudflare.config.ts`.
   Use um token de deploy do Workers com Workers Scripts: Edit, Account
   Settings: Read na conta e Zone: Read restrito à zona enkai.cc.
   Se adicionar rotas ao Worker no futuro, inclua Workers Routes: Edit
   para essa zona. Nunca coloque o valor do token em um arquivo versionado.
3. Mantenha habilitada a criação de PRs pelo GitHub Actions, conforme a seção
   de Release Please. O workflow usa o ambiente `production`; regras de
   aprovação configuradas nesse ambiente serão respeitadas.

Cada deploy faz checkout da tag, confere a versão de package.json, executa
`vp check`, testes com cobertura, `build:worker` e `deploy:check`, e publica
exatamente o build validado. O token só é disponibilizado aos passos de
verificação da credencial e publicação. As publicações são serializadas para
não interromper um deploy em andamento.

Para repetir um deploy ou voltar a uma versão publicada, abra **Actions →
Deploy Vue Orbit → Run workflow** e informe a tag, como `v0.0.2`. A versão
escolhida precisa conter os scripts de deploy e cloudflare.config.ts; nenhuma tag ou versão
é criada pelo deploy. O envio por CLI continua disponível com `vp run deploy`.
