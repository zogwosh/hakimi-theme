import {
  resolveTokenPath,
  VSCODE_WORKBENCH_SCHEMA,
} from './workbenchSchema.mjs';

/**
 * Compiles the complete VS Code Workbench UI Colors map directly from the
 * clean-room declarative VS Code 2026 Mapping Schema (`workbenchSchema.mjs`)
 * and Primer-style Semantic Tokens (`src/tokens/`).
 *
 * Strictly implements the 4 background zones:
 * 1. TitleBar, StatusBar & Tab Bar Header: tokens.bgColor.inset
 * 2. Primary SideBar & ActivityBar: tokens.bgColor.muted
 * 3. Bottom Panel, AuxiliaryBar & Floating Overlays: tokens.bgColor.elevated
 * 4. Editor Area (Canvas, Active Tab, Breadcrumbs, Sticky Scroll, Gutters): tokens.bgColor.default
 */
export function getWorkbenchColors(tokens) {
  const colors = {};
  for (const [colorKey, slot] of Object.entries(VSCODE_WORKBENCH_SCHEMA)) {
    colors[colorKey] = resolveTokenPath(tokens, slot.token);
  }
  return colors;
}
