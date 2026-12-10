import { mount, flushPromises } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { auditTestIds, getByTestId } from '@/test-utils/selectors'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import { skills, projectSettings } from '../../data/agent'
import AgentHomeView from '../AgentHomeView.vue'

const messages = { 'pt-BR': ptBR, en, es }

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('AgentHomeView', () => {
  it.each(['pt-BR', 'en', 'es'] as const)(
    'apresenta configurações e instruções completas em %s',
    async (locale) => {
      const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
      vi.stubGlobal('navigator', { clipboard: { writeText } })
      const wrapper = mount(AgentHomeView, {
        global: { plugins: [createI18n({ legacy: false, locale, messages })] },
      })
      const root = wrapper.element
      expect(getByTestId('vue-orbit-agent-title', root).text()).toBe(messages[locale].agent.title)
      for (const setting of projectSettings) {
        expect(getByTestId(`vue-orbit-agent-project-${setting.id}`, root).text()).toContain(
          messages[locale].agent.project[setting.id].description,
        )
      }
      expect(skills).toHaveLength(8)
      expect(wrapper.text()).not.toMatch(/harness|Mastra|core\/agents/i)
      for (const skill of skills) {
        expect(getByTestId(`vue-orbit-agent-skill-toggle-${skill.id}`, root).text()).toContain(
          messages[locale].agent.skills[skill.id].title,
        )
        expect(getByTestId(`vue-orbit-terminal-agent-skill-${skill.id}-content`, root).text()).toBe(
          skill.instructions.trim(),
        )
        const copy = getByTestId(`vue-orbit-terminal-agent-skill-${skill.id}-copy`, root)
        expect(copy.attributes('aria-label')).toContain(
          messages[locale].agent.skills[skill.id].title,
        )
        await copy.trigger('click')
        await flushPromises()
        expect(writeText).toHaveBeenLastCalledWith(skill.instructions)
        expect(getByTestId(`vue-orbit-terminal-agent-skill-${skill.id}-status`, root).text()).toBe(
          messages[locale].terminal.success,
        )
        expect(skill.instructions).toContain(`name: ${skill.id}`)
        const download = getByTestId(`vue-orbit-agent-skill-download-${skill.id}`, root)
        expect(download.attributes('href')).toBe(skill.url)
        expect(download.attributes('download')).toBe('SKILL.md')
      }
      expect(wrapper.text()).not.toContain('agent.skills.')
      expect(writeText).toHaveBeenCalledTimes(8)
      auditTestIds(root)
      wrapper.unmount()
    },
  )
})
