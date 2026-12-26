# Digitally DZ project guidance

Before working on UI or UX, read [DESIGN.md](DESIGN.md). It integrates the Awesome Design MD skill into this project and records the locally approved design language, selected upstream references, and responsive/accessibility criteria. Use the available Awesome Design MD skill for relevant design research; use the pinned references in DESIGN.md when the skill is unavailable. Keep upstream references subordinate to the existing brand and requested task.

For implementation:
- Preserve existing product and owner data, multilingual behavior, theme choices, sales gates, payment/security protections, receipt handling, and order/notification behavior unless the owner expressly requests changes.
- Work on an isolated branch or preview with mock data. Never send a real order or alert as part of a visual test.
- Validate relevant desktop and mobile flows, translations and RTL, plus reduced motion; run the project's type checks, tests and build for code changes.
- Provide a preview and wait for the owner's validation before publishing production changes.
