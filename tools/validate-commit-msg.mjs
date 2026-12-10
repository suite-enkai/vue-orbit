import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const CONVENTIONAL_COMMIT_TYPES = [
  'feat',
  'fix',
  'docs',
  'style',
  'refactor',
  'perf',
  'test',
  'build',
  'ci',
  'chore',
  'revert',
]

const CONVENTIONAL_HEADER = new RegExp(
  `^(${CONVENTIONAL_COMMIT_TYPES.join('|')})(\\([a-z0-9][a-z0-9._/-]*\\))?(!)?: \\S.*$`,
)

const ALLOWED_GIT_GENERATED = [/^Merge\b/, /^Revert ".+"/, /^(fixup|squash|amend)! .+/]

/**
 * Extrai a primeira linha efetiva da mensagem de commit, ignorando comentários
 * iniciados por `#` e tudo o que estiver abaixo da linha de corte do Git (`>8`).
 */
export function extractCommitHeader(rawMessage) {
  const lines = rawMessage.replace(/\r\n/g, '\n').split('\n')
  for (const line of lines) {
    if (/^#\s*-+\s*>8\s*-+/.test(line)) break
    if (line.startsWith('#')) continue
    const trimmed = line.trim()
    if (trimmed.length > 0) return trimmed
  }
  return ''
}

export function validateCommitMessage(rawMessage) {
  const header = extractCommitHeader(rawMessage)
  if (!header) {
    return { valid: false, header, reason: 'A mensagem de commit não pode estar vazia.' }
  }
  if (ALLOWED_GIT_GENERATED.some((pattern) => pattern.test(header))) {
    return { valid: true, header }
  }
  if (CONVENTIONAL_HEADER.test(header)) {
    return { valid: true, header }
  }
  return {
    valid: false,
    header,
    reason: 'O título do commit não segue o padrão Conventional Commits.',
  }
}

export function formatValidationError(result) {
  return [
    `[commit-msg] ${result.reason}`,
    result.header ? `  Recebido: ${result.header}` : null,
    '  Esperado: <tipo>(<escopo opcional>)<! opcional>: <descrição>',
    `  Tipos válidos: ${CONVENTIONAL_COMMIT_TYPES.join(', ')}`,
    '  Exemplos:',
    '    feat(demo): adicionar sequenciação de animações',
    '    fix: corrigir filtro de período no dashboard',
    '    feat!: alterar estrutura de rotas da aplicação',
  ]
    .filter(Boolean)
    .join('\n')
}

export function runCli(filePath = process.argv[2], logError = console.error) {
  if (!filePath) {
    logError('[commit-msg] Caminho do arquivo de mensagem de commit não informado.')
    return 1
  }
  const content = readFileSync(filePath, 'utf8')
  const result = validateCommitMessage(content)
  if (!result.valid) {
    logError(formatValidationError(result))
    return 1
  }
  return 0
}

const currentFile = fileURLToPath(import.meta.url)
if (process.argv[1] && resolve(process.argv[1]) === currentFile) {
  process.exit(runCli())
}
