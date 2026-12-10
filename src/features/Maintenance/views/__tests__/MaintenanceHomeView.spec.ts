import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { describe, expect, it } from 'vite-plus/test'
import { auditTestIds, getByTestId, getAllByTestId } from '@/test-utils/selectors'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import { commandGroups, maintenanceSteps, maintenancePractices } from '../../data/commands'
import { learningExamples } from '../../data/examples'
import { installationSteps } from '../../data/installation'
import MaintenanceHomeView from '../MaintenanceHomeView.vue'

const messages = { 'pt-BR': ptBR, en, es }

describe('MaintenanceHomeView', () => {
  it.each(['pt-BR', 'en', 'es'] as const)('documenta os comandos e a rotina em %s', (locale) => {
    const i18n = createI18n({ legacy: false, locale, messages })
    const wrapper = mount(MaintenanceHomeView, { global: { plugins: [i18n] } })
    const root = wrapper.element
    expect(
      getAllByTestId(/^vue-orbit-maintenance-install-(bun|viteplus)$/, root).map((step) =>
        step.attributes('data-testid'),
      ),
    ).toEqual(['vue-orbit-maintenance-install-bun', 'vue-orbit-maintenance-install-viteplus'])
    for (const step of installationSteps) {
      const section = getByTestId(`vue-orbit-maintenance-install-${step.id}`, root)
      for (const command of [step.unix, step.windows, step.verify])
        expect(section.text()).toContain(command)
      expect(section.text()).toContain(
        i18n.global.t(`maintenance.installation.steps.${step.id}.description`),
      )
      expect(
        getByTestId(`vue-orbit-maintenance-install-docs-${step.id}`, root).attributes('href'),
      ).toBe(step.docs)
    }
    expect(getByTestId('vue-orbit-maintenance-setup', root).text()).toContain(
      'cp .env.example .env',
    )
    for (const example of learningExamples) {
      const content = getByTestId(`vue-orbit-maintenance-example-${example.id}`, root).text()
      expect(content).toContain(example.code)
      expect(content).toContain(example.path)
      expect(content).toContain(
        i18n.global.t(`maintenance.learning.examples.${example.id}.description`),
      )
    }
    expect(getByTestId('vue-orbit-maintenance-title', root).text()).toBe(
      messages[locale].maintenance.title,
    )
    for (const group of commandGroups) {
      const section = getByTestId(`vue-orbit-maintenance-group-${group.id}`, root)
      expect(section.attributes('open')).toBe(group.id === 'development' ? '' : undefined)
      expect(getByTestId(`vue-orbit-maintenance-toggle-${group.id}`, root).text()).toBe(
        i18n.global.t(`maintenance.groups.${group.id}`),
      )
      for (const item of group.commands) {
        const content = getByTestId(`vue-orbit-maintenance-command-${item.id}`, root).text()
        expect(content).toContain(item.command)
        expect(i18n.global.te(`maintenance.commands.${item.id}`, locale)).toBe(true)
        expect(content).toContain(i18n.global.t(`maintenance.commands.${item.id}`))
      }
    }
    for (const step of maintenanceSteps) {
      expect(getByTestId(`vue-orbit-maintenance-step-${step}`, root).text()).toContain(
        i18n.global.t(`maintenance.steps.${step}.description`),
      )
    }
    for (const practice of maintenancePractices) {
      expect(getByTestId(`vue-orbit-maintenance-practice-${practice}`, root).text()).toContain(
        i18n.global.t(`maintenance.practices.${practice}.description`),
      )
    }
    expect(getByTestId('vue-orbit-maintenance-page', root).text()).not.toContain('maintenance.')
    auditTestIds(root)
    wrapper.unmount()
  })
})
