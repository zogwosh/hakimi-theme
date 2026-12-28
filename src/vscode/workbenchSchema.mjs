/**
 * VS Code Root-Only Fallback-Graph Workbench Schema.
 *
 * Architected strictly against the real `registerColor(...)` fallback DAG
 * in `microsoft/vscode` source code (`src/vs/platform/theme/common/colors/*`,
 * `src/vs/workbench/common/theme.ts`, `src/vs/editor/common/core/editorColorRegistry.ts`,
 * `src/vs/workbench/contrib/scm/common/quickDiff.ts`, and `extensions/git/package.json`).
 *
 * Instead of blindly flattening 360+ keys from official themes (which include
 * inheritance patches for `light_modern`/`dark_modern` and break VS Code's native
 * cascade), this schema defines ONLY:
 *
 *   1. `root`     — Hardcoded leaf/root keys in VS Code source whose defaults are
 *                   fixed hex/RGBA values (cool gray, purple, or red/green) and
 *                   would bleed through if omitted.
 *   2. `override` — Minimal, intentional cascade-breakers required for Hakimi's
 *                   4-zone spatial hierarchy, connected tabs, deuteranopia safety,
 *                   or zero-blue-box focus hygiene (e.g., `panel.background`,
 *                   `list.focusOutline`, `tab.activeBorder`).
 *
 * Derived children (e.g. `quickInput.*`, `quickInputList.*`, `menu.*`,
 * `editorSuggestWidget.*`, `editorHoverWidget.*`, `notifications.*`, `confetti.*`,
 * `minimapSlider.*`, `breadcrumb.*`, `extensionButton.*`, `ports.*`, `tab.activeBackground`,
 * `editorGroupHeader.connectedTabsBackground`, etc.) are intentionally omitted so
 * VS Code cascades them natively from our root tokens.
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
      `Invalid Primer semantic token path "${tokenPath}" in VS Code workbench schema.`,
    );
  }
  return current;
}

/**
 * Keys that MUST remain omitted from the compiled theme so VS Code's native
 * fallback DAG works cleanly (and phantom keys like `auxiliaryBar.*` never return).
 */
export const VSCODE_OMITTED_DERIVED_KEYS = Object.freeze([
  // Phantom keys that do not exist in microsoft/vscode source
  'auxiliaryBar.background',
  'auxiliaryBar.foreground',
  'auxiliaryBar.border',
  // Derived children that natively cascade from editorWidget / list / dropdown
  'quickInput.background',
  'quickInput.foreground',
  'quickInputList.focusBackground',
  'quickInputList.focusForeground',
  'quickInputList.focusIconForeground',
  'quickInputList.focusHighlightForeground',
  'menu.background',
  'menu.foreground',
  'menu.selectionBackground',
  'menu.selectionForeground',
  'menu.selectionBorder',
  'list.focusAndSelectionOutline',
  'editorSuggestWidget.background',
  'editorSuggestWidget.selectedBackground',
  'editorSuggestWidget.focusOutline',
  'editorHoverWidget.background',
  'notifications.background',
  'notificationsInfoIcon.foreground',
  'notificationsWarningIcon.foreground',
  'notificationsErrorIcon.foreground',
  'confetti.color1',
  'minimapSlider.background',
  'breadcrumb.background',
  'tab.activeBackground',
  'editorGroupHeader.connectedTabsBackground',
  'extensionButton.prominentBackground',
  'ports.iconRunningProcessForeground',
]);

/**
 * Non-status decorative keys whose upstream defaults happen to fall into the
 * OKLCH red/green hue band, explicitly reviewed and excluded from deuteranopia
 * status-takeover enforcement.
 */
export const VSCODE_RED_GREEN_AUDIT_ALLOWLIST = Object.freeze({
  'extensionIcon.sponsorForeground':
    'Marketplace decorative heart icon (magenta/pink, non-status UI)',
});

export const VSCODE_WORKBENCH_SCHEMA_SECTIONS = [
  {
    id: 'base-surface',
    title: '1. Base, Icon, Focus & Modern UI Surface Roots',
    entries: {
      foreground: {
        role: 'root',
        token: 'fgColor.default',
        purpose:
          'Global foreground root (cascades to input, editorWidget, charts, breadcrumbs, notifications)',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      disabledForeground: {
        role: 'root',
        token: 'fgColor.subtle',
        purpose: 'Global disabled foreground root',
        onBg: 'bgColor.default',
        minLc: 20,
      },
      errorForeground: {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Global error foreground root',
        status: true,
        onBg: 'bgColor.default',
      },
      descriptionForeground: {
        role: 'root',
        token: 'fgColor.muted',
        purpose:
          'Secondary descriptive text root (light default is hardcoded cool gray)',
        onBg: 'bgColor.default',
      },
      focusBorder: {
        role: 'root',
        token: 'control.focusBorder',
        purpose:
          'Global text-input focus border root (calm Hakimi border replacing harsh blue)',
      },
      'icon.foreground': {
        role: 'root',
        token: 'fgColor.muted',
        purpose: 'Workbench icon foreground root (official 2026 neutral role)',
        onBg: 'bgColor.muted',
      },
      'widget.shadow': {
        role: 'root',
        token: 'shadow.default',
        purpose: 'Floating widget shadow root (cascades to listFilterWidget)',
      },
      'widget.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose:
          'Floating widget border (default null; cascades to notificationCenter/Toast)',
      },
      'surface.background': {
        role: 'override',
        token: 'bgColor.default',
        purpose: 'Modern UI shared card surface background',
      },
      'surface.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose:
          'Modern UI shared floating surface border (cascades to modernActivityBar.border)',
      },
    },
  },
  {
    id: 'text',
    title: '2. Rich Text & Markdown Roots',
    entries: {
      'textBlockQuote.background': {
        role: 'root',
        token: 'bgColor.muted',
        purpose: 'Blockquote background root',
      },
      'textBlockQuote.border': {
        role: 'root',
        token: 'borderColor.emphasis',
        purpose: 'Blockquote left border root',
      },
      'textCodeBlock.background': {
        role: 'root',
        token: 'bgColor.elevated',
        purpose: 'Code block background root',
      },
      'textLink.foreground': {
        role: 'root',
        token: 'fgColor.accent',
        purpose:
          'Hyperlink foreground root (cascades to notificationLink & welcomePage.progress)',
        onBg: 'bgColor.default',
      },
      'textLink.activeForeground': {
        role: 'root',
        token: 'control.accentFgHover',
        purpose: 'Hyperlink hover/active foreground root',
        onBg: 'bgColor.default',
      },
      'textPreformat.foreground': {
        role: 'root',
        token: 'syntax.fg.keyword',
        purpose: 'Inline preformatted code foreground root',
        onBg: 'bgColor.default',
      },
      'textPreformat.background': {
        role: 'root',
        token: 'bgColor.neutralMuted',
        purpose: 'Inline preformatted code pill background root',
      },
      'textSeparator.foreground': {
        role: 'root',
        token: 'borderColor.default',
        purpose: 'Horizontal text divider root',
      },
    },
  },
  {
    id: 'titlebar-toolbar',
    title: '3. TitleBar, CommandCenter & Toolbar Roots',
    entries: {
      'titleBar.activeBackground': {
        role: 'root',
        token: 'bgColor.inset',
        purpose:
          'Zone 1: Title bar background root (cascades to titleBar.inactiveBackground)',
      },
      'titleBar.activeForeground': {
        role: 'root',
        token: 'fgColor.default',
        purpose:
          'Title bar foreground root (cascades to menubar & commandCenter foregrounds)',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'titleBar.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose: 'Title bar bottom divider (default null)',
      },
      'commandCenter.background': {
        role: 'root',
        token: 'bgColor.translucent',
        purpose:
          'Command Center input backdrop root (cascades to agentStatusIndicator)',
      },
      'commandCenter.activeBackground': {
        role: 'root',
        token: 'control.inputBg',
        purpose: 'Command Center active/hover background root',
      },
      'toolbar.hoverBackground': {
        role: 'root',
        token: 'control.bgHover',
        purpose:
          'Toolbar hover root (cascades to menubar.selectionBackground & toolbar.activeBackground)',
      },
      'menu.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose: 'Context menu outer border (default null)',
      },
    },
  },
  {
    id: 'activitybar-badges',
    title: '4. ActivityBar, Badges & ProgressBar Roots',
    entries: {
      'activityBar.background': {
        role: 'root',
        token: 'bgColor.muted',
        purpose: 'Zone 2: Activity bar background root',
      },
      'activityBar.foreground': {
        role: 'root',
        token: 'fgColor.default',
        purpose:
          'Activity bar icon foreground root (cascades to inactiveForeground)',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'activityBar.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose: 'Activity bar divider border (default null)',
      },
      'activityBar.activeBackground': {
        role: 'override',
        token: 'control.bgHover',
        purpose: 'Active activity bar item subtle pill background',
      },
      'activityBar.activeBorder': {
        role: 'override',
        token: 'borderColor.accentEmphasis',
        purpose: 'Active activity bar single-edge accent indicator',
      },
      'activityBarTop.activeBorder': {
        role: 'override',
        token: 'borderColor.accentEmphasis',
        purpose: 'Top-position activity bar single-edge accent underline',
      },
      'activityBarTop.foreground': {
        role: 'root',
        token: 'fgColor.default',
        purpose:
          'Top-position activity bar icon foreground root (cascades to activityBarTop.inactiveForeground & dropBorder)',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'activityBarBadge.background': {
        role: 'root',
        token: 'bgColor.accentEmphasis',
        purpose:
          'Activity bar badge root (cascades to statusBarItem.remote & ports running icon)',
      },
      'activityBarBadge.foreground': {
        role: 'root',
        token: 'fgColor.onEmphasis',
        purpose:
          'Activity bar badge text root (cascades to statusBarItem.remoteForeground)',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'activityErrorBadge.background': {
        role: 'root',
        token: 'bgColor.dangerEmphasis',
        purpose: 'Activity bar error badge fill root',
        status: true,
      },
      'activityErrorBadge.foreground': {
        role: 'root',
        token: 'fgColor.onEmphasis',
        purpose: 'Activity bar error badge text root',
        status: true,
        onBg: 'bgColor.dangerEmphasis',
        minLc: 55,
      },
      'activityWarningBadge.background': {
        role: 'root',
        token: 'bgColor.attentionEmphasis',
        purpose: 'Activity bar warning badge fill root',
        status: true,
      },
      'activityWarningBadge.foreground': {
        role: 'root',
        token: 'fgColor.onEmphasis',
        purpose: 'Activity bar warning badge text root',
        status: true,
        onBg: 'bgColor.attentionEmphasis',
        minLc: 60,
      },
      'badge.background': {
        role: 'root',
        token: 'bgColor.accentEmphasis',
        purpose: 'Global counter badge fill root',
      },
      'badge.foreground': {
        role: 'root',
        token: 'fgColor.onEmphasis',
        purpose: 'Global counter badge text root',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'progressBar.background': {
        role: 'root',
        token: 'bgColor.accentEmphasis',
        purpose: 'Progress bar fill root',
      },
    },
  },
  {
    id: 'sidebar-panel-statusbar',
    title: '5. SideBar, Panel & StatusBar Roots',
    entries: {
      'sideBar.background': {
        role: 'root',
        token: 'bgColor.muted',
        purpose:
          'Zone 2: Primary & secondary sidebar background root (cascades to stickyScroll & unchangedRegion)',
      },
      'sideBar.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose: 'Sidebar separating border (default null)',
      },
      'sideBarSectionHeader.background': {
        role: 'root',
        token: 'bgColor.muted',
        purpose:
          'Sidebar section header background (overrides default translucent gray)',
      },
      'sideBarSectionHeader.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose: 'Sidebar section header divider border',
      },
      'panel.background': {
        role: 'override',
        token: 'bgColor.elevated',
        purpose:
          'Zone 3: Bottom panel background (breaks default editor.background fallback)',
      },
      'panel.border': {
        role: 'root',
        token: 'borderColor.default',
        purpose:
          'Bottom panel top border root (cascades to panelSection.border & terminal.border)',
      },
      'panelSectionHeader.background': {
        role: 'root',
        token: 'bgColor.elevated',
        purpose:
          'Panel section header background (overrides default translucent gray)',
      },
      'panelSectionHeader.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose: 'Panel section header divider border',
      },
      'panelTitle.activeForeground': {
        role: 'root',
        token: 'fgColor.default',
        purpose:
          'Panel title foreground root (cascades to panelTitle.inactiveForeground)',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'panelTitle.activeBorder': {
        role: 'override',
        token: 'borderColor.accentEmphasis',
        purpose: 'Active panel tab single-edge accent indicator',
      },
      'debugToolBar.background': {
        role: 'root',
        token: 'bgColor.elevated',
        purpose: 'Floating debug toolbar background root',
      },
      'statusBar.background': {
        role: 'root',
        token: 'bgColor.inset',
        purpose:
          'Zone 1: Status bar background root (strictly matches TitleBar)',
      },
      'statusBar.foreground': {
        role: 'root',
        token: 'fgColor.default',
        purpose:
          'Status bar foreground root (cascades to noFolder, hover, prominent foregrounds)',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'statusBar.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose: 'Status bar top divider (default null)',
      },
      'statusBar.noFolderBackground': {
        role: 'root',
        token: 'bgColor.inset',
        purpose:
          'Status bar background without folder (overrides VS Code default purple)',
      },
      'statusBar.debuggingBackground': {
        role: 'root',
        token: 'bgColor.attentionEmphasis',
        purpose: 'Status bar debugging warning fill root',
        status: true,
      },
      'statusBar.debuggingForeground': {
        role: 'override',
        token: 'fgColor.onEmphasis',
        purpose:
          'Status bar debugging foreground (breaks statusBar.foreground fallback for contrast on attentionEmphasis)',
        status: true,
        onBg: 'bgColor.attentionEmphasis',
        minLc: 60,
      },
      'statusBarItem.hoverBackground': {
        role: 'root',
        token: 'control.bgHover',
        purpose:
          'Status bar item hover root (cascades to prominentHover & remoteHover)',
      },
      'statusBarItem.activeBackground': {
        role: 'root',
        token: 'control.bgActive',
        purpose: 'Status bar item pressed background root',
      },
      'statusBarItem.compactHoverBackground': {
        role: 'root',
        token: 'control.bgHover',
        purpose: 'Compact status bar item hover root',
      },
      'statusBarItem.prominentBackground': {
        role: 'root',
        token: 'control.bgActive',
        purpose:
          'Status bar prominent item calm background (overrides default 50% black)',
      },
      'statusBarItem.errorBackground': {
        role: 'override',
        token: 'bgColor.dangerEmphasis',
        purpose:
          'Status bar error item fill (high-contrast deuteranopia danger)',
        status: true,
      },
      'statusBarItem.errorForeground': {
        role: 'root',
        token: 'fgColor.onEmphasis',
        purpose: 'Status bar error item text root',
        status: true,
        onBg: 'bgColor.dangerEmphasis',
        minLc: 55,
      },
      'statusBarItem.warningBackground': {
        role: 'override',
        token: 'bgColor.attentionEmphasis',
        purpose:
          'Status bar warning item fill (high-contrast deuteranopia attention)',
        status: true,
      },
      'statusBarItem.warningForeground': {
        role: 'root',
        token: 'fgColor.onEmphasis',
        purpose: 'Status bar warning item text root',
        status: true,
        onBg: 'bgColor.attentionEmphasis',
        minLc: 60,
      },
      'statusBarItem.offlineBackground': {
        role: 'root',
        token: 'bgColor.dangerEmphasis',
        purpose:
          'Status bar offline item fill root (replaces default dark red)',
        status: true,
      },
    },
  },
  {
    id: 'editor-canvas-diagnostics',
    title: '6. Editor Canvas, Highlights, Gutter & Diagnostic Roots',
    entries: {
      'editor.background': {
        role: 'root',
        token: 'bgColor.default',
        purpose:
          'Zone 4: Editor canvas root (cascades to tab.activeBackground, gutter, stickyScroll, breadcrumb)',
      },
      'editor.foreground': {
        role: 'root',
        token: 'fgColor.default',
        purpose:
          'Editor body foreground root (cascades to editorSuggestWidget.foreground)',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'editorCursor.foreground': {
        role: 'root',
        token: 'editor.cursor',
        purpose: 'Editor caret color root',
      },
      'editorLineNumber.foreground': {
        role: 'root',
        token: 'editor.lineNumberFg',
        purpose: 'Editor line number foreground root',
        onBg: 'bgColor.default',
        minLc: 20,
      },
      'editorLineNumber.activeForeground': {
        role: 'root',
        token: 'editor.lineNumberActiveFg',
        purpose: 'Active line number foreground root',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'editor.selectionBackground': {
        role: 'root',
        token: 'editor.selectionBg',
        purpose:
          'Editor selection root (cascades to inactiveSelection, selectionHighlight, terminal.selection, chat.requestBubble)',
      },
      'editor.wordHighlightBackground': {
        role: 'root',
        token: 'editor.wordHighlightBg',
        purpose: 'Symbol read-access highlight root',
      },
      'editor.wordHighlightStrongBackground': {
        role: 'root',
        token: 'editor.wordHighlightStrongBg',
        purpose: 'Symbol write-access highlight root',
      },
      'editor.findMatchBackground': {
        role: 'root',
        token: 'editor.findMatchBg',
        purpose: 'Current search match highlight root',
        status: true,
      },
      'editor.findMatchHighlightBackground': {
        role: 'root',
        token: 'editor.findMatchMutedBg',
        purpose:
          'Other search matches highlight root (cascades to list.filterMatchBackground)',
        status: true,
      },
      'editor.findRangeHighlightBackground': {
        role: 'root',
        token: 'control.bgHover',
        purpose: 'Find-in-selection range background root',
      },
      'editor.hoverHighlightBackground': {
        role: 'root',
        token: 'control.bgHover',
        purpose: 'Symbol hover highlight root',
      },
      'editor.lineHighlightBackground': {
        role: 'override',
        token: 'editor.lineHighlightBg',
        purpose: 'Current cursor line subtle highlight (default null)',
      },
      'editor.rangeHighlightBackground': {
        role: 'root',
        token: 'control.bgHover',
        purpose: 'Command/jump target range highlight root',
      },
      'editorLink.activeForeground': {
        role: 'root',
        token: 'fgColor.accent',
        purpose: 'Clickable symbol link foreground root',
        onBg: 'bgColor.default',
      },
      'editorWhitespace.foreground': {
        role: 'root',
        token: 'editor.whitespaceFg',
        purpose: 'Visible whitespace glyph root',
      },
      'editorIndentGuide.background1': {
        role: 'root',
        token: 'editor.indentGuideBorder',
        purpose: 'Inactive indentation guide root',
      },
      'editorIndentGuide.activeBackground1': {
        role: 'root',
        token: 'editor.indentGuideActiveBorder',
        purpose: 'Active indentation guide root',
      },
      'editorRuler.foreground': {
        role: 'root',
        token: 'borderColor.muted',
        purpose: 'Vertical column ruler root',
      },
      'editorCodeLens.foreground': {
        role: 'root',
        token: 'fgColor.muted',
        purpose: 'CodeLens inline hint root',
        onBg: 'bgColor.default',
      },
      'editorBracketMatch.background': {
        role: 'root',
        token: 'editor.bracketMatchBg',
        purpose:
          'Matching bracket background root (overrides default dark green)',
      },
      'editorBracketMatch.border': {
        role: 'root',
        token: 'borderColor.accentEmphasis',
        purpose: 'Matching bracket outline root',
      },
      'editorBracketHighlight.foreground1': {
        role: 'root',
        token: 'fgColor.accent',
        purpose: 'Bracket pair colorization level 1 root (orthogonal blue)',
        onBg: 'bgColor.default',
      },
      'editorBracketHighlight.foreground2': {
        role: 'root',
        token: 'fgColor.attention',
        purpose:
          'Bracket pair colorization level 2 root (replaces default light-mode green)',
        status: true,
        onBg: 'bgColor.default',
      },
      'editorBracketHighlight.foreground3': {
        role: 'root',
        token: 'syntax.fg.keyword',
        purpose: 'Bracket pair colorization level 3 root (orthogonal magenta)',
        onBg: 'bgColor.default',
      },
      'editorError.foreground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose:
          'Error diagnostic root (cascades to editorGutter.deleted, notificationsErrorIcon, charts.red)',
        status: true,
      },
      'editorWarning.foreground': {
        role: 'root',
        token: 'fgColor.attention',
        purpose:
          'Warning diagnostic root (cascades to problemsWarningIcon, notificationsWarningIcon, charts.yellow, overviewRuler.warning)',
        status: true,
      },
      'editorInfo.foreground': {
        role: 'root',
        token: 'fgColor.info',
        purpose:
          'Info diagnostic root (cascades to notificationsInfoIcon, charts.blue, peekView.border)',
        status: true,
      },
      'editorGutter.addedBackground': {
        role: 'root',
        token: 'bgColor.successEmphasis',
        purpose:
          'Gutter Git added root (cascades to minimapGutter.added & overviewRuler.added)',
        status: true,
      },
      'editorGutter.modifiedBackground': {
        role: 'root',
        token: 'bgColor.attentionEmphasis',
        purpose:
          'Gutter Git modified root (cascades to minimapGutter.modified & overviewRuler.modified)',
        status: true,
      },
      'editorOverviewRuler.border': {
        role: 'root',
        token: 'borderColor.default',
        purpose: 'Overview ruler border root',
      },
      'editorOverviewRuler.errorForeground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Overview ruler error marker root (hardcoded red in source)',
        status: true,
      },
      'editorOverviewRuler.findMatchForeground': {
        role: 'root',
        token: 'fgColor.accent',
        purpose: 'Overview ruler search match marker root',
      },
      'editorStickyScroll.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose: 'Sticky scroll bottom border (default null)',
      },
      'editorStickyScrollHover.background': {
        role: 'root',
        token: 'control.bgHover',
        purpose: 'Sticky scroll hover background root',
      },
      'editorBracketHighlight.unexpectedBracket.foreground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose:
          'Unexpected bracket foreground root (replaces default pure red)',
        status: true,
        onBg: 'bgColor.default',
      },
      'editorInlayHint.foreground': {
        role: 'root',
        token: 'fgColor.muted',
        purpose:
          'Inlay hint foreground root (cascades to parameterForeground, typeForeground & git.blame.editorDecorationForeground)',
        onBg: 'bgColor.default',
      },
      'editorLightBulb.foreground': {
        role: 'root',
        token: 'fgColor.attention',
        purpose:
          'Quick fix lightbulb icon root (cascades to editorLightBulbAi.foreground)',
        status: true,
        onBg: 'bgColor.default',
      },
      'editorOverviewRuler.selectionHighlightForeground': {
        role: 'root',
        token: 'editor.wordHighlightStrongBg',
        purpose:
          'Overview ruler selection highlight root (cascades to wordHighlightTextForeground)',
      },
      'minimap.errorHighlight': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Minimap error marker root (replaces default pure red)',
        status: true,
      },
    },
  },
  {
    id: 'tabs-editorgroup',
    title: '7. EditorGroup & Connected Tab Roots',
    entries: {
      'editorGroup.border': {
        role: 'root',
        token: 'borderColor.default',
        purpose: 'Split editor group divider root',
      },
      'editorGroup.dropBackground': {
        role: 'root',
        token: 'control.dropTargetBg',
        purpose:
          'Drag-and-drop overlay root (cascades to sideBar.dropBackground, panelSection.dropBackground & terminal.dropBackground)',
      },
      'editorGroupHeader.tabsBackground': {
        role: 'root',
        token: 'bgColor.inset',
        purpose:
          'Zone 1: Tab strip trough root (cascades to connectedTabsBackground)',
      },
      'editorGroupHeader.tabsBorder': {
        role: 'override',
        token: 'borderColor.default',
        purpose:
          'Tab bar bottom divider (official 2026 role; bridged by tab.activeBorder)',
      },
      'tab.activeForeground': {
        role: 'root',
        token: 'fgColor.default',
        purpose:
          'Active tab label root (cascades to inactive/unfocused/selected tab foregrounds)',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'tab.activeBorder': {
        role: 'override',
        token: 'bgColor.default',
        purpose:
          'Active tab bottom canvas bridge (masks tabsBorder for seamless connection; cascades to unfocusedActiveBorder)',
      },
      'tab.activeBorderTop': {
        role: 'override',
        token: 'borderColor.accentEmphasis',
        purpose: 'Active tab single-edge top accent indicator',
      },
      'tab.inactiveBackground': {
        role: 'root',
        token: 'bgColor.inset',
        purpose:
          'Inactive tab background root (cascades to unfocusedInactiveBackground)',
      },
      'tab.hoverBackground': {
        role: 'override',
        token: 'control.bgHover',
        purpose:
          'Hovered tab background (default null; cascades to unfocusedHoverBackground)',
      },
      'tab.border': {
        role: 'root',
        token: 'borderColor.default',
        purpose:
          'Tab edge/shoulder border root (cascades to tab.divider & browser.border)',
      },
      'tab.activeModifiedBorder': {
        role: 'root',
        token: 'fgColor.attention',
        purpose:
          'Modified active tab indicator border root (cascades to inactive/unfocused modified borders)',
        status: true,
      },
    },
  },
  {
    id: 'diff-git-status',
    title: '8. Diff & Git Decoration Roots (Full Deuteranopia Takeover)',
    entries: {
      'diffEditor.insertedTextBackground': {
        role: 'root',
        token: 'diff.additionTextBg',
        purpose: 'Diff inline inserted text root (overrides default green)',
        status: true,
      },
      'diffEditor.removedTextBackground': {
        role: 'root',
        token: 'diff.deletionTextBg',
        purpose: 'Diff inline removed text root (overrides default red)',
        status: true,
      },
      'diffEditor.insertedLineBackground': {
        role: 'override',
        token: 'diff.additionLineBg',
        purpose:
          'Diff inserted whole-line background (overrides default green)',
        status: true,
      },
      'diffEditor.removedLineBackground': {
        role: 'override',
        token: 'diff.deletionLineBg',
        purpose: 'Diff removed whole-line background (overrides default red)',
        status: true,
      },
      'gitDecoration.addedResourceForeground': {
        role: 'root',
        token: 'fgColor.success',
        purpose: 'Git added file foreground root',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.renamedResourceForeground': {
        role: 'root',
        token: 'fgColor.success',
        purpose:
          'Git renamed file foreground root (overrides VS Code default green missed by 2026 themes)',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.untrackedResourceForeground': {
        role: 'root',
        token: 'fgColor.success',
        purpose: 'Git untracked file foreground root',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.modifiedResourceForeground': {
        role: 'root',
        token: 'fgColor.attention',
        purpose: 'Git modified file foreground root',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.stageModifiedResourceForeground': {
        role: 'root',
        token: 'fgColor.attention',
        purpose: 'Git staged modified file foreground root',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.deletedResourceForeground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Git deleted file foreground root',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.stageDeletedResourceForeground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Git staged deleted file foreground root',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.conflictingResourceForeground': {
        role: 'root',
        token: 'fgColor.severe',
        purpose: 'Git merge conflict file foreground root',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.ignoredResourceForeground': {
        role: 'root',
        token: 'fgColor.subtle',
        purpose: 'Git ignored file foreground root',
        onBg: 'bgColor.muted',
        minLc: 20,
      },
      'merge.currentHeaderBackground': {
        role: 'root',
        token: 'diff.conflictOursBg',
        purpose:
          'Inline merge current header root (cascades to merge.currentContentBackground & mergeEditor.conflict.input1)',
        status: true,
      },
      'merge.incomingHeaderBackground': {
        role: 'root',
        token: 'diff.conflictTheirsBg',
        purpose:
          'Inline merge incoming header root (cascades to merge.incomingContentBackground & mergeEditor.conflict.input2)',
        status: true,
      },
      'mergeEditor.change.background': {
        role: 'root',
        token: 'diff.additionLineBg',
        purpose:
          '3-way merge editor change line fill root (replaces default green)',
        status: true,
      },
      'mergeEditor.change.word.background': {
        role: 'root',
        token: 'diff.additionTextBg',
        purpose:
          '3-way merge editor word change highlight root (replaces default green)',
        status: true,
      },
      'mergeEditor.changeBase.word.background': {
        role: 'root',
        token: 'diff.deletionTextBg',
        purpose:
          '3-way merge editor base word highlight root (replaces default red)',
        status: true,
      },
      'scmGraph.foreground2': {
        role: 'root',
        token: 'syntax.fg.keyword',
        purpose: 'SCM graph branch lane 2 root (replaces default crimson)',
        status: true,
        onBg: 'bgColor.muted',
      },
      'scmGraph.historyItemHoverAdditionsForeground': {
        role: 'root',
        token: 'fgColor.success',
        purpose:
          'SCM history hover additions foreground root (replaces default green)',
        status: true,
        onBg: 'bgColor.elevated',
      },
      'scmGraph.historyItemHoverDeletionsForeground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose:
          'SCM history hover deletions foreground root (replaces default red)',
        status: true,
        onBg: 'bgColor.elevated',
      },
      'testing.iconPassed': {
        role: 'root',
        token: 'fgColor.success',
        purpose:
          'Test Explorer passed icon root (replaces default green; cascades to testing.runAction & retired)',
        status: true,
        onBg: 'bgColor.muted',
      },
      'testing.iconSkipped': {
        role: 'root',
        token: 'fgColor.muted',
        purpose:
          'Test Explorer skipped icon root (cascades to testing.iconSkipped.retired)',
        onBg: 'bgColor.muted',
      },
      'testing.iconUnset': {
        role: 'root',
        token: 'fgColor.subtle',
        purpose:
          'Test Explorer unset icon root (cascades to testing.iconUnset.retired)',
        onBg: 'bgColor.muted',
        minLc: 20,
      },
    },
  },
  {
    id: 'list-widgets-peek',
    title: '9. List, Floating Widget & PeekView Roots',
    entries: {
      'list.activeSelectionBackground': {
        role: 'root',
        token: 'control.bgActive',
        purpose:
          'Unified selection root (cascades to quickInputList, menu.selection, editorSuggestWidget.selected)',
      },
      'list.activeSelectionForeground': {
        role: 'root',
        token: 'fgColor.default',
        purpose:
          'Unified selection text root (cascades to quickInputList, menu.selection, editorSuggestWidget.selected)',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'list.inactiveSelectionBackground': {
        role: 'root',
        token: 'control.bgSelected',
        purpose:
          'Inactive selection root (cascades to tab.selectedBackground & notebook.selectedCellBackground)',
      },
      'list.hoverBackground': {
        role: 'root',
        token: 'control.bgHover',
        purpose:
          'List hover root (cascades to button.secondaryBackground & button.secondaryHoverBackground)',
      },
      'list.focusOutline': {
        role: 'override',
        token: 'borderColor.transparent',
        purpose:
          'Breaks default focusBorder fallback on list rows to eliminate focus-box clutter',
      },
      'list.highlightForeground': {
        role: 'root',
        token: 'fgColor.accent',
        purpose:
          'Filter match highlight root (cascades to list.focusHighlight, quickInputList.focusHighlight & suggestWidget)',
        onBg: 'bgColor.muted',
      },
      'list.dropBackground': {
        role: 'root',
        token: 'control.dropTargetBg',
        purpose: 'List drag-and-drop target root',
      },
      'list.invalidItemForeground': {
        role: 'root',
        token: 'fgColor.subtle',
        purpose: 'Invalid list item foreground root',
        onBg: 'bgColor.muted',
        minLc: 20,
      },
      'list.errorForeground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'List error item foreground root',
        status: true,
        onBg: 'bgColor.muted',
      },
      'list.warningForeground': {
        role: 'root',
        token: 'fgColor.attention',
        purpose: 'List warning item foreground root',
        status: true,
        onBg: 'bgColor.muted',
      },
      'listFilterWidget.noMatchesOutline': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'List quick-filter no-matches error border root',
        status: true,
      },
      'editorWidget.background': {
        role: 'root',
        token: 'bgColor.elevated',
        purpose:
          'Zone 3: Floating overlay root (cascades to quickInput, suggestWidget, hoverWidget, notifications, breadcrumbPicker, welcomePage.tile)',
      },
      'quickInputTitle.background': {
        role: 'root',
        token: 'bgColor.elevated',
        purpose: 'QuickInput title bar background root',
      },
      'pickerGroup.border': {
        role: 'root',
        token: 'borderColor.default',
        purpose: 'QuickInput group separator root',
      },
      'pickerGroup.foreground': {
        role: 'root',
        token: 'fgColor.default',
        purpose: 'QuickInput group header foreground root',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'peekViewEditor.background': {
        role: 'root',
        token: 'bgColor.elevated',
        purpose: 'Peek view code editor background root',
      },
      'peekViewEditor.matchHighlightBackground': {
        role: 'root',
        token: 'editor.findMatchMediumBg',
        purpose: 'Peek view editor match highlight root',
        status: true,
      },
      'peekViewResult.background': {
        role: 'root',
        token: 'bgColor.elevated',
        purpose: 'Peek view results list background root',
      },
      'peekViewResult.fileForeground': {
        role: 'root',
        token: 'fgColor.default',
        purpose: 'Peek view result filename root',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'peekViewResult.lineForeground': {
        role: 'root',
        token: 'fgColor.muted',
        purpose: 'Peek view result code line root',
        onBg: 'bgColor.elevated',
        minLc: 40,
      },
      'peekViewResult.matchHighlightBackground': {
        role: 'root',
        token: 'editor.findMatchMediumBg',
        purpose: 'Peek view result match highlight root',
        status: true,
      },
      'peekViewResult.selectionBackground': {
        role: 'root',
        token: 'control.bgActive',
        purpose: 'Peek view selected result background root',
      },
      'peekViewResult.selectionForeground': {
        role: 'root',
        token: 'fgColor.default',
        purpose: 'Peek view selected result foreground root',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'peekViewTitle.background': {
        role: 'root',
        token: 'bgColor.inset',
        purpose: 'Peek view title bar background root',
      },
      'peekViewTitleLabel.foreground': {
        role: 'root',
        token: 'fgColor.default',
        purpose: 'Peek view primary title root',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'peekViewTitleDescription.foreground': {
        role: 'root',
        token: 'fgColor.muted',
        purpose: 'Peek view subtitle description root',
        onBg: 'bgColor.inset',
      },
      'tree.indentGuidesStroke': {
        role: 'root',
        token: 'editor.indentGuideBorder',
        purpose:
          'Tree indent guide root (cascades to tree.inactiveIndentGuidesStroke & tab.lastPinnedBorder)',
      },
    },
  },
  {
    id: 'controls-settings-charts-chat',
    title: '10. Form Controls, Scrollbar, Charts & Chat Roots',
    entries: {
      'button.background': {
        role: 'root',
        token: 'bgColor.accentEmphasis',
        purpose:
          'Primary button root (cascades to button.hover, extensionButton.prominent & chat.inputWorkingBorder)',
      },
      'button.foreground': {
        role: 'root',
        token: 'fgColor.onEmphasis',
        purpose:
          'Primary button text root (cascades to extensionButton.prominentForeground)',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'dropdown.background': {
        role: 'root',
        token: 'bgColor.elevated',
        purpose:
          'Dropdown background root (cascades to menu.background & checkbox.background)',
      },
      'dropdown.foreground': {
        role: 'root',
        token: 'fgColor.default',
        purpose:
          'Dropdown foreground root (cascades to menu.foreground & checkbox.foreground)',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'dropdown.border': {
        role: 'root',
        token: 'borderColor.default',
        purpose:
          'Dropdown border root (cascades to checkbox.border & settings.dropdownBorder)',
      },
      'input.background': {
        role: 'root',
        token: 'control.inputBg',
        purpose:
          'Text input background root (mode-asymmetric: recessed in dark, crisp in light)',
      },
      'input.border': {
        role: 'override',
        token: 'borderColor.default',
        purpose:
          'Text input border (default null; cascades to settings.*InputBorder & panelInput.border)',
      },
      'inputOption.activeBorder': {
        role: 'root',
        token: 'borderColor.accentEmphasis',
        purpose: 'Active input toggle border root',
      },
      'inputOption.activeForeground': {
        role: 'root',
        token: 'fgColor.default',
        purpose: 'Active input toggle foreground root',
        onBg: 'control.inputBg',
        minLc: 60,
      },
      'inputOption.hoverBackground': {
        role: 'root',
        token: 'control.bgHover',
        purpose:
          'Input toggle hover background root (cascades to radio.inactiveHoverBackground)',
      },
      'inputValidation.infoBackground': {
        role: 'root',
        token: 'bgColor.infoMuted',
        purpose: 'Input info validation banner fill root',
        status: true,
      },
      'inputValidation.infoBorder': {
        role: 'root',
        token: 'fgColor.info',
        purpose: 'Input info validation banner border root',
        status: true,
      },
      'inputValidation.warningBackground': {
        role: 'root',
        token: 'bgColor.attentionMuted',
        purpose: 'Input warning validation banner fill root',
        status: true,
      },
      'inputValidation.warningBorder': {
        role: 'root',
        token: 'fgColor.attention',
        purpose: 'Input warning validation banner border root',
        status: true,
      },
      'inputValidation.errorBackground': {
        role: 'root',
        token: 'bgColor.dangerMuted',
        purpose: 'Input error validation banner fill root',
        status: true,
      },
      'inputValidation.errorBorder': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Input error validation banner border root',
        status: true,
      },
      'keybindingLabel.background': {
        role: 'root',
        token: 'control.bgActive',
        purpose:
          'Shortcut keycap pill root (overrides hardcoded cool-gray rgba default)',
      },
      'keybindingLabel.foreground': {
        role: 'root',
        token: 'fgColor.default',
        purpose: 'Shortcut keycap label foreground root',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'keybindingLabel.border': {
        role: 'root',
        token: 'borderColor.default',
        purpose: 'Shortcut keycap border root',
      },
      'keybindingLabel.bottomBorder': {
        role: 'root',
        token: 'borderColor.emphasis',
        purpose: 'Shortcut keycap bottom lip root',
      },
      'settings.headerForeground': {
        role: 'root',
        token: 'fgColor.emphasis',
        purpose: 'Settings section header foreground root',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'settings.modifiedItemIndicator': {
        role: 'root',
        token: 'fgColor.attention',
        purpose: 'Modified setting bar indicator root',
        status: true,
      },
      'scrollbar.shadow': {
        role: 'root',
        token: 'shadow.default',
        purpose:
          'Scrollbar shadow root (cascades to sideBar/panel/editor stickyScroll shadows)',
      },
      'scrollbarSlider.background': {
        role: 'root',
        token: 'scrollbar.thumbBg',
        purpose:
          'Scrollbar thumb resting root (cascades to minimapSlider.background)',
      },
      'scrollbarSlider.hoverBackground': {
        role: 'root',
        token: 'scrollbar.thumbHoverBg',
        purpose:
          'Scrollbar thumb hover root (cascades to minimapSlider.hoverBackground)',
      },
      'scrollbarSlider.activeBackground': {
        role: 'root',
        token: 'scrollbar.thumbActiveBg',
        purpose:
          'Scrollbar thumb active root (cascades to minimapSlider.activeBackground)',
      },
      'charts.green': {
        role: 'root',
        token: 'fgColor.success',
        purpose:
          'Chart teal-green root (cascades to confetti.color4; overrides default green)',
        status: true,
      },
      'charts.orange': {
        role: 'root',
        token: 'fgColor.severe',
        purpose: 'Chart warm orange root (cascades to confetti.color2)',
        status: true,
      },
      'charts.purple': {
        role: 'root',
        token: 'syntax.fg.keyword',
        purpose: 'Chart purple/magenta root (cascades to confetti.color6)',
        status: true,
      },
      'chat.slashCommandBackground': {
        role: 'root',
        token: 'bgColor.accentMuted',
        purpose: 'Chat slash command pill background root',
      },
      'chat.slashCommandForeground': {
        role: 'root',
        token: 'fgColor.accent',
        purpose: 'Chat slash command pill foreground root',
        onBg: 'bgColor.default',
      },
      'chat.editedFileForeground': {
        role: 'root',
        token: 'fgColor.attention',
        purpose: 'Chat edited file entry foreground root',
        status: true,
        onBg: 'bgColor.elevated',
      },
      'chat.thinkingShimmer': {
        role: 'root',
        token: 'fgColor.muted',
        purpose: 'Chat thinking shimmer foreground root',
        onBg: 'bgColor.elevated',
        minLc: 40,
      },
      'chat.linesAddedForeground': {
        role: 'root',
        token: 'fgColor.success',
        purpose: 'Chat diff added lines count root (replaces default green)',
        status: true,
        onBg: 'bgColor.elevated',
      },
      'chat.linesRemovedForeground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Chat diff removed lines count root (replaces default red)',
        status: true,
        onBg: 'bgColor.elevated',
      },
      'debugIcon.startForeground': {
        role: 'root',
        token: 'fgColor.success',
        purpose: 'Debug start icon root (replaces default green)',
        status: true,
      },
      'debugIcon.restartForeground': {
        role: 'root',
        token: 'fgColor.success',
        purpose: 'Debug restart icon root (replaces default green)',
        status: true,
      },
      'debugIcon.stopForeground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Debug stop icon root (replaces default red)',
        status: true,
      },
      'debugIcon.disconnectForeground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Debug disconnect icon root (replaces default red)',
        status: true,
      },
      'debugTokenExpression.number': {
        role: 'root',
        token: 'syntax.fg.number',
        purpose:
          'Debug variables numeric value root (replaces default green in light)',
        status: true,
        onBg: 'bgColor.muted',
      },
      'debugTokenExpression.string': {
        role: 'root',
        token: 'syntax.fg.string',
        purpose: 'Debug variables string value root (replaces default red)',
        status: true,
        onBg: 'bgColor.muted',
      },
      'debugTokenExpression.error': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Debug variables error expression root',
        status: true,
        onBg: 'bgColor.muted',
      },
      'debugView.exceptionLabelBackground': {
        role: 'root',
        token: 'bgColor.dangerEmphasis',
        purpose: 'Debug call stack exception badge fill root',
        status: true,
      },
      'debugView.exceptionLabelForeground': {
        role: 'root',
        token: 'fgColor.onEmphasis',
        purpose: 'Debug call stack exception badge text root',
        status: true,
        onBg: 'bgColor.dangerEmphasis',
        minLc: 55,
      },
    },
  },
  {
    id: 'terminal-ansi',
    title: '11. Integrated Terminal & ANSI 16-Color Roots',
    entries: {
      'terminal.background': {
        role: 'override',
        token: 'terminal.bg',
        purpose: 'Zone 3: Integrated terminal background (matches panel)',
      },
      'terminal.foreground': {
        role: 'root',
        token: 'terminal.fg',
        purpose: 'Integrated terminal foreground root',
        onBg: 'terminal.bg',
        minLc: 60,
      },
      'terminalCursor.foreground': {
        role: 'override',
        token: 'editor.cursor',
        purpose: 'Terminal cursor foreground (aligned with editor caret)',
      },
      'terminal.tab.activeBorder': {
        role: 'override',
        token: 'borderColor.accentEmphasis',
        purpose: 'Active terminal tab single-edge accent indicator',
      },
      'terminalCommandDecoration.successBackground': {
        role: 'root',
        token: 'fgColor.success',
        purpose: 'Terminal shell integration succeeded command dot root',
        status: true,
      },
      'terminalCommandDecoration.errorBackground': {
        role: 'root',
        token: 'fgColor.danger',
        purpose: 'Terminal shell integration failed command dot root',
        status: true,
      },
      'terminal.ansiBlack': {
        role: 'root',
        token: 'terminal.ansiBlack',
        purpose: 'ANSI 0 Black root',
        status: true,
      },
      'terminal.ansiRed': {
        role: 'root',
        token: 'terminal.ansiRed',
        purpose: 'ANSI 1 Red root',
        status: true,
      },
      'terminal.ansiGreen': {
        role: 'root',
        token: 'terminal.ansiGreen',
        purpose: 'ANSI 2 Teal-Green root (deuteranopia-safe)',
        status: true,
      },
      'terminal.ansiYellow': {
        role: 'root',
        token: 'terminal.ansiYellow',
        purpose: 'ANSI 3 Yellow root (light-mode calibrated)',
        status: true,
      },
      'terminal.ansiBlue': {
        role: 'root',
        token: 'terminal.ansiBlue',
        purpose: 'ANSI 4 Blue root',
        status: true,
      },
      'terminal.ansiMagenta': {
        role: 'root',
        token: 'terminal.ansiMagenta',
        purpose: 'ANSI 5 Magenta root',
        status: true,
      },
      'terminal.ansiCyan': {
        role: 'root',
        token: 'terminal.ansiCyan',
        purpose: 'ANSI 6 Cyan root',
        status: true,
      },
      'terminal.ansiWhite': {
        role: 'root',
        token: 'terminal.ansiWhite',
        purpose: 'ANSI 7 White root (light-mode inverted)',
        status: true,
      },
      'terminal.ansiBrightBlack': {
        role: 'root',
        token: 'terminal.ansiBrightBlack',
        purpose: 'ANSI 8 Bright Black root',
        status: true,
      },
      'terminal.ansiBrightRed': {
        role: 'root',
        token: 'terminal.ansiBrightRed',
        purpose: 'ANSI 9 Bright Red root',
        status: true,
      },
      'terminal.ansiBrightGreen': {
        role: 'root',
        token: 'terminal.ansiBrightGreen',
        purpose: 'ANSI 10 Bright Teal-Green root',
        status: true,
      },
      'terminal.ansiBrightYellow': {
        role: 'root',
        token: 'terminal.ansiBrightYellow',
        purpose: 'ANSI 11 Bright Yellow root (warm orange/caramel)',
        status: true,
      },
      'terminal.ansiBrightBlue': {
        role: 'root',
        token: 'terminal.ansiBrightBlue',
        purpose: 'ANSI 12 Bright Blue root',
        status: true,
      },
      'terminal.ansiBrightMagenta': {
        role: 'root',
        token: 'terminal.ansiBrightMagenta',
        purpose: 'ANSI 13 Bright Magenta root',
        status: true,
      },
      'terminal.ansiBrightCyan': {
        role: 'root',
        token: 'terminal.ansiBrightCyan',
        purpose: 'ANSI 14 Bright Cyan root',
        status: true,
      },
      'terminal.ansiBrightWhite': {
        role: 'root',
        token: 'terminal.ansiBrightWhite',
        purpose: 'ANSI 15 Bright White root',
        status: true,
      },
    },
  },
];

/**
 * Flattened, frozen lookup table of all Root-Only VS Code workbench slots.
 * Guarantees key uniqueness and forbids re-introducing omitted derived/phantom keys.
 */
const omittedSet = new Set(VSCODE_OMITTED_DERIVED_KEYS);

export const VSCODE_WORKBENCH_SCHEMA = Object.freeze(
  VSCODE_WORKBENCH_SCHEMA_SECTIONS.reduce((acc, section) => {
    for (const [colorKey, def] of Object.entries(section.entries)) {
      if (omittedSet.has(colorKey)) {
        throw new Error(
          `Derived/phantom key "${colorKey}" must not be added to root-only VS Code schema.`,
        );
      }
      if (acc[colorKey]) {
        throw new Error(
          `Duplicate VS Code workbench schema key "${colorKey}" in section "${section.id}".`,
        );
      }
      acc[colorKey] = Object.freeze({
        role: def.role,
        token: def.token,
        purpose: def.purpose,
        status: Boolean(def.status),
        onBg: def.onBg ?? null,
        minLc: def.minLc ?? 45,
        section: section.id,
      });
    }
    return acc;
  }, {}),
);
