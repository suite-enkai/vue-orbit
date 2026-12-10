// Instalação do ambiente, antes de executar os comandos na raiz do projeto.
// IDs públicos fixos para tradução e seletores; comandos dos instaladores oficiais.
export const installationSteps = [
  {
    id: 'bun',
    unix: 'curl -fsSL https://bun.sh/install | bash',
    windows: 'powershell -c "irm bun.sh/install.ps1|iex"',
    verify: 'bun --version',
    docs: 'https://bun.sh/docs/installation',
  },
  {
    id: 'viteplus',
    unix: 'curl -fsSL https://vite.plus | bash',
    windows: 'irm https://vite.plus/ps1 | iex',
    verify: 'vp --version\nvp help',
    docs: 'https://viteplus.dev/guide/global-cli',
  },
] as const
