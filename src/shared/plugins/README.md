# Plugins e traduções

`shared/globals.ts` instala o i18n, registra as features e instala o router. Pinia e Pinia Colada são instaladas em `main.ts`, antes de `app.mount`. Coloque integrações globais aqui apenas quando a aplicação inteira precisar delas.

## Adicionar texto de interface

1. Escolha uma chave semântica, como `products.title`.
2. Adicione o mesmo conjunto de chaves nos três arquivos em `plugins/i18n/`.
3. No componente, use `const { t } = useI18n()` e `{{ t('products.title') }}`.

| Arquivo      | Locale registrado | Exemplo de valor |
| ------------ | ----------------- | ---------------- |
| `pt-BR.json` | `pt-BR`           | Produtos         |
| `en-US.json` | `en`              | Products         |
| `es-ES.json` | `es`              | Productos        |

Traduza também placeholders, mensagens de erro, estados vazios, rótulos acessíveis e títulos. Nomes de pessoas e valores recebidos da API são dados do domínio; não use esses textos como chaves de teste. Use `Intl.NumberFormat` e `Intl.DateTimeFormat` para números e datas, como na Demo.

O idioma inicial é português. `AppPreferences` permite trocar e persiste a preferência em `app.locale` no localStorage. `meta.title` das rotas é uma chave traduzida para o título da aba. Teste a troca sem sair da rota e a restauração após recarga.

Tema é controlado por `useTheme` e `AppPreferences`, com preferência em `theme.mode`; Sistema acompanha o dispositivo. Os tokens de cores ficam em `src/assets/style.css`. Esses comportamentos já têm exemplos de teste em `shared/components/__tests__/AppPreferences.spec.ts` e nos E2E.
