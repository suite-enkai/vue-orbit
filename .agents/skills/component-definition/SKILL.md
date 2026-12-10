---
name: component-definition
description: Create or review Vue components following feature boundaries, exports, and local conventions. Use to choose a component name, location, and structure.
---

# Component definition

Read AGENTS.md and similar components. Prioritize existing shadcn-vue components in src/shared/ui before creating another implementation.

- Global components belong in src/shared/components; feature-specific components belong in src/features/<Feature>/components. A feature must not import another feature's internal components.
- Follow the per-component folder convention with <ComponentName>.vue and an index.ts named export where established in that area. Use existing aliases and aggregators.
- Base identifies generic reusable building blocks and The identifies unique elements. Apply these prefixes where compatible with the area; preserve existing names such as AppFooter and shadcn-vue components.
- Keep props, emits, slots, and responsibilities explicit. Add layers only when needed and use existing Tailwind utilities and tokens.
- Translate the interface into all three languages. Register stable, unique selectors in TAGS.md, including instance identifiers for repeated components.
- Verify public contracts and observable states with appropriate tests, and review the affected interface.
