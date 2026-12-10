import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vite-plus/test'
import {
  CONVENTIONAL_COMMIT_TYPES,
  extractCommitHeader,
  formatValidationError,
  runCli,
  validateCommitMessage,
} from './validate-commit-msg.mjs'

describe('validate-commit-msg', () => {
  it.each([
    ['fix(hooks): executar validador com vpx', 0],
    ['mensagem fora do padrão', 1],
  ])('executa o hook com os binários locais no PATH: %s', (message, expectedStatus) => {
    const root = resolve(import.meta.dirname, '..')
    const dir = mkdtempSync(join(tmpdir(), 'vue-orbit-commit-hook-'))
    const messageFile = join(dir, 'commit message.txt')
    try {
      writeFileSync(messageFile, message, 'utf8')
      const result = spawnSync('sh', ['.vite-hooks/commit-msg', messageFile], {
        cwd: root,
        env: {
          ...process.env,
          PATH: `${join(root, 'node_modules', '.bin')}:${process.env.PATH}`,
        },
        encoding: 'utf8',
      })
      expect(result.error).toBeUndefined()
      expect(result.status).toBe(expectedStatus)
      expect(result.stderr).toBe(
        expectedStatus === 0 ? '' : `${formatValidationError(validateCommitMessage(message))}\n`,
      )
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it.each([
    'feat: adicionar versionamento automatizado',
    'feat(demo): adicionar sequenciação de animações',
    'fix(ui/card): ajustar borda no tema escuro',
    'feat!: alterar contrato público da rota',
    'refactor(hooks-git)!: simplificar pipeline de commit',
    'chore(release): 0.1.0',
    'docs: atualizar guia de manutenção\n\nCorpo detalhado da mudança.',
    "Merge branch 'main' into feat/release",
    'Merge pull request #12 from vue-orbit/release-please',
    'Revert "feat: adicionar botão de teste"',
    'fixup! feat(demo): adicionar animações',
    'squash! fix: corrigir filtro',
    'amend! docs: revisar README',
  ])('aceita mensagem válida: %s', (message) => {
    expect(validateCommitMessage(message).valid).toBe(true)
  })

  it.each([
    '',
    '   \n# Apenas comentários do Git\n',
    '### Summary of Changes',
    'Feat: tipo em maiúscula',
    'wip: tipo não permitido',
    'feat(Demo): escopo em maiúscula',
    'feat:sem espaço após dois pontos',
    'feat:   ',
    'atualizar arquivos',
  ])('rejeita mensagem inválida: %s', (message) => {
    const result = validateCommitMessage(message)
    expect(result.valid).toBe(false)
    expect(result.reason).toBeTruthy()
  })

  it('ignora comentários iniciais e linha de corte do Git', () => {
    const raw = [
      '# Comentário informativo',
      '',
      'fix(demo): corrigir ordem das animações',
      '# ------------------------ >8 ------------------------',
      'texto ignorado abaixo do corte',
    ].join('\n')
    expect(extractCommitHeader(raw)).toBe('fix(demo): corrigir ordem das animações')

    const onlyAfterScissor = [
      '# ------------------------ >8 ------------------------',
      'feat: abaixo do corte não conta',
    ].join('\n')
    expect(extractCommitHeader(onlyAfterScissor)).toBe('')
  })

  it('formata mensagem de erro orientada ao padrão esperado', () => {
    const invalid = validateCommitMessage('mensagem fora do padrão')
    const formatted = formatValidationError(invalid)
    expect(formatted).toContain('Recebido: mensagem fora do padrão')
    expect(formatted).toContain('Tipos válidos:')
    for (const type of CONVENTIONAL_COMMIT_TYPES) {
      expect(formatted).toContain(type)
    }

    const empty = validateCommitMessage('')
    expect(formatValidationError(empty)).not.toContain('Recebido:')
  })

  it('executa a CLI lendo o arquivo de mensagem e retornando o código adequado', () => {
    const dir = mkdtempSync(join(tmpdir(), 'vue-orbit-commit-msg-'))
    const logError = vi.fn()
    try {
      expect(runCli(undefined, logError)).toBe(1)
      expect(logError).toHaveBeenCalledWith(
        '[commit-msg] Caminho do arquivo de mensagem de commit não informado.',
      )

      const validFile = join(dir, 'COMMIT_EDITMSG_OK')
      writeFileSync(validFile, 'feat(release): adicionar release please\n', 'utf8')
      expect(runCli(validFile, logError)).toBe(0)

      const invalidFile = join(dir, 'COMMIT_EDITMSG_BAD')
      writeFileSync(invalidFile, 'mensagem fora do padrão\n', 'utf8')
      expect(runCli(invalidFile, logError)).toBe(1)
      expect(logError).toHaveBeenCalledTimes(2)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('executa automaticamente ao ser invocado como script principal', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'vue-orbit-commit-main-'))
    const validFile = join(dir, 'COMMIT_EDITMSG')
    writeFileSync(validFile, 'chore: teste de entrada cli\n', 'utf8')
    const originalArgv = process.argv
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => undefined)
    try {
      process.argv = [
        originalArgv[0],
        resolve(import.meta.dirname, 'validate-commit-msg.mjs'),
        validFile,
      ]
      vi.resetModules()
      await import('./validate-commit-msg.mjs')
      expect(exitSpy).toHaveBeenCalledWith(0)
    } finally {
      process.argv = originalArgv
      exitSpy.mockRestore()
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('mantém configuração do Release Please sincronizada com o validador e package.json', () => {
    const root = resolve(import.meta.dirname, '..')
    const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
    const manifest = JSON.parse(
      readFileSync(resolve(root, '.release-please-manifest.json'), 'utf8'),
    )
    const config = JSON.parse(readFileSync(resolve(root, 'release-please-config.json'), 'utf8'))

    expect(manifest['.']).toBe(pkg.version)

    const samplePrTitle = config['pull-request-title-pattern'].replace('${version}', '0.1.0')
    expect(validateCommitMessage(samplePrTitle).valid).toBe(true)

    const configuredTypes = config['changelog-sections'].map((section) => section.type)
    for (const type of configuredTypes) {
      expect(CONVENTIONAL_COMMIT_TYPES).toContain(type)
    }
  })
})
