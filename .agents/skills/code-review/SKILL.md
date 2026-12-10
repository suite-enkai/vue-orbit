---
name: code-review
description: Review Vue code changes for behavior, regressions, accessibility, translations, and tests. Use for code review requests without editing files when the request is analysis only.
---

# Code review

Read the diff, affected consumers, and AGENTS.md. Prioritize demonstrable problems with behavior, contracts, asynchronous states, and regressions; do not report preferences as defects.

- Check initialization, navigation, persistence, cancellation, stale responses, and error recovery when relevant.
- Check text in all three languages, focus, keyboard interaction, themes, and unique selectors registered in TAGS.md.
- Evaluate tests through observable behavior. Distinguish mocks from real backend or desktop validation.
- Report each issue with its impact, triggering condition, and file/line reference. If no issues are found, say so and describe the limits of validation.
- Run relevant checks when the environment is available. A review does not authorize file fixes, publishing, merging, or creating releases.
