# Mocks de API

O MSW intercepta requisições HTTP no navegador durante o desenvolvimento. Ele inicia em `main.ts` quando `import.meta.env.DEV` e `VITE_MOCKS=true`. Não inicia em produção; o build também remove o worker da saída.

```text
mocks/
├── browser.ts       # Cria o worker
├── handlers.ts      # Reúne os handlers habilitados
└── demo/
    ├── data.ts      # Snapshot fictício de RH
    └── handlers.ts  # GET */demo/dashboard
```

A Demo chama `/demo/dashboard` pelo cliente compartilhado, que acrescenta `VITE_API_URL`. O handler usa `*/demo/dashboard` para aceitar o prefixo configurado e devolve o contrato de `features/Business/schemas/dashboard.ts`, com departamentos, resumos mensais, vagas, candidatos, entrevistas e onboarding após uma pequena latência para demonstrar carregamento.

Para uma nova feature:

1. Crie seus dados e handlers em `mocks/<feature>/`.
2. Faça o caminho corresponder à URL gerada pelo serviço.
3. Importe e inclua os handlers em `mocks/handlers.ts`.
4. Simule listas vazias e falhas nos testes para verificar todos os estados da tela.

Os testes unitários do serviço substituem `fetch`; os testes E2E interceptam requisições com Playwright e bloqueiam service workers. Assim, os testes não dependem da latência nem do estado dos mocks de desenvolvimento.

## Simular estados durante o desenvolvimento

No handler da feature, devolva um contrato vazio ou um erro HTTP para experimentar os estados da view. Para Products do tutorial:

```ts
http.get('*/products', () => HttpResponse.json([]))
http.get('*/products', () => HttpResponse.json({ message: 'Falha simulada' }, { status: 500 }))
```

Use **uma resposta por vez** para o mesmo endpoint, substituindo o handler normal. Importe `http` e `HttpResponse` de `msw`. Na Demo, o contrato vazio é um objeto com `departments`, `months`, `jobs`, `candidates`, `interviews` e `onboarding` como arrays vazios; devolver `[]` ao dashboard causa erro de contrato, não estado vazio.

Depois de atualizar o MSW, regenere o worker público e confira formatação e tipos:

```sh
vp node node_modules/msw/cli/index.js init public --save
vp fmt public/mockServiceWorker.js
vp check
```

O arquivo `public/mockServiceWorker.js` é gerado pelo MSW; não edite sua lógica manualmente. A inicialização em `main.ts` aguarda `worker.start` antes de montar Vue, evitando que a primeira consulta escape do mock. MSW 3 usa `onUnhandledFrame: 'bypass'` para requisições não simuladas seguirem à rede.

Se o worker não iniciar, confira `VITE_MOCKS=true`, reinicie o servidor e consulte o console do navegador. O worker precisa de um contexto seguro (localhost é aceito). Ao desabilitar mocks ou alternar ambientes, confira também registros antigos de service worker nas ferramentas do navegador.

## Skeletons e latência da Demo

`demo/handlers.ts` usa `DEMO_RESPONSE_DELAY_MS = 1200` antes da resposta fictícia,
para permitir ver os skeletons. Ajuste essa constante para mudar a demonstração.
O atraso pertence apenas ao MSW de desenvolvimento: não foi adicionado ao serviço
HTTP nem às respostas de produção. Recarregue a página para observar a primeira
consulta; ao voltar à rota, Pinia Colada pode reaproveitar dados em cache.
Os E2E mantêm a resposta pendente com Promise e a liberam explicitamente, sem
esperar pelo atraso fixo. Assim verificam skeleton → dados, erro e recuperação
de maneira determinística, com a API simulada.
