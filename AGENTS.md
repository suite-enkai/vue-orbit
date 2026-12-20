<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

<!--USED LIBRARIES-->

# Libraries used in the project

- [VueUse](https://vueuse.org/guide/)
- [Tailwindcss](https://tailwindcss.com/docs/installation/using-vite)
- [Shadcn Vue](https://www.shadcn-vue.com/docs/components)
- [Vue](https://vuejs.org/guide/quick-start.html)
- [Pinia](https://pinia.vuejs.org/core-concepts/)
- [Pinia Colada](https://pinia-colada.esm.dev/quick-start.html)
- [Icons](https://hugeicons.com/icons/stroke-rounded)
- [Vue I18n](https://vue-i18n.intlify.dev/guide/essentials/started.html)

<!--USED LIBRARIES-->

<!--RULES-->

## Rules for Using and Creating Components

- Before creating a new component, check whether a suitable shadcn-vue component already exists and prioritize using it.
- Avoid overriding shared component colors, typography, borders, radii, or dimensions in screens without a functional need. Prefer existing variants and sizes; document necessary exceptions in `DESIGN.md`.
- Always prioritize the project's styled components in `shared/ui` and `shared/components` over native visible controls, preserving the Vue Orbit design system and semantic theme tokens.
- For option dropdowns, always use `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, and `SelectItem` from `@/shared/ui/select`. Never create a visible dropdown with native `<select>`, `<option>`, or `<datalist>` elements. When changing a flow that contains a native dropdown, migrate it to the styled `Select` component.
- Preserve keyboard accessibility, accessible labels, focus behavior, and light/dark themes when using styled controls. Hidden native elements generated internally by component libraries for form integration are exempt from the visible-control rule.
- If no suitable shadcn-vue component exists and a new component is needed, follow the project's conventions and use Tailwind CSS.
- Global components should be placed in `shared/components`.
- Feature-specific components should be placed in `features/<feature>/components`.

<!--RULES-->

<!--TESTS RULES-->

# Test rules

- Always review the affected user flows before completing a change. Verify that their entry points, interactive controls, dialogs, inputs, and observable loading, empty, error, and success states have appropriate test selectors.
- Every application-owned test selector must use `data-testid="vue-orbit-<flow>-<element-or-action>"`. Use the exact `vue-orbit-` prefix and lowercase kebab-case. The `**` in `vue-orbit-**` represents a descriptive suffix; never include literal asterisks in an ID.
- Never repeat an exact test ID across different selector declarations or across simultaneously rendered elements. Uniqueness applies to the entire document, including Teleport content and multiple instances of the same component.
- For lists and reusable components, append a stable item or instance identifier to the base ID. Document the pattern and identifier source in `TAGS.md`. Do not use array positions, random values, translated labels, secrets, or raw private paths as identifiers. Ensure the identifier cannot collide for the supported data.
- Keep selectors stable across locale, theme, layout, sorting, and loading changes. Never reuse an existing ID for a different action or state.
- Treat [TAGS.md](TAGS.md) as the selector registry. Check it before adding a tag; update it in the same change when adding, renaming, moving, or removing a selector. Record each exact ID or dynamic pattern once, with its owning source file and purpose.
- Audit both source declarations and the rendered DOM. Exercise multiple list items, repeated component instances, conditional states, and open dialogs or menus. Assert that each expected full ID resolves to exactly one element, and that all application-owned IDs have the required prefix. A source search alone does not prove runtime uniqueness.
- Use `getByTestId()` for application flow selectors. Verify accessible roles, names, keyboard behavior, and translated text separately. Do not use `.first()`, `.nth()`, or incidental CSS selectors to hide duplicate test IDs.
- Third-party SDK selectors are dependency-owned. Do not rewrite their DOM merely to rename IDs. Provide uniquely tagged application-owned boundaries and scope dependency selectors inside them; verify the dependency contract when upgrading the SDK.
- Existing runtime repetition documented in `TAGS.md` is a migration gap, not an exception to the uniqueness rule. When changing an affected flow, migrate its selectors and update unit tests, E2E tests, and the registry together. Follow these rules when older interaction examples describe repeated IDs.
- Test meaningful behavior and failures: initialization order, navigation, persistence and isolation, pending requests, cancellation, stale responses, disabled controls, and error recovery where applicable. Keep external services deterministic with mocks and explicitly distinguish mocked validation from real backend or desktop validation.
- Follow the root `AGENTS.md` validation requirements: run `vp install` before starting, then `vp check` and `vp test`; run applicable package scripts through `vp run`. For chat changes, also run `vp run --filter chat type-check`. Run `vp test --coverage` when changing tested behavior and retain the configured 100% thresholds. For affected browser flows, run `vp run --filter chat test:e2e` and review Chromium and WebKit results. Report any failures or skips accurately.

<!--TESTS RULES-->

## Skills locais do agente de front-end

As instruções reutilizáveis do agente de front-end ficam em
`.agents/skills`. Consulte a skill pertinente ao trabalho solicitado:

- [code-review](.agents/skills/code-review/SKILL.md): revisão de alterações.
- [release-checklist](.agents/skills/release-checklist/SKILL.md): preparação de release com Release Please.
- [vue-packages](.agents/skills/vue-packages/SKILL.md): seleção e integração de dependências.
- [component-definition](.agents/skills/component-definition/SKILL.md): escopo, nomes e exports de componentes.
- [color-mode](.agents/skills/color-mode/SKILL.md): temas claro e escuro.
- [tailwind-styling](.agents/skills/tailwind-styling/SKILL.md): estilos e responsividade.
- [component-unit-tests](.agents/skills/component-unit-tests/SKILL.md): contratos locais de componentes.
- [screen-e2e-tests](.agents/skills/screen-e2e-tests/SKILL.md): jornadas compostas e catálogo de casos.

A página Agente exibe e permite copiar e baixar esses mesmos arquivos.

<!--COMMIT RULES-->

# Commit Message Rules (Conventional Commits)

All commit messages are validated by `.vite-hooks/commit-msg` (`tools/validate-commit-msg.mjs`) and feed automated versioning via Release Please (`release-please-config.json`).

- Format: `<type>(<optional-scope>)<optional-!>: <short description>`
- Allowed types (lowercase only): `feat`, `fix`, `perf`, `revert`, `refactor`, `docs`, `test`, `style`, `build`, `ci`, `chore`.
- Optional scope: lowercase alphanumeric plus `.`, `_`, `/`, `-` (e.g., `(demo)`, `(hooks)`, `(ui/card)`).
- Always include a single space after `:` and a concise, non-empty imperative description. Do not use markdown headings (e.g., `### Summary of Changes`) as the first line.
- Breaking changes: mark with `!` before `:` (e.g., `feat!: ...` or `feat(api)!: ...`) and/or a `BREAKING CHANGE: <details>` footer. While in `0.x`, breaking changes bump minor and `feat` bumps patch; to cut `1.0.0`, include a `Release-As: 1.0.0` footer.
- Release Please changelog mapping: `feat` (Novidades), `fix` (Correções), `perf` (Performance), `revert` (Reversões), `refactor` (Refatorações), `docs` (Documentação); `build`, `ci`, `test`, `style`, and `chore` stay hidden unless breaking.
- Git-generated messages (`Merge ...`, `Revert "..."`, `fixup!`, `squash!`, `amend!`) are allowed automatically.

<!--COMMIT RULES-->
