---
name: screen-e2e-tests
description: Create and run browser E2E tests for composed screens and user journeys, with a Markdown case catalog and traceable results. Use for navigation, persistence, and cross-component interaction.
---

# Screen E2E tests

Read AGENTS.md, playwright.config.ts, scripts, existing cases, and relevant unit tests. Use the project's installed Playwright CLI and configuration.

- Create independent cases with real components and routing. Mock services at their boundaries and record what the mock does not prove.
- For new flows, organize e2e/<flow>/<id>/<id>.spec.ts and case.md. Link e2e/index.md to the flow index and plans/specs, preserving existing cases without unrelated migration.
- Record scope, prerequisites, deterministic data, actions, expected outcomes, cleanup, and useful unit-test references in the plan.
- Use getByTestId for flows and verify roles, accessible names, keyboard behavior, and translations separately. Audit all rendered IDs, open menus, lists, and conditional states without hiding duplicates through first or nth.
- Wait for observable states instead of sleeps and networkidle. Check route entry points, controls, persistence, errors, and recovery when applicable.
- Run vp run test:e2e with Chromium and WebKit, building before preview when CI=1. Record the command, browser, environment, date with timezone, and evidence. Close your own contexts and browsers in finally blocks in custom scripts.
- Separate implementation (PLANNED, IN_PROGRESS, IMPLEMENTED) from execution (NOT_RUN, RUNNING, PASSED, FAILED, BLOCKED, SKIPPED). Preserve failure history; a written test or screenshot without assertions does not prove automated success.
