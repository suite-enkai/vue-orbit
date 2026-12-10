import { DOMWrapper } from '@vue/test-utils'
import { expect } from 'vite-plus/test'

function taggedElements(root: ParentNode): Element[] {
  const descendants = Array.from(root.querySelectorAll('[data-testid]'))
  return root instanceof Element && root.hasAttribute('data-testid')
    ? [root, ...descendants]
    : descendants
}

export function queryByTestId(id: string, root: ParentNode = document) {
  const matches = taggedElements(root).filter(
    (element) => element.getAttribute('data-testid') === id,
  )
  if (matches.length > 1) {
    throw new Error(`Tag de teste duplicada: "${id}" — encontrados ${matches.length} elementos.`)
  }
  return matches[0] ? new DOMWrapper(matches[0]) : null
}

export function getByTestId(id: string, root: ParentNode = document) {
  const match = queryByTestId(id, root)
  if (!match) throw new Error(`Tag de teste ausente: "${id}" — encontrado 0 elementos.`)
  return match
}

export function getAllByTestId(pattern: RegExp, root: ParentNode = document) {
  const ids = taggedElements(root)
    .map((element) => element.getAttribute('data-testid')!)
    .filter((id) => {
      pattern.lastIndex = 0
      return pattern.test(id)
    })
  return ids.map((id) => getByTestId(id, root))
}

export function auditTestIds(root: ParentNode = document) {
  const ids = taggedElements(root).map((element) => element.getAttribute('data-testid')!)
  expect(ids.length).toBeGreaterThan(0)
  expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
  for (const id of ids) getByTestId(id, root)
}
