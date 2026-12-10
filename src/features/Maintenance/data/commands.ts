// IDs semânticos também identificam os grupos e comandos nos testes.
export const commandGroups = [
  {
    id: 'development',
    commands: [
      { id: 'install', command: 'vp install' },
      { id: 'dev', command: 'vp dev' },
      { id: 'script', command: 'vpx ./scripts/example.ts' },
    ],
  },
  {
    id: 'validation',
    commands: [
      { id: 'check', command: 'vp check' },
      { id: 'fix', command: 'vp check --fix' },
      { id: 'types', command: 'vp run type-check' },
      { id: 'unit', command: 'vp test --run' },
      { id: 'coverage', command: 'vp test --coverage' },
      { id: 'e2e', command: 'vp run test:e2e --project=chromium --project=webkit' },
    ],
  },
  {
    id: 'production',
    commands: [
      { id: 'build', command: 'vp run build' },
      { id: 'preview', command: 'vp preview' },
    ],
  },
  {
    id: 'diagnostics',
    commands: [
      { id: 'help', command: 'vp help' },
      { id: 'doctor', command: 'vp env doctor' },
      { id: 'toolchain', command: 'vp toolchain' },
      { id: 'why', command: 'vp why vue' },
    ],
  },
] as const

export const maintenanceSteps = ['sync', 'implement', 'verify', 'review'] as const
export const maintenancePractices = ['structure', 'interface', 'contracts', 'dependencies'] as const
