import { resolveTokenPath, ZED_WORKBENCH_SCHEMA } from './workbenchSchema.mjs';

/**
 * Compiles the complete Zed Workbench & Status UI Colors map directly from the
 * declarative Root-Only Zed Schema (`workbenchSchema.mjs`) and Primer-style
 * Semantic Tokens (`src/tokens/`).
 *
 * Conforms to the official Zed Theme Schema:
 * https://zed.dev/schema/themes/v0.2.0.json
 *
 * Strictly aligned with VS Code semantic token mappings and the 4-zone spatial model:
 * 1. TitleBar, StatusBar & TabBar Header: tokens.bgColor.inset
 * 2. Primary SideBar / Project Panel:     tokens.bgColor.muted
 * 3. Elevated Overlays & Subheaders:      tokens.bgColor.elevated
 * 4. Editor Area & Active Connected Tab:  tokens.bgColor.default
 */
export function getZedWorkbenchColors(tokens) {
  const colors = {
    'background.appearance': 'opaque',
  };

  for (const [colorKey, slot] of Object.entries(ZED_WORKBENCH_SCHEMA)) {
    colors[colorKey] = resolveTokenPath(tokens, slot.token);
  }

  colors.accents = tokens.meta.collaboration.accents;
  colors.players = tokens.meta.collaboration.players;

  return colors;
}
