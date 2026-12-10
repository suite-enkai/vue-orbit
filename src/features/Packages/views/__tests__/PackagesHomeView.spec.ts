import { auditTestIds, getByTestId, getAllByTestId } from '@/test-utils/selectors'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { describe, expect, it } from 'vite-plus/test'
import manifest from '../../../../../package.json'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import { testKey } from '@/shared/helpers/testKey'
import { packageGroups } from '../../data/packages'
import PackagesHomeView from '../PackagesHomeView.vue'

const messages = { 'pt-BR': ptBR, en, es }

function render(locale: keyof typeof messages = 'pt-BR') {
  const i18n = createI18n({ legacy: false, locale, messages })
  const wrapper = mount(PackagesHomeView, {
    global: {
      plugins: [i18n],
      stubs: { RouterLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } },
    },
  })
  return { wrapper, i18n }
}

describe('PackagesHomeView', () => {
  it('documenta todas as dependências diretas uma única vez', () => {
    const { wrapper } = render()
    const names = getAllByTestId(/^vue-orbit-packages-package-name-/, wrapper.element).map(
      (element) => element.text(),
    )
    const expected = [
      ...Object.keys(manifest.dependencies),
      ...Object.keys(manifest.devDependencies),
    ]
    expect([...names].sort()).toEqual(expected.sort())
    auditTestIds(wrapper.element)
    expect(new Set(names).size).toBe(names.length)
    expect(
      getAllByTestId(/^vue-orbit-packages-package-description-/, wrapper.element),
    ).toHaveLength(expected.length)
    expect(getAllByTestId(/^vue-orbit-packages-package-group-/, wrapper.element)).toHaveLength(
      packageGroups.length,
    )
    expect(
      getByTestId('vue-orbit-packages-package-group-application', wrapper.element).attributes(
        'open',
      ),
    ).toBeDefined()
  })

  it.each(['pt-BR', 'en', 'es'] as const)('traduz o conteúdo e cada pacote em %s', (locale) => {
    const { wrapper, i18n } = render(locale)
    expect(getByTestId('vue-orbit-packages-title', wrapper.element).text()).toBe(
      messages[locale].packages.title,
    )
    expect(getByTestId('vue-orbit-packages-page', wrapper.element).text()).not.toContain(
      'packages.',
    )
    for (const group of packageGroups) {
      for (const pkg of group.packages) {
        const key = `packages.packages.${pkg.key}`
        expect(i18n.global.te(key, locale)).toBe(true)
        expect(
          getByTestId(
            `vue-orbit-packages-package-description-${group.id}-${testKey(pkg.name)}`,
            wrapper.element,
          ).text(),
        ).toBe(i18n.global.t(key))
      }
    }
    expect(
      getAllByTestId(/^vue-orbit-packages-package-description-/, wrapper.element).every(
        (item) => item.text().length > 30,
      ),
    ).toBe(true)
  })
})
