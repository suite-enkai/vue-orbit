---
name: component-unit-tests
description: Create or maintain Vue component unit tests for props, events, slots, and local states. Use for isolated contracts; journeys across screens belong in E2E tests.
---

# Component unit tests

Read AGENTS.md, vitest.config.ts, the component, its consumers, and nearby tests. Use the installed vite-plus/test and Vue Test Utils.

- Keep one component as the subject and exercise its public contract through rendered output, props, events and payloads, slots, and controls.
- Include loading, empty, error, success, and disabled states when they exist. Do not invent states merely to increase coverage.
- Keep behavior real; mock network, clocks, and services at their boundaries. Stub children only when they are outside the contract under test.
- Use getByTestId from the project's helpers for flows, and verify accessibility, translated text, and keyboard behavior separately. Audit ID uniqueness, including repeated instances and Teleports.
- Isolate storage, mocks, and timers between cases; await observable outcomes without arbitrary sleeps. Avoid private refs, library internals, or snapshots as the only evidence.
- Run vp test --run --coverage and vp check, retaining the configured 100% thresholds. Unit tests do not prove a composed journey or a real backend works.
