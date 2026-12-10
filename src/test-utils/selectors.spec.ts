import { afterEach, beforeEach, expect, it } from 'vite-plus/test'
import { auditTestIds, getAllByTestId, getByTestId, queryByTestId } from './selectors'

let fixture: HTMLElement
beforeEach(() => {
  fixture = document.createElement('section')
  for (const suffix of ['root', 'item-a', 'item-b']) {
    const element = suffix === 'root' ? fixture : document.createElement('button')
    element.setAttribute('data-testid', `vue-orbit-selector-fixture-${suffix}`)
    if (element !== fixture) fixture.append(element)
  }
  document.body.append(fixture)
})
afterEach(() => fixture.remove())

it('encontra a raiz e itens por ID exato, inclusive ao consultar coleções', () => {
  expect(getByTestId('vue-orbit-selector-fixture-root', fixture).element).toBe(fixture)
  expect(
    getAllByTestId(/^vue-orbit-selector-fixture-item-/, fixture).map((item) =>
      item.attributes('data-testid'),
    ),
  ).toEqual(['vue-orbit-selector-fixture-item-a', 'vue-orbit-selector-fixture-item-b'])
  auditTestIds(fixture)
})

it('identifica a tag ausente na mensagem de falha e permite verificar ausência', () => {
  expect(queryByTestId('vue-orbit-selector-fixture-missing', fixture)).toBeNull()
  expect(() => getByTestId('vue-orbit-selector-fixture-missing', fixture)).toThrow(
    'Tag de teste ausente: "vue-orbit-selector-fixture-missing" — encontrado 0 elementos.',
  )
})

it('rejeita duplicações nas consultas exatas, opcionais, coleções e auditoria', () => {
  fixture.append(getByTestId('vue-orbit-selector-fixture-item-a', fixture).element.cloneNode(true))
  const message =
    'Tag de teste duplicada: "vue-orbit-selector-fixture-item-a" — encontrados 2 elementos.'
  expect(() => getByTestId('vue-orbit-selector-fixture-item-a', fixture)).toThrow(message)
  expect(() => queryByTestId('vue-orbit-selector-fixture-item-a', fixture)).toThrow(message)
  expect(() => getAllByTestId(/^vue-orbit-selector-fixture-item-/, fixture)).toThrow(message)
  expect(() => auditTestIds(fixture)).toThrow(message)
})

it('respeita o escopo e permite reutilizar expressões globais sem perder itens', () => {
  const pattern = /^vue-orbit-selector-fixture-item-/g
  expect(getAllByTestId(pattern, fixture)).toHaveLength(2)
  expect(getAllByTestId(pattern, fixture)).toHaveLength(2)
  const item = getByTestId('vue-orbit-selector-fixture-item-a', fixture).element
  expect(queryByTestId('vue-orbit-selector-fixture-item-b', item)).toBeNull()
})
