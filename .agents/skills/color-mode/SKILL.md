---
name: color-mode
description: Implement and review colors, light and dark themes, and appearance controls in Vue interfaces. Use when changing colors, Tailwind classes, or visual components.
---

# Light and dark themes

Inspect src/assets/style.css, useTheme, and AppPreferences. Reuse the existing preference and persistence mechanism; a local change does not require another store or theme selector.

- Prioritize semantic pairs such as bg-background/text-foreground and bg-card/text-card-foreground. Tokens that already adapt do not need redundant dark classes.
- When using an explicit color, check foreground and background together in both themes, including borders, focus, placeholders, icons, charts, and images.
- Preserve visible focus and hover, selected, disabled, error, and loading states. Do not communicate state through color alone.
- When changing appearance controls, preserve light, dark, and system modes. A system change must not override an explicit preference; verify reload and persistence.
- Check the running interface in light and dark mode using Playwright through the CLI, including overlays. Inspect screenshots when the visual change warrants them, and close only sessions created for the task.
