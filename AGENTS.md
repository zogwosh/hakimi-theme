# AGENTS.md

Thin navigation pointer and hard invariants for coding agents working in `hakimi-theme` (a deuteranopia-safe semantic color system targeting VS Code, Zed, Obsidian, and `dist/*`).

## 1. Source-of-Truth Pointers

- **Project Memory (decisions & exceptions)**: `memory.md`
- **Design Spec & Color Math**: `docs/DESIGN_SPECIFICATION.md`
- **Semantic Tokens (SSOT, Primer Primitives style)**: `src/tokens/` (`primitives.mjs` -> `derivation.mjs` -> `semanticTokens.mjs` -> `index.mjs`; `tolDark.mjs` is a self-contained exception recorded in `memory.md`)
- **VS Code Canonical Adapter (Root-Only Fallback Graph)**:
  - `src/vscode/workbenchSchema.mjs` (declarative 235-key root/override schema)
  - `src/vscode/vscode-registry.lock.json` (offline snapshot of 877 `microsoft/vscode` `registerColor` definitions & fallback parents)
  - `src/vscode/workbenchColors.mjs` & `src/vscode/syntaxHighlighting.mjs`
- **Zed Adapter (Root-Only Fallback Graph)**:
  - `src/zed/workbenchSchema.mjs` (declarative 165-key root/override schema)
  - `src/zed/zed-registry.lock.json` (offline snapshot of 189 `zed-industries/zed` `ThemeColors`/`StatusColors` definitions & fallback parents)
  - `src/zed/workbenchColors.mjs` & `src/zed/syntax.mjs`
- **Obsidian Adapter (aligned to VS Code)**: `src/obsidian/`
- **Build & Verification Harness**:
  - `scripts/build.mjs` (unified build for `dist/*`, VS Code, Zed, Obsidian)
  - `scripts/verify-tokens.mjs` (12-stage contract, parity, APCA, deuteranopia ΔE_OK, VS Code & Zed lockfile & DAG cascade checks)
  - `scripts/sync-vscode-registry.mjs` (refreshes `vscode-registry.lock.json` from `microsoft/vscode`)
  - `scripts/sync-zed-registry.mjs` (refreshes `zed-registry.lock.json` from `zed-industries/zed`)
  - `biome.json` + `lint/enforce-semantic-tokens.grit` (static anti-hardcoded-color & restricted-import enforcement)

## 2. Hard Invariants (Never Violate)

1. **Zero Hardcoded Colors in Adapters**: Files under `src/vscode/`, `src/zed/`, and `src/obsidian/` must only consume semantic tokens from `src/tokens/index.mjs`. Never embed hex/rgb/rgba/hsl/oklch literals (except `rgba(var(--color-*-rgb), ...)` in Obsidian), legacy Catppuccin terms, or imports from `../colors.mjs`, `primitives.mjs`, or `derivation.mjs`.
2. **Never Guess Editor Color Keys — Respect the Fallback DAG**:
   - Before adding or modifying any VS Code or Zed color key, verify its real registration and parent fallback in `src/vscode/vscode-registry.lock.json` / `src/zed/zed-registry.lock.json` (or upstream source).
   - Keep `src/vscode/workbenchSchema.mjs` and `src/zed/workbenchSchema.mjs` **Root-Only**: define hardcoded roots and minimal explicit cascade overrides only. Do NOT re-introduce phantom keys (e.g. `auxiliaryBar.*`, `vim.mode.text`) or derived children listed in `VSCODE_OMITTED_DERIVED_KEYS` / `ZED_OMITTED_DERIVED_KEYS`.
3. **Hakimi Visual & Accessibility Guardrails**:
   - **Deuteranopia safety**: Zero uncovered red/green hardcoded roots in the VS Code and Zed lockfiles (unless explicitly allowlisted in `VSCODE_RED_GREEN_AUDIT_ALLOWLIST` / `ZED_RED_GREEN_AUDIT_ALLOWLIST`).
   - **Calm emphasis scarcity**: Solid `bgColor.accentEmphasis` fills are reserved for primary buttons and badges; lists, QuickInput, menus, and suggest widgets cascade from calm `control.bgActive` + `fgColor.accent` highlights.
   - **Zero blue focus-box clutter**: Keep `list.focusOutline` transparent and use calm `control.focusBorder` for text inputs (`focusBorder`, `border.focused`, `border.selected`); reserve `borderColor.accentEmphasis` for single-edge indicators.
   - **Mode-asymmetric input surface**: `control.inputBg` must stay `L(inputBg) >= L(elevated)` in light mode and `L(inputBg) <= L(elevated)` in dark mode.
4. **Preserve Zed Extension Packaging**: Do not break `zed/extension.toml`, `zed/LICENSE`, or `zed/themes/hakimi-deuteranopia.json` (`v0.2.0.json` schema).

## 3. Task Routing

- **Change colors, contrast, or semantic tokens**: Edit `src/tokens/` -> run `npm run check`.
- **Update VS Code slots or track a new VS Code release**: Run `npm run sync:vscode-registry` -> inspect lockfile diff & run `npm run check` -> update `src/vscode/workbenchSchema.mjs` for any new roots, deprecations, or red/green blind spots.
- **Update Zed slots or track a new Zed release**: Run `npm run sync:zed-registry` -> inspect lockfile diff & run `npm run check` -> update `src/zed/workbenchSchema.mjs` for any new roots, deprecations, or red/green blind spots.
- **Update Obsidian theme**: Match VS Code canonical behavior in `src/obsidian/` -> run `npm run check`.
- **Package / Release VS Code extension**: Run `npm run package:vscode` (local VSIX), `npm run release:vscode -- <patch|minor|major|X.Y.Z>` (bump, check, build VSIX, commit & tag), or trigger `.github/workflows/release-vscode.yml`.

## 4. Mandatory Verification Gate

Before finishing any change, always run and ensure 0 errors:

```bash
npm run fmt && npm run check
```
