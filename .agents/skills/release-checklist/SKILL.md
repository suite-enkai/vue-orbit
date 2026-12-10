---
name: release-checklist
description: Prepare or review a Vue Orbit release using Conventional Commits and the existing Release Please workflow. Use for release readiness without publishing unless requested.
---

# Release preparation

Read AGENTS.md, package.json, release-please-config.json, .release-please-manifest.json, and .github/workflows/release-please.yml before proposing changes.

- Review Conventional Commits, delivered scope, and breaking changes. Follow the configured versioning rules, including during 0.x.
- Run vp check, vp test --run --coverage, vp run build, and affected E2E tests. Record failures and tests that were not run.
- Use the Release PR to review the version, manifest, and CHANGELOG.md. Release Please owns the versioning workflow; do not independently bump versions or create tags by default.
- Report readiness and any blockers. Publishing, merging, pushing, and creating tags require the user's request; this skill does not authorize them.
