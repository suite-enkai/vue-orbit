---
name: vue-packages
description: Select, install, and integrate dependencies in Vue projects using Vite+. Use when adding libraries or repairing their integration, respecting installed versions and existing plugins.
---

# Vue packages

Read package.json, bun.lock, vite.config.ts, bootstrap, and src/shared/plugins. Look for an existing dependency or integration before adding another.

- Confirm compatibility with the installed Vue version, peer dependencies, and TypeScript. Consult matching documentation through Context7 when available or local documentation and types; do not invent APIs.
- Use vp package commands and maintain bun.lock through the package manager. Separate runtime and development dependencies. Do not use force flags to hide incompatibilities.
- Centralize runtime configuration in src/shared/plugins/<package>/index.ts and register through the existing bootstrap, before mount and in the required order. app.use is only for actual Vue plugins.
- Keep build plugins in vite.config.ts. Ordinary libraries may export adapters or composables; do not invent an install method.
- Integrate the library into the requested flow, review the catalog in src/features/Packages and its translations, and run the checks required by AGENTS.md.
