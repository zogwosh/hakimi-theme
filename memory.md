# Project Memory

Index of long-lived decisions and exceptions. Behavior truth lives in code/tests; detailed design lives in `docs/DESIGN_SPECIFICATION.md` and agent invariants in `AGENTS.md`.

## Decisions & Exceptions

### Low-contrast flavors: `softDark` and `tolDark`
- **Decision**: `softDark` and `tolDark` are intentionally low-contrast themes. They are not managed by the project validation suite.
- **Scope**: They are excluded from the validation loop and contrast/accessibility gates in `scripts/verify-tokens.mjs`; do not add them to APCA contrast or deuteranopia threshold checks, and do not raise their contrast without revisiting this decision.
- **Constraint**: The exemption is limited to those two named flavors. New flavors are not exempt by default and must be explicitly classified in the validation entry point.
- **Exit condition**: If either flavor is promoted to a normally verified theme, or removed, update this entry and the validation configuration together.
