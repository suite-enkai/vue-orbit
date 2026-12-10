# Hooks Git da base

Os hooks executam verificações locais antes de concluir um commit ou enviar
alterações. O Vite+ gerencia essa integração; não é necessário instalar Husky.

## Preparar um clone

Na raiz do repositório:

```sh
vp install
vp hooks status
```

O script `prepare` do `package.json` executa `vp config` durante a instalação e
configura o dispatcher do Vite+. O status deve mostrar `Dispatcher: installed`,
`core.hooksPath: .vite-hooks/_` e os hooks `commit-msg`, `pre-commit` e `pre-push`.
Se houver outro gerenciador de hooks configurado, o Vite+ preserva essa
configuração; confira o status antes de migrar suas verificações.

Os comandos precisam estar disponíveis no ambiente do Git, inclusive ao usar
uma interface gráfica. Para problemas de PATH ou runtime, execute
`vp env doctor`. O `vp staged` desta versão requer Git >= 2.32.0 e Node
22.22.1+ na linha 22, ou Node 24.11.0+; respeite também o requisito de Node
declarado no `package.json` da base.

## O que executa automaticamente

| Evento       | Arquivo      | Verificação                                                                                 |
| ------------ | ------------ | ------------------------------------------------------------------------------------------- |
| `git commit` | `pre-commit` | `vp staged` em todas as branches e, na `main`, `vp run check:main-commit` sem env Git.      |
| `git commit` | `commit-msg` | Valida o título do commit no padrão Conventional Commits (`tools/validate-commit-msg.mjs`). |
| `git push`   | `pre-push`   | `vp test --run`, seguido de `vp run type-check`.                                            |

O pre-commit executa primeiro `vp staged` com `'*': 'vp check --fix'` nos
arquivos preparados com `git add`, preservando o contexto Git do commit. Se a
branch atual for `main`, o hook limpa as variáveis locais do Git
(`git rev-parse --local-env-vars`) e executa a task `vp run check:main-commit`
definida em `vite.config.ts` (`commit:check`, `commit:test`, `commit:build` e
`commit:e2e`). Checagem, unitários e build usam cache do Vite Task; os E2E
sempre executam sem cache para evitar que o rastreamento de arquivos seja
herdado pelos subprocessos dos navegadores e conflite com seu sandbox.
Isso também se aplica ao `gcommit`, que chama `git commit`. Em outras branches
ou em HEAD destacado, o hook encerra após o `vp staged`. Revise correções automáticas; se
houver falha, resolva o problema, confira o diff e tente o commit novamente.

O `commit-msg` executa `vpx ./tools/validate-commit-msg.mjs` para validar a
primeira linha efetiva da mensagem, aceitando o padrão Conventional Commits
(`<tipo>(<escopo opcional>)<! opcional>: <descrição>`) e mensagens geradas pelo
próprio Git (`Merge ...`, `Revert "..."`, `fixup!`, `squash!`, `amend!`). Isso
garante que os commits alimentem corretamente o versionamento automatizado do
Release Please.

Use `vpx` para executar o validador: o dispatcher prioriza `node_modules/.bin`
no PATH, e o `vp` local não oferece o subcomando `node`.

Tipos permitidos (sempre em minúsculas): `feat`, `fix`, `perf`, `revert`,
`refactor`, `docs`, `test`, `style`, `build`, `ci` e `chore`. Escopos opcionais
devem usar apenas minúsculas, números, `.`, `_`, `/` ou `-` (por exemplo:
`feat(demo): adicionar animações` ou `feat(api)!: alterar contrato`). Veja a
tabela completa de impacto no `CHANGELOG.md` e SemVer no [README da raiz](../README.md#como-escrever-mensagens-de-commit).

O pre-push executa toda a suíte unitária uma vez, sem modo de observação, e
depois verifica os tipos com `vue-tsc`. Os comandos são sequenciais e `set -e`
interrompe o hook na primeira falha. Se os testes falharem, a checagem de tipos
não inicia; uma falha em qualquer etapa bloqueia o push. Corrija o problema e
execute o push novamente.

As verificações completas (`check:main-commit` e `pre-push`) leem o checkout
atual, incluindo alterações locais ainda não commitadas; não criam um checkout
isolado. Uma alteração local também pode causar falha no hook. Os testes
unitários usam mocks: não comprovam integração com um backend real.

## Executar manualmente

```sh
# Verificações dos arquivos atualmente preparados para commit
vp staged

# Verificação completa exigida nos commits na branch main
vp run check:main-commit

# Mesma sequência do pre-push, sem enviar nada ao remoto
sh .vite-hooks/pre-push
```

`vp staged` precisa de arquivos no stage para verificar uma alteração. O hook
não substitui a validação completa: execute também `vp check`, cobertura,
build e E2E conforme a mudança. Ao configurar a CI do produto, mantenha essas
verificações no servidor; hooks locais podem ser desativados.

## Ativar e desativar neste clone

```sh
vp hooks status
vp hooks disable
vp hooks enable
```

A desativação é local e persiste nas próximas instalações. `vp hooks enable`
reativa o dispatcher. Nenhum desses comandos apaga os scripts da equipe.
Para ignorar os hooks em uma execução específica, existe
`VP_GIT_HOOKS=0 git push`; use conscientemente, pois isso pula as verificações
locais daquele comando e não corrige a causa de uma falha.

Versione `commit-msg`, `pre-commit`, `pre-push` e este README. Não edite nem versione o
conteúdo gerado em `.vite-hooks/_`: ele é recriado por `vp config` ou
`vp hooks enable`. Para alterar a política da equipe, edite os scripts desta
pasta; para as verificações por arquivo, edite `staged` em `vite.config.ts`.
