---
name: tailwind-styling
description: Create, refactor, or review Vue styles using Tailwind utilities, tokens, and existing components. Use for layout, responsiveness, and appearance changes.
---

# Tailwind styling

Read the installed version, tokens in src/assets/style.css, and component conventions before styling. Reuse existing shadcn-vue variants and class helpers.

- Express layout, spacing, typography, colors, and states with supported utilities. Prefer tokens and evaluate arbitrary values and variants before writing CSS.
- Keep complete class names statically discoverable. Use explicit maps for finite choices; for runtime values, use CSS variables with stable utilities.
- Preserve classes whose names start with fixed and their associated rules, following the project convention. Do not convert or rename them during style refactors.
- Do not create style scoped classes, @apply rules, or inline styles to wrap what utilities can already express. Preserve necessary directives, tokens, base styles, and imports.
- Custom CSS is appropriate when the available capabilities cannot express the required behavior. Document the limitation and keep the exception minimal.
- Verify responsiveness, light/dark themes, and interaction states in the browser through the CLI. Preserve unrelated styles and report what was validated.
