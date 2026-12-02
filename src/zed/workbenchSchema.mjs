/**
 * Zed Root-Only Fallback-Graph Workbench Schema.
 *
 * Architected strictly against the real `ThemeColors` / `StatusColors` defaults
 * and refinement fallback chains in `zed-industries/zed` Rust source code
 * (locked in `src/zed/zed-registry.lock.json` via `npm run sync:zed-registry`):
 *   - `crates/settings_content/src/theme.rs`
 *   - `crates/theme/src/default_colors.rs`
 *   - `crates/theme/src/styles/status.rs`
 *   - `crates/theme/src/styles/colors.rs`
 *   - `crates/theme/src/fallback_themes.rs`
 *   - `crates/theme_settings/src/schema.rs`
 *
 * Defines ONLY:
 *   1. `root`     — Hardcoded leaf/root keys in Zed's `ThemeColors::light()/dark()`
 *                   or `StatusColors::light()/dark()` that have NO refinement
 *                   fallback chain and would bleed Radix/default colors if omitted.
 *   2. `override` — Minimal, intentional cascade-breakers required for Hakimi's
 *                   deuteranopia safety, VS Code parity, or calibrated muted
 *                   surfaces (e.g., `version_control.conflict`, `version_control.renamed`,
 *                   `search.active_match_background`, `scrollbar.thumb.active_background`,
 *                   `editor.document_highlight.bracket_background`, and the 6
 *                   OKLCH-calibrated `status.*.background` surfaces).
 *
 * Pure derived children (e.g. `minimap.thumb.*`, `pane_group.border`,
 * `panel.overlay_*`, `editor.diff_hunk.*`, `editor.code_lens.foreground`,
 * `element.selection_background`, `version_control.{added,deleted,modified,ignored}`,
 * `vim.yank.background`, `vim.helix_jump_label.foreground`) are intentionally
 * omitted and guarded by `ZED_OMITTED_DERIVED_KEYS` so Zed cascades them natively.
 *
 * Every slot binds strictly to a GitHub Primer Primitives semantic token path
 * from `src/tokens/` (zero hardcoded colors).
 */

/**
 * Resolves a dot-separated Primer semantic token path (e.g. 'bgColor.default')
 * against a flavor token tree from `getThemeTokens(flavor)`.
 */
export function resolveTokenPath(tokens, tokenPath) {
  let current = tokens;
  for (const segment of tokenPath.split('.')) {
    current = current?.[segment];
  }
  if (typeof current !== 'string') {
    throw new Error(
      `Invalid Primer semantic token path "${tokenPath}" in Zed workbench schema.`,
    );
  }
  return current;
}

/**
 * Keys that MUST remain omitted from the compiled Zed theme so Zed's native
 * refinement/runtime fallback chains work cleanly (and phantom keys like
 * `vim.mode.text` never return).
 */
export const ZED_OMITTED_DERIVED_KEYS = Object.freeze([
  // Phantom key that does not exist in zed-industries/zed source
  'vim.mode.text',
  // Derived children that natively cascade in `apply_theme_color_defaults` / `theme_colors_refinement` / runtime
  'element.selection_background',
  'panel.overlay_background',
  'panel.overlay_hover',
  'pane_group.border',
  'minimap.thumb.background',
  'minimap.thumb.hover_background',
  'minimap.thumb.active_background',
  'minimap.thumb.border',
  'editor.code_lens.foreground',
  'editor.diff_hunk.added.background',
  'editor.diff_hunk.added.hollow_background',
  'editor.diff_hunk.added.hollow_border',
  'editor.diff_hunk.deleted.background',
  'editor.diff_hunk.deleted.hollow_background',
  'editor.diff_hunk.deleted.hollow_border',
  'version_control.added',
  'version_control.deleted',
  'version_control.modified',
  'version_control.ignored',
  'vim.yank.background',
  'vim.helix_jump_label.foreground',
]);

/**
 * Explicit allowlist for upstream red/green hardcoded roots that are
 * intentionally omitted. Empty for Zed because all 154 root keys are covered.
 */
export const ZED_RED_GREEN_AUDIT_ALLOWLIST = Object.freeze({});

/**
 * Complete declarative Zed Workbench & Status Color Schema (165 keys = 154 roots + 11 overrides).
 *
 * Strictly implements the 4-Zone Spatial Model aligned with VS Code:
 *   Zone 1 (TitleBar, StatusBar, TabBar Header): bgColor.inset
 *   Zone 2 (Primary SideBar / Project Panel):    bgColor.muted
 *   Zone 3 (Elevated Overlays & Subheaders):     bgColor.elevated
 *   Zone 4 (Editor Area, Active Connected Tab):  bgColor.default
 */
export const ZED_WORKBENCH_SCHEMA = Object.freeze({
  // =========================================================================
  // 1. Frame, Chrome & Scrollbar Roots (Zone 1 + Connected Tabs)
  // =========================================================================
  'status_bar.background': {
    role: 'root',
    token: 'bgColor.inset',
    note: 'Zone 1 external frame bottom chrome',
  },
  'title_bar.background': {
    role: 'root',
    token: 'bgColor.inset',
    note: 'Zone 1 external frame top chrome',
  },
  'title_bar.inactive_background': {
    role: 'root',
    token: 'bgColor.inset',
    note: 'Zone 1 external frame unfocused top chrome',
  },
  'tab_bar.background': {
    role: 'root',
    token: 'bgColor.inset',
    note: 'Zone 1 tab bar trough for connected tabs',
  },
  'tab.inactive_background': {
    role: 'root',
    token: 'bgColor.inset',
    note: 'Inactive tab recessed into Zone 1 trough',
  },
  'tab.active_background': {
    role: 'root',
    token: 'bgColor.default',
    note: 'Zone 4 connected seamless active tab matching editor canvas',
  },
  'toolbar.background': {
    role: 'root',
    token: 'bgColor.default',
    note: 'Zone 4 editor breadcrumb/toolbar strip',
  },
  'scrollbar.track.background': {
    role: 'root',
    token: 'bgColor.inset',
    note: 'Scrollbar track recessed to Zone 1',
  },
  'scrollbar.track.border': {
    role: 'root',
    token: 'borderColor.default',
    note: 'Scrollbar track hairline border',
  },
  'scrollbar.thumb.background': {
    role: 'root',
    token: 'scrollbar.thumbBg',
    note: 'Scrollbar thumb root (cascades to minimap.thumb.background)',
  },
  'scrollbar.thumb.hover_background': {
    role: 'root',
    token: 'scrollbar.thumbHoverBg',
    note: 'Scrollbar thumb hover root (cascades to minimap.thumb.hover_background)',
  },
  'scrollbar.thumb.active_background': {
    role: 'override',
    token: 'scrollbar.thumbActiveBg',
    note: 'Explicit active drag state distinct from idle thumb (cascades to minimap.thumb.active_background)',
  },
  'scrollbar.thumb.border': {
    role: 'root',
    token: 'borderColor.transparent',
    note: 'Borderless scrollbar thumb (cascades to minimap.thumb.border)',
  },

  // =========================================================================
  // 2. Editor Canvas, Gutter & Guides (Zone 4)
  // =========================================================================
  'editor.background': {
    role: 'root',
    token: 'bgColor.default',
    note: 'Zone 4 primary editor canvas',
  },
  'editor.gutter.background': {
    role: 'root',
    token: 'bgColor.default',
    note: 'Zone 4 seamless editor gutter',
  },
  'editor.subheader.background': {
    role: 'root',
    token: 'bgColor.elevated',
    note: 'Zone 3 multibuffer/excerpt subheader surface',
  },
  'editor.foreground': {
    role: 'root',
    token: 'fgColor.default',
    note: 'Primary editor text foreground',
  },
  'editor.active_line.background': {
    role: 'root',
    token: 'editor.lineHighlightBg',
    note: 'Subtle active line highlight',
  },
  'editor.highlighted_line.background': {
    role: 'root',
    token: 'bgColor.accentMuted',
    note: 'Jump/diagnostic target line highlight (prevents Radix yellow default bleed)',
  },
  'editor.debugger_active_line.background': {
    role: 'root',
    token: 'editor.debuggerActiveLineBg',
    note: 'Debugger execution line highlight',
  },
  'editor.line_number': {
    role: 'root',
    token: 'editor.lineNumberFg',
    note: 'Inactive gutter line numbers',
  },
  'editor.active_line_number': {
    role: 'root',
    token: 'editor.lineNumberActiveFg',
    note: 'Active cursor line number',
  },
  'editor.hover_line_number': {
    role: 'root',
    token: 'editor.lineNumberActiveFg',
    note: 'Hovered gutter line number (prevents default neutral.step_12 bleed)',
  },
  'editor.invisible': {
    role: 'root',
    token: 'editor.whitespaceFg',
    note: 'Invisible whitespace characters',
  },
  'editor.wrap_guide': {
    role: 'root',
    token: 'borderColor.muted',
    note: 'Soft wrap ruler guide',
  },
  'editor.active_wrap_guide': {
    role: 'root',
    token: 'borderColor.emphasis',
    note: 'Active soft wrap ruler guide',
  },
  'editor.indent_guide': {
    role: 'root',
    token: 'editor.indentGuideBorder',
    note: 'Indent guide root aligned with VS Code',
  },
  'editor.indent_guide_active': {
    role: 'root',
    token: 'editor.indentGuideActiveBorder',
    note: 'Active indent guide aligned with VS Code',
  },
  'editor.document_highlight.read_background': {
    role: 'root',
    token: 'editor.wordHighlightBg',
    note: 'Symbol read highlight (cascades to vim.yank.background)',
  },
  'editor.document_highlight.write_background': {
    role: 'root',
    token: 'editor.wordHighlightStrongBg',
    note: 'Symbol write highlight',
  },
  'editor.document_highlight.bracket_background': {
    role: 'override',
    token: 'editor.bracketMatchBg',
    note: 'Dedicated bracket match highlight distinct from symbol read highlight',
  },

  // =========================================================================
  // 3. Surfaces & Panels (Zones 2 & 3)
  // =========================================================================
  background: {
    role: 'root',
    token: 'bgColor.muted',
    note: 'Zone 2 window/app base surface',
  },
  'surface.background': {
    role: 'root',
    token: 'bgColor.muted',
    note: 'Zone 2 grounded panel surface',
  },
  'panel.background': {
    role: 'root',
    token: 'bgColor.muted',
    note: 'Zone 2 sidebar/dock panel (cascades to panel.overlay_background & panel.overlay_hover)',
  },
  'elevated_surface.background': {
    role: 'root',
    token: 'bgColor.elevated',
    note: 'Zone 3 floating menus, dialogs, and popovers',
  },
  'panel.focused_border': {
    role: 'root',
    token: 'borderColor.accentEmphasis',
    note: 'Single-edge active panel indicator',
  },
  'panel.indent_guide': {
    role: 'root',
    token: 'editor.indentGuideBorder',
    note: 'Project tree indent guide',
  },
  'panel.indent_guide_active': {
    role: 'root',
    token: 'editor.indentGuideActiveBorder',
    note: 'Active project tree indent guide',
  },
  'panel.indent_guide_hover': {
    role: 'root',
    token: 'borderColor.accentEmphasis',
    note: 'Hovered project tree indent guide',
  },

  // =========================================================================
  // 4. Interactive Elements & Drop Targets
  // =========================================================================
  'element.background': {
    role: 'root',
    token: 'bgColor.inset',
    note: 'Recessed control surface (buttons, inputs, pills)',
  },
  'element.hover': {
    role: 'root',
    token: 'control.bgHover',
    note: 'Interactive element hover state (cascades to panel.overlay_hover)',
  },
  'element.active': {
    role: 'root',
    token: 'control.bgActive',
    note: 'Calm active/pressed element fill',
  },
  'element.selected': {
    role: 'root',
    token: 'control.bgSelected',
    note: 'Calm selected element fill',
  },
  'element.disabled': {
    role: 'root',
    token: 'control.bgDisabled',
    note: 'Disabled element surface',
  },
  'ghost_element.background': {
    role: 'root',
    token: 'borderColor.transparent',
    note: 'Transparent ghost control idle surface',
  },
  'ghost_element.hover': {
    role: 'root',
    token: 'control.bgHover',
    note: 'Ghost control hover state',
  },
  'ghost_element.active': {
    role: 'root',
    token: 'control.bgActive',
    note: 'Ghost control active state',
  },
  'ghost_element.selected': {
    role: 'root',
    token: 'control.bgSelected',
    note: 'Ghost control selected state',
  },
  'ghost_element.disabled': {
    role: 'root',
    token: 'borderColor.transparent',
    note: 'Ghost control disabled state',
  },
  'drop_target.background': {
    role: 'root',
    token: 'control.dropTargetBg',
    note: 'Drag-and-drop region fill',
  },
  'drop_target.border': {
    role: 'root',
    token: 'borderColor.accentEmphasis',
    note: 'Drag-and-drop region border (prevents default neutral.step_12 bleed)',
  },

  // =========================================================================
  // 5. Typography & Icon Foregrounds
  // =========================================================================
  text: {
    role: 'root',
    token: 'fgColor.default',
    note: 'Primary UI text foreground',
  },
  'text.muted': {
    role: 'root',
    token: 'fgColor.muted',
    note: 'Secondary UI text (runtime fallback for editor.code_lens.foreground)',
  },
  'text.placeholder': {
    role: 'root',
    token: 'fgColor.subtle',
    note: 'Input placeholder text',
  },
  'text.disabled': {
    role: 'root',
    token: 'fgColor.subtle',
    note: 'Disabled UI text',
  },
  'text.accent': {
    role: 'root',
    token: 'fgColor.accent',
    note: 'Accent emphasis UI text',
  },
  icon: {
    role: 'root',
    token: 'fgColor.default',
    note: 'Primary icon fill',
  },
  'icon.muted': {
    role: 'root',
    token: 'fgColor.muted',
    note: 'Secondary icon fill',
  },
  'icon.placeholder': {
    role: 'root',
    token: 'fgColor.subtle',
    note: 'Placeholder icon fill',
  },
  'icon.disabled': {
    role: 'root',
    token: 'fgColor.subtle',
    note: 'Disabled icon fill',
  },
  'icon.accent': {
    role: 'root',
    token: 'fgColor.accent',
    note: 'Active/toggled accent icon fill',
  },
  'link_text.hover': {
    role: 'root',
    token: 'fgColor.accent',
    note: 'Hovered link foreground (prevents default orange bleed)',
  },

  // =========================================================================
  // 6. Borders & Focus Hygiene (Zero Blue Focus-Box Clutter)
  // =========================================================================
  border: {
    role: 'root',
    token: 'borderColor.default',
    note: 'Primary structural border (cascades to pane_group.border)',
  },
  'border.variant': {
    role: 'root',
    token: 'borderColor.muted',
    note: 'Subtle section divider border',
  },
  'border.focused': {
    role: 'root',
    token: 'control.focusBorder',
    note: 'Calm focus border for inputs/lists (avoids harsh blue focus-box clutter)',
  },
  'border.selected': {
    role: 'root',
    token: 'control.focusBorder',
    note: 'Calm selected control border',
  },
  'border.transparent': {
    role: 'root',
    token: 'borderColor.transparent',
    note: 'Transparent placeholder border',
  },
  'border.disabled': {
    role: 'root',
    token: 'borderColor.default',
    note: 'Disabled control border',
  },
  'pane.focused_border': {
    role: 'root',
    token: 'borderColor.accentEmphasis',
    note: 'Single-edge active pane indicator',
  },

  // =========================================================================
  // 7. Search Matches
  // =========================================================================
  'search.match_background': {
    role: 'root',
    token: 'editor.findMatchMutedBg',
    note: 'Secondary search match fill',
  },
  'search.active_match_background': {
    role: 'override',
    token: 'editor.findMatchBg',
    note: 'Active search match fill distinct from secondary matches',
  },

  // =========================================================================
  // 8. Status, Diagnostics & Version Control (Deuteranopia-Safe)
  // =========================================================================
  info: {
    role: 'root',
    token: 'fgColor.info',
    note: 'Informational status foreground',
  },
  'info.border': {
    role: 'root',
    token: 'fgColor.info',
    note: 'Informational status border',
  },
  'info.background': {
    role: 'root',
    token: 'bgColor.infoMuted',
    note: 'Informational status muted surface (no fallback in Zed)',
  },
  warning: {
    role: 'root',
    token: 'fgColor.attention',
    note: 'Warning status foreground',
  },
  'warning.border': {
    role: 'root',
    token: 'fgColor.attention',
    note: 'Warning status border',
  },
  'warning.background': {
    role: 'root',
    token: 'bgColor.attentionMuted',
    note: 'Warning status muted surface (no fallback in Zed)',
  },
  error: {
    role: 'root',
    token: 'fgColor.danger',
    note: 'Error status foreground (cascades to vim.helix_jump_label.foreground)',
  },
  'error.border': {
    role: 'root',
    token: 'fgColor.danger',
    note: 'Error status border',
  },
  'error.background': {
    role: 'override',
    token: 'bgColor.dangerMuted',
    note: 'Calibrated muted error surface instead of raw 25% alpha fallback',
  },
  success: {
    role: 'root',
    token: 'fgColor.success',
    note: 'Deuteranopia-safe teal success foreground',
  },
  'success.border': {
    role: 'root',
    token: 'fgColor.success',
    note: 'Deuteranopia-safe teal success border',
  },
  'success.background': {
    role: 'root',
    token: 'bgColor.successMuted',
    note: 'Success muted surface (no fallback in Zed; prevents grass default bleed)',
  },
  unreachable: {
    role: 'root',
    token: 'fgColor.danger',
    note: 'Unreachable code foreground',
  },
  'unreachable.border': {
    role: 'root',
    token: 'fgColor.danger',
    note: 'Unreachable code border',
  },
  'unreachable.background': {
    role: 'root',
    token: 'bgColor.dangerMuted',
    note: 'Unreachable code muted surface',
  },
  hint: {
    role: 'root',
    token: 'fgColor.muted',
    note: 'Hint diagnostic foreground',
  },
  'hint.border': {
    role: 'root',
    token: 'borderColor.default',
    note: 'Hint diagnostic border',
  },
  'hint.background': {
    role: 'root',
    token: 'bgColor.elevated',
    note: 'Hint diagnostic surface',
  },
  predictive: {
    role: 'root',
    token: 'fgColor.subtle',
    note: 'Predictive completion ghost text',
  },
  'predictive.border': {
    role: 'root',
    token: 'borderColor.default',
    note: 'Predictive completion border',
  },
  'predictive.background': {
    role: 'root',
    token: 'bgColor.elevated',
    note: 'Predictive completion surface',
  },
  created: {
    role: 'root',
    token: 'fgColor.success',
    note: 'Added/untracked file status (cascades to version_control.added & editor.diff_hunk.added.*)',
  },
  'created.border': {
    role: 'root',
    token: 'fgColor.success',
    note: 'Added file status border',
  },
  'created.background': {
    role: 'override',
    token: 'bgColor.successMuted',
    note: 'Calibrated muted added surface instead of raw 25% alpha fallback',
  },
  deleted: {
    role: 'root',
    token: 'fgColor.danger',
    note: 'Deleted file status (cascades to version_control.deleted & editor.diff_hunk.deleted.*)',
  },
  'deleted.border': {
    role: 'root',
    token: 'fgColor.danger',
    note: 'Deleted file status border',
  },
  'deleted.background': {
    role: 'override',
    token: 'bgColor.dangerMuted',
    note: 'Calibrated muted deleted surface instead of raw 25% alpha fallback',
  },
  modified: {
    role: 'root',
    token: 'fgColor.attention',
    note: 'Modified file status (cascades to version_control.modified)',
  },
  'modified.border': {
    role: 'root',
    token: 'fgColor.attention',
    note: 'Modified file status border',
  },
  'modified.background': {
    role: 'override',
    token: 'bgColor.attentionMuted',
    note: 'Calibrated muted modified surface instead of raw 25% alpha fallback',
  },
  conflict: {
    role: 'root',
    token: 'fgColor.severe',
    note: 'Merge conflict status foreground',
  },
  'conflict.border': {
    role: 'root',
    token: 'fgColor.severe',
    note: 'Merge conflict status border',
  },
  'conflict.background': {
    role: 'override',
    token: 'bgColor.severeMuted',
    note: 'Calibrated muted conflict surface instead of raw 25% alpha fallback',
  },
  renamed: {
    role: 'root',
    token: 'fgColor.accent',
    note: 'Renamed file status foreground',
  },
  'renamed.border': {
    role: 'root',
    token: 'fgColor.accent',
    note: 'Renamed file status border',
  },
  'renamed.background': {
    role: 'root',
    token: 'bgColor.accentMuted',
    note: 'Renamed file status muted surface',
  },
  hidden: {
    role: 'root',
    token: 'fgColor.subtle',
    note: 'Hidden file foreground',
  },
  'hidden.border': {
    role: 'root',
    token: 'borderColor.default',
    note: 'Hidden file border',
  },
  'hidden.background': {
    role: 'override',
    token: 'bgColor.elevated',
    note: 'Neutral elevated surface instead of translucent foreground fallback',
  },
  ignored: {
    role: 'root',
    token: 'fgColor.subtle',
    note: 'Ignored file status (cascades to version_control.ignored)',
  },
  'ignored.border': {
    role: 'root',
    token: 'borderColor.default',
    note: 'Ignored file border',
  },
  'ignored.background': {
    role: 'root',
    token: 'bgColor.subtleMuted',
    note: 'Ignored file muted surface',
  },
  'version_control.renamed': {
    role: 'override',
    token: 'fgColor.accent',
    note: 'Breaks Zed fallback to `modified` so renamed matches VS Code accent',
  },
  'version_control.conflict': {
    role: 'override',
    token: 'fgColor.severe',
    note: 'Breaks Zed counter-intuitive fallback to `ignored`',
  },
  'version_control.word_added': {
    role: 'root',
    token: 'diff.additionTextBg',
    note: 'Word-level diff addition highlight (prevents green WORD_ADDED_COLOR bleed)',
  },
  'version_control.word_deleted': {
    role: 'root',
    token: 'diff.deletionTextBg',
    note: 'Word-level diff deletion highlight (prevents red WORD_DELETED_COLOR bleed)',
  },
  'version_control.conflict_marker.ours': {
    role: 'root',
    token: 'diff.conflictOursBg',
    note: 'Merge conflict current/ours region (prevents green default bleed)',
  },
  'version_control.conflict_marker.theirs': {
    role: 'root',
    token: 'diff.conflictTheirsBg',
    note: 'Merge conflict incoming/theirs region',
  },
  'debugger.accent': {
    role: 'root',
    token: 'fgColor.danger',
    note: 'Debugger breakpoint accent (prevents Radix red default bleed)',
  },

  // =========================================================================
  // 9. Terminal ANSI 16-Color Palette (Unified with VS Code)
  // =========================================================================
  'terminal.background': {
    role: 'root',
    token: 'terminal.bg',
    note: 'Terminal layout background',
  },
  'terminal.ansi.background': {
    role: 'root',
    token: 'terminal.bg',
    note: 'Terminal ANSI default background',
  },
  'terminal.foreground': {
    role: 'root',
    token: 'terminal.fg',
    note: 'Terminal default foreground',
  },
  'terminal.dim_foreground': {
    role: 'root',
    token: 'fgColor.subtle',
    note: 'Terminal dim foreground',
  },
  'terminal.bright_foreground': {
    role: 'root',
    token: 'fgColor.emphasis',
    note: 'Terminal bright foreground',
  },
  'terminal.ansi.black': {
    role: 'root',
    token: 'terminal.ansiBlack',
    note: 'ANSI black',
  },
  'terminal.ansi.white': {
    role: 'root',
    token: 'terminal.ansiWhite',
    note: 'ANSI white',
  },
  'terminal.ansi.red': {
    role: 'root',
    token: 'terminal.ansiRed',
    note: 'ANSI red (deuteranopia-safe)',
  },
  'terminal.ansi.green': {
    role: 'root',
    token: 'terminal.ansiGreen',
    note: 'ANSI green (deuteranopia-safe teal)',
  },
  'terminal.ansi.yellow': {
    role: 'root',
    token: 'terminal.ansiYellow',
    note: 'ANSI yellow',
  },
  'terminal.ansi.blue': {
    role: 'root',
    token: 'terminal.ansiBlue',
    note: 'ANSI blue',
  },
  'terminal.ansi.magenta': {
    role: 'root',
    token: 'terminal.ansiMagenta',
    note: 'ANSI magenta',
  },
  'terminal.ansi.cyan': {
    role: 'root',
    token: 'terminal.ansiCyan',
    note: 'ANSI cyan',
  },
  'terminal.ansi.bright_black': {
    role: 'root',
    token: 'terminal.ansiBrightBlack',
    note: 'ANSI bright black',
  },
  'terminal.ansi.bright_white': {
    role: 'root',
    token: 'terminal.ansiBrightWhite',
    note: 'ANSI bright white',
  },
  'terminal.ansi.bright_red': {
    role: 'root',
    token: 'terminal.ansiBrightRed',
    note: 'ANSI bright red',
  },
  'terminal.ansi.bright_green': {
    role: 'root',
    token: 'terminal.ansiBrightGreen',
    note: 'ANSI bright green',
  },
  'terminal.ansi.bright_yellow': {
    role: 'root',
    token: 'terminal.ansiBrightYellow',
    note: 'ANSI bright yellow',
  },
  'terminal.ansi.bright_blue': {
    role: 'root',
    token: 'terminal.ansiBrightBlue',
    note: 'ANSI bright blue',
  },
  'terminal.ansi.bright_magenta': {
    role: 'root',
    token: 'terminal.ansiBrightMagenta',
    note: 'ANSI bright magenta',
  },
  'terminal.ansi.bright_cyan': {
    role: 'root',
    token: 'terminal.ansiBrightCyan',
    note: 'ANSI bright cyan',
  },
  'terminal.ansi.dim_black': {
    role: 'root',
    token: 'terminal.ansiBlack',
    note: 'ANSI dim black',
  },
  'terminal.ansi.dim_white': {
    role: 'root',
    token: 'terminal.ansiBrightBlack',
    note: 'ANSI dim white',
  },
  'terminal.ansi.dim_red': {
    role: 'root',
    token: 'terminal.ansiRed',
    note: 'ANSI dim red',
  },
  'terminal.ansi.dim_green': {
    role: 'root',
    token: 'terminal.ansiGreen',
    note: 'ANSI dim green',
  },
  'terminal.ansi.dim_yellow': {
    role: 'root',
    token: 'terminal.ansiYellow',
    note: 'ANSI dim yellow',
  },
  'terminal.ansi.dim_blue': {
    role: 'root',
    token: 'terminal.ansiBlue',
    note: 'ANSI dim blue',
  },
  'terminal.ansi.dim_magenta': {
    role: 'root',
    token: 'terminal.ansiMagenta',
    note: 'ANSI dim magenta',
  },
  'terminal.ansi.dim_cyan': {
    role: 'root',
    token: 'terminal.ansiCyan',
    note: 'ANSI dim cyan',
  },

  // =========================================================================
  // 10. Vim & Helix Modal Status Badges
  // =========================================================================
  'vim.normal.foreground': {
    role: 'root',
    token: 'fgColor.onEmphasis',
    note: 'Vim normal badge text',
  },
  'vim.normal.background': {
    role: 'root',
    token: 'bgColor.accentEmphasis',
    note: 'Vim normal badge surface',
  },
  'vim.helix_normal.foreground': {
    role: 'root',
    token: 'fgColor.onEmphasis',
    note: 'Helix normal badge text',
  },
  'vim.helix_normal.background': {
    role: 'root',
    token: 'bgColor.accentEmphasis',
    note: 'Helix normal badge surface',
  },
  'vim.visual.foreground': {
    role: 'root',
    token: 'fgColor.onEmphasis',
    note: 'Vim visual badge text',
  },
  'vim.visual.background': {
    role: 'root',
    token: 'bgColor.severeEmphasis',
    note: 'Vim visual badge surface (pure UI emphasis token, APCA Lc >= 59)',
  },
  'vim.visual_line.foreground': {
    role: 'root',
    token: 'fgColor.onEmphasis',
    note: 'Vim visual-line badge text',
  },
  'vim.visual_line.background': {
    role: 'root',
    token: 'bgColor.severeEmphasis',
    note: 'Vim visual-line badge surface',
  },
  'vim.visual_block.foreground': {
    role: 'root',
    token: 'fgColor.onEmphasis',
    note: 'Vim visual-block badge text',
  },
  'vim.visual_block.background': {
    role: 'root',
    token: 'bgColor.severeEmphasis',
    note: 'Vim visual-block badge surface',
  },
  'vim.helix_select.foreground': {
    role: 'root',
    token: 'fgColor.onEmphasis',
    note: 'Helix select badge text',
  },
  'vim.helix_select.background': {
    role: 'root',
    token: 'bgColor.severeEmphasis',
    note: 'Helix select badge surface',
  },
  'vim.insert.foreground': {
    role: 'root',
    token: 'fgColor.onEmphasis',
    note: 'Vim insert badge text',
  },
  'vim.insert.background': {
    role: 'root',
    token: 'bgColor.successEmphasis',
    note: 'Vim insert badge surface',
  },
  'vim.replace.foreground': {
    role: 'root',
    token: 'fgColor.onEmphasis',
    note: 'Vim replace badge text',
  },
  'vim.replace.background': {
    role: 'root',
    token: 'bgColor.dangerEmphasis',
    note: 'Vim replace badge surface',
  },
});
