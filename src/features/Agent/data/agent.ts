import instructions0 from '../../../../.agents/skills/code-review/SKILL.md?raw'
import url0 from '../../../../.agents/skills/code-review/SKILL.md?url'
import instructions1 from '../../../../.agents/skills/release-checklist/SKILL.md?raw'
import url1 from '../../../../.agents/skills/release-checklist/SKILL.md?url'
import instructions2 from '../../../../.agents/skills/vue-packages/SKILL.md?raw'
import url2 from '../../../../.agents/skills/vue-packages/SKILL.md?url'
import instructions3 from '../../../../.agents/skills/component-definition/SKILL.md?raw'
import url3 from '../../../../.agents/skills/component-definition/SKILL.md?url'
import instructions4 from '../../../../.agents/skills/color-mode/SKILL.md?raw'
import url4 from '../../../../.agents/skills/color-mode/SKILL.md?url'
import instructions5 from '../../../../.agents/skills/tailwind-styling/SKILL.md?raw'
import url5 from '../../../../.agents/skills/tailwind-styling/SKILL.md?url'
import instructions6 from '../../../../.agents/skills/component-unit-tests/SKILL.md?raw'
import url6 from '../../../../.agents/skills/component-unit-tests/SKILL.md?url'
import instructions7 from '../../../../.agents/skills/screen-e2e-tests/SKILL.md?raw'
import url7 from '../../../../.agents/skills/screen-e2e-tests/SKILL.md?url'

export const skills = [
  { id: 'code-review', instructions: instructions0, url: url0 },
  { id: 'release-checklist', instructions: instructions1, url: url1 },
  { id: 'vue-packages', instructions: instructions2, url: url2 },
  { id: 'component-definition', instructions: instructions3, url: url3 },
  { id: 'color-mode', instructions: instructions4, url: url4 },
  { id: 'tailwind-styling', instructions: instructions5, url: url5 },
  { id: 'component-unit-tests', instructions: instructions6, url: url6 },
  { id: 'screen-e2e-tests', instructions: instructions7, url: url7 },
] as const

export const projectSettings = [
  { id: 'instructions', path: 'AGENTS.md · .agents/skills/<skill>/SKILL.md' },
  { id: 'components', path: 'src/shared/ui · src/shared/components · src/features' },
  { id: 'appearance', path: 'src/assets/style.css · src/shared/plugins/i18n' },
  { id: 'validation', path: 'vite.config.ts · vitest.config.ts · playwright.config.ts · TAGS.md' },
] as const
