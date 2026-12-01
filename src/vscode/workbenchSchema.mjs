/**
 * Clean-Room Declarative VS Code 2026 Workbench Mapping Schema.
 *
 * Derived directly from the full inheritance union of microsoft/vscode
 * official `2026-light.json` and `2026-dark.json`
 * (`2026-* -> *_modern -> *_plus -> *_vs`, 360 official slots),
 * plus 35 Hakimi extensions (ANSI 16-color, 4-zone/diagnostics, and
 * warm-surface fallback isolation = 395 total slots, 78 status/a11y slots).
 *
 * Every slot binds strictly to a GitHub Primer Primitives semantic token path
 * from `src/tokens/` (zero hardcoded colors), balancing official 2026
 * structural coverage with Hakimi's low-fatigue warm/deuteranopia principles:
 * - Official 2026 neutral icons (`icon.foreground: fgColor.muted`) and
 *   connected tab border bridging (`tab.border` + `tab.activeBorder`)
 * - Mode-asymmetric `control.inputBg` (recessed in dark, crisp in light)
 * - Scarcity of emphasis fills (buttons/badges only; lists & QuickInput use
 *   unified soft `control.bgActive` with preserved `fgColor.accent` highlights)
 * - Zero blue focus-ring clutter on lists/menus/suggest (`borderColor.transparent`)
 *   and calm `control.focusBorder` on text inputs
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

export const VSCODE_WORKBENCH_SCHEMA_SECTIONS = [
  {
    id: 'base-surface',
    title: '1. Base, Icon, Surface & Widget',
    source: 'official-2026',
    entries: {
      foreground: {
        token: 'fgColor.default',
        purpose: 'Global default foreground text color',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      disabledForeground: {
        token: 'fgColor.subtle',
        purpose: 'Disabled control foreground color',
        onBg: 'bgColor.default',
        minLc: 20,
      },
      errorForeground: {
        token: 'fgColor.danger',
        purpose: 'Global error message foreground color',
        status: true,
        onBg: 'bgColor.default',
      },
      descriptionForeground: {
        token: 'fgColor.muted',
        purpose: 'Secondary descriptive text foreground color',
        onBg: 'bgColor.default',
      },
      focusBorder: {
        token: 'control.focusBorder',
        purpose:
          'Keyboard focus border for text inputs (calm Hakimi emphasis border)',
      },
      'icon.foreground': {
        token: 'fgColor.muted',
        purpose:
          'Default workbench icon foreground (official 2026 neutral role)',
        onBg: 'bgColor.muted',
      },
      'widget.border': {
        token: 'borderColor.default',
        purpose: 'Border for floating editor widgets (Find/Replace, etc.)',
      },
      'widget.shadow': {
        token: 'shadow.default',
        purpose: 'Shadow for floating widgets',
      },
      'surface.background': {
        token: 'bgColor.default',
        purpose: 'Modern UI shared card surface background',
      },
      'surface.foreground': {
        token: 'fgColor.default',
        purpose: 'Modern UI shared card surface foreground',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'surface.border': {
        token: 'borderColor.default',
        purpose: 'Modern UI shared floating surface border',
      },
      'browser.border': {
        token: 'borderColor.transparent',
        purpose: 'Built-in browser view border',
      },
    },
  },
  {
    id: 'text',
    title: '2. Rich Text & Markdown',
    source: 'official-2026',
    entries: {
      'textBlockQuote.background': {
        token: 'bgColor.muted',
        purpose: 'Blockquote container background',
      },
      'textBlockQuote.border': {
        token: 'borderColor.emphasis',
        purpose: 'Blockquote left accent border',
      },
      'textCodeBlock.background': {
        token: 'bgColor.elevated',
        purpose: 'Fenced code block background',
      },
      'textLink.foreground': {
        token: 'fgColor.accent',
        purpose: 'Hyperlink default foreground',
        onBg: 'bgColor.default',
      },
      'textLink.activeForeground': {
        token: 'control.accentFgHover',
        purpose: 'Hyperlink hover/active foreground',
        onBg: 'bgColor.default',
      },
      'textPreformat.foreground': {
        token: 'syntax.fg.keyword',
        purpose: 'Inline preformatted code foreground',
        onBg: 'bgColor.default',
      },
      'textPreformat.background': {
        token: 'bgColor.neutralMuted',
        purpose: 'Inline preformatted code pill background',
      },
      'textSeparator.foreground': {
        token: 'borderColor.default',
        purpose: 'Horizontal text divider color',
      },
    },
  },
  {
    id: 'titlebar-menu-commandcenter',
    title: '3. TitleBar, Menu, CommandCenter & Toolbar',
    source: 'official-2026',
    entries: {
      'titleBar.activeBackground': {
        token: 'bgColor.inset',
        purpose: 'Zone 1: Active window title bar background (matches footer)',
      },
      'titleBar.activeForeground': {
        token: 'fgColor.default',
        purpose: 'Active window title bar foreground',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'titleBar.inactiveBackground': {
        token: 'bgColor.inset',
        purpose: 'Inactive window title bar background',
      },
      'titleBar.inactiveForeground': {
        token: 'fgColor.muted',
        purpose: 'Inactive window title bar foreground',
        onBg: 'bgColor.inset',
      },
      'titleBar.border': {
        token: 'borderColor.default',
        purpose: 'Title bar bottom divider',
      },
      'menubar.selectionBackground': {
        token: 'control.bgHover',
        purpose: 'Menu bar item hover/selected background',
      },
      'menubar.selectionForeground': {
        token: 'fgColor.default',
        purpose: 'Menu bar item hover/selected foreground',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'menu.background': {
        token: 'bgColor.elevated',
        purpose: 'Context and dropdown menu background',
      },
      'menu.foreground': {
        token: 'fgColor.default',
        purpose: 'Menu item default foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'menu.border': {
        token: 'borderColor.default',
        purpose: 'Menu container outer border',
      },
      'menu.separatorBackground': {
        token: 'borderColor.default',
        purpose: 'Menu item group separator',
      },
      'menu.selectionBackground': {
        token: 'control.bgActive',
        purpose: 'Selected menu item background',
      },
      'menu.selectionForeground': {
        token: 'fgColor.default',
        purpose: 'Selected menu item foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'menu.selectionBorder': {
        token: 'borderColor.transparent',
        purpose:
          'Selected menu item border (transparent to avoid blue focus boxes)',
      },
      'commandCenter.background': {
        token: 'bgColor.translucent',
        purpose: 'Title bar Command Center input background',
      },
      'commandCenter.activeBackground': {
        token: 'control.inputBg',
        purpose: 'Command Center hover/active background',
      },
      'commandCenter.foreground': {
        token: 'fgColor.default',
        purpose: 'Command Center default foreground',
        onBg: 'control.inputBg',
        minLc: 60,
      },
      'commandCenter.activeForeground': {
        token: 'fgColor.default',
        purpose: 'Command Center active foreground',
        onBg: 'control.inputBg',
        minLc: 60,
      },
      'commandCenter.border': {
        token: 'borderColor.default',
        purpose: 'Command Center default border',
      },
      'commandCenter.activeBorder': {
        token: 'borderColor.emphasis',
        purpose: 'Command Center hover/active border',
      },
      'toolbar.hoverBackground': {
        token: 'control.bgHover',
        purpose: 'Toolbar action button hover background',
      },
      'toolbar.activeBackground': {
        token: 'control.bgActive',
        purpose: 'Toolbar action button pressed background',
      },
      'actionBar.toggledBackground': {
        token: 'control.bgSelected',
        purpose: 'Toggled action bar button background',
      },
    },
  },
  {
    id: 'activitybar-badges',
    title: '4. ActivityBar, Badges & ProgressBar',
    source: 'official-2026',
    entries: {
      'activityBar.background': {
        token: 'bgColor.muted',
        purpose:
          'Zone 2: Activity bar background (unified with primary sidebar)',
      },
      'activityBar.foreground': {
        token: 'fgColor.default',
        purpose:
          'Active activity bar icon foreground (official 2026 neutral role)',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'activityBar.inactiveForeground': {
        token: 'fgColor.muted',
        purpose: 'Inactive activity bar icon foreground',
        onBg: 'bgColor.muted',
      },
      'activityBar.border': {
        token: 'borderColor.default',
        purpose: 'Activity bar divider border',
      },
      'activityBar.activeBackground': {
        token: 'control.bgHover',
        purpose: 'Active activity bar item background',
      },
      'activityBar.activeBorder': {
        token: 'borderColor.accentEmphasis',
        purpose: 'Active activity bar item indicator stroke',
      },
      'activityBar.activeFocusBorder': {
        token: 'borderColor.transparent',
        purpose:
          'Focused activity bar item border (transparent to avoid box clutter)',
      },
      'activityBarTop.activeBorder': {
        token: 'borderColor.accentEmphasis',
        purpose: 'Top-position activity bar active underline',
      },
      'activityBarTop.inactiveForeground': {
        token: 'fgColor.muted',
        purpose: 'Top-position activity bar inactive icon/text foreground',
        onBg: 'bgColor.muted',
      },
      'activityBarBadge.background': {
        token: 'bgColor.accentEmphasis',
        purpose: 'Activity bar counter badge fill',
      },
      'activityBarBadge.foreground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Activity bar counter badge text',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'activityErrorBadge.background': {
        token: 'bgColor.dangerEmphasis',
        purpose: 'Activity bar error badge fill',
        status: true,
      },
      'activityErrorBadge.foreground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Activity bar error badge text',
        status: true,
        onBg: 'bgColor.dangerEmphasis',
        minLc: 55,
      },
      'activityWarningBadge.background': {
        token: 'bgColor.attentionEmphasis',
        purpose: 'Activity bar warning badge fill',
        status: true,
      },
      'activityWarningBadge.foreground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Activity bar warning badge text',
        status: true,
        onBg: 'bgColor.attentionEmphasis',
        minLc: 60,
      },
      'modernActivityBar.border': {
        token: 'borderColor.default',
        purpose: 'Modern UI vertical activity bar border',
      },
      'modernActivityBarItem.activeBackground': {
        token: 'control.bgActive',
        purpose: 'Modern UI activity bar active item pill background',
      },
      'modernActivityBarItem.activeForeground': {
        token: 'fgColor.default',
        purpose: 'Modern UI activity bar active item icon foreground',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'modernActivityBarItem.hoverBackground': {
        token: 'control.bgHover',
        purpose: 'Modern UI activity bar hovered item background',
      },
      'modernActivityBarItem.hoverForeground': {
        token: 'fgColor.default',
        purpose: 'Modern UI activity bar hovered item icon foreground',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'badge.background': {
        token: 'bgColor.accentEmphasis',
        purpose: 'Global counter badge fill',
      },
      'badge.foreground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Global counter badge text',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'progressBar.background': {
        token: 'bgColor.accentEmphasis',
        purpose: 'Long-running operation progress bar fill',
      },
    },
  },
  {
    id: 'sidebar',
    title: '5. Primary SideBar',
    source: 'official-2026',
    entries: {
      'sideBar.background': {
        token: 'bgColor.muted',
        purpose: 'Zone 2: Primary sidebar background',
      },
      'sideBar.foreground': {
        token: 'fgColor.default',
        purpose: 'Primary sidebar default foreground',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'sideBar.border': {
        token: 'borderColor.default',
        purpose: 'Primary sidebar separating border',
      },
      'sideBarTitle.foreground': {
        token: 'fgColor.default',
        purpose: 'Primary sidebar header title foreground',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'sideBarSectionHeader.background': {
        token: 'bgColor.muted',
        purpose: 'Sidebar collapsible section header background',
      },
      'sideBarSectionHeader.foreground': {
        token: 'fgColor.default',
        purpose: 'Sidebar collapsible section header foreground',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'sideBarSectionHeader.border': {
        token: 'borderColor.default',
        purpose: 'Sidebar collapsible section header border',
      },
      'sideBarStickyScroll.shadow': {
        token: 'shadow.default',
        purpose: 'Sidebar sticky scroll shadow',
      },
    },
  },
  {
    id: 'panel-statusbar',
    title: '6. Panel, StatusBar & DebugToolBar',
    source: 'official-2026',
    entries: {
      'panel.background': {
        token: 'bgColor.elevated',
        purpose: 'Zone 3: Bottom panel (output/problems/terminal) background',
      },
      'panel.border': {
        token: 'borderColor.default',
        purpose: 'Bottom panel top divider border',
      },
      'panelInput.border': {
        token: 'borderColor.default',
        purpose: 'Input box border inside panel views',
      },
      'panelSection.border': {
        token: 'borderColor.default',
        purpose: 'Panel sub-section divider border',
      },
      'panelSectionHeader.border': {
        token: 'borderColor.default',
        purpose: 'Panel sub-section header border',
      },
      'panelStickyScroll.shadow': {
        token: 'shadow.default',
        purpose: 'Panel sticky scroll shadow',
      },
      'panelTitle.activeBorder': {
        token: 'borderColor.accentEmphasis',
        purpose: 'Active panel tab indicator border',
      },
      'panelTitle.activeForeground': {
        token: 'fgColor.default',
        purpose: 'Active panel tab title foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'panelTitle.inactiveForeground': {
        token: 'fgColor.muted',
        purpose: 'Inactive panel tab title foreground',
        onBg: 'bgColor.elevated',
        minLc: 40,
      },
      'debugToolBar.background': {
        token: 'bgColor.elevated',
        purpose: 'Floating debug toolbar background',
      },
      'statusBar.background': {
        token: 'bgColor.inset',
        purpose: 'Zone 1: Status bar background (strictly matches TitleBar)',
      },
      'statusBar.inactiveBackground': {
        token: 'bgColor.inset',
        purpose: 'Inactive window status bar background',
      },
      'statusBar.foreground': {
        token: 'fgColor.default',
        purpose: 'Status bar default foreground',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'statusBar.border': {
        token: 'borderColor.default',
        purpose: 'Status bar top divider border',
      },
      'statusBar.focusBorder': {
        token: 'borderColor.transparent',
        purpose:
          'Status bar keyboard focus border (transparent to avoid blue box)',
      },
      'statusBar.noFolderBackground': {
        token: 'bgColor.inset',
        purpose: 'Status bar background when no folder is open',
      },
      'statusBar.noFolderForeground': {
        token: 'fgColor.default',
        purpose: 'Status bar foreground when no folder is open',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'statusBar.debuggingBackground': {
        token: 'bgColor.attentionEmphasis',
        purpose: 'Status bar warning fill during active debugging',
        status: true,
      },
      'statusBar.debuggingForeground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Status bar foreground during active debugging',
        status: true,
        onBg: 'bgColor.attentionEmphasis',
        minLc: 60,
      },
      'statusBarItem.hoverBackground': {
        token: 'control.bgHover',
        purpose: 'Status bar item hover background',
      },
      'statusBarItem.hoverForeground': {
        token: 'fgColor.default',
        purpose: 'Status bar item hover foreground',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'statusBarItem.activeBackground': {
        token: 'control.bgActive',
        purpose: 'Status bar item pressed background',
      },
      'statusBarItem.compactHoverBackground': {
        token: 'control.bgHover',
        purpose: 'Compact status bar compound item hover background',
      },
      'statusBarItem.focusBorder': {
        token: 'borderColor.transparent',
        purpose:
          'Status bar item keyboard focus border (transparent to avoid blue box)',
      },
      'statusBarItem.prominentBackground': {
        token: 'control.bgActive',
        purpose: 'Prominent status bar item calm interactive background',
      },
      'statusBarItem.prominentForeground': {
        token: 'fgColor.default',
        purpose: 'Prominent status bar item foreground',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'statusBarItem.prominentHoverBackground': {
        token: 'control.bgHover',
        purpose: 'Prominent status bar item hover background',
      },
      'statusBarItem.prominentHoverForeground': {
        token: 'fgColor.default',
        purpose: 'Prominent status bar item hover foreground',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'statusBarItem.remoteBackground': {
        token: 'bgColor.accentEmphasis',
        purpose: 'Remote window indicator fill',
      },
      'statusBarItem.remoteForeground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Remote window indicator foreground',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'statusBarItem.remoteHoverBackground': {
        token: 'control.accentBgHover',
        purpose: 'Remote window indicator hover fill',
      },
      'statusBarItem.remoteHoverForeground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Remote window indicator hover foreground',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'statusBarItem.errorBackground': {
        token: 'bgColor.dangerEmphasis',
        purpose: 'Status bar error item fill',
        status: true,
      },
      'statusBarItem.errorHoverBackground': {
        token: 'bgColor.dangerEmphasis',
        purpose: 'Status bar error item hover fill',
        status: true,
      },
    },
  },
  {
    id: 'editor-gutter-breadcrumb',
    title: '7. Editor Canvas, Gutter, OverviewRuler & Breadcrumb',
    source: 'official-2026',
    entries: {
      'editor.background': {
        token: 'bgColor.default',
        purpose: 'Zone 4: Primary editor canvas anchor background',
      },
      'editor.foreground': {
        token: 'fgColor.default',
        purpose: 'Primary editor body foreground',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'editor.placeholder.foreground': {
        token: 'fgColor.subtle',
        purpose: 'Empty editor placeholder hint foreground',
        onBg: 'bgColor.default',
        minLc: 20,
      },
      'editorCursor.foreground': {
        token: 'editor.cursor',
        purpose: 'Editor text caret color',
      },
      'editorLineNumber.foreground': {
        token: 'editor.lineNumberFg',
        purpose: 'Inactive editor line number foreground',
        onBg: 'bgColor.default',
        minLc: 20,
      },
      'editorLineNumber.activeForeground': {
        token: 'editor.lineNumberActiveFg',
        purpose: 'Current active line number foreground',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'editor.selectionBackground': {
        token: 'editor.selectionBg',
        purpose: 'Active editor text selection background',
      },
      'editor.inactiveSelectionBackground': {
        token: 'editor.selectionInactiveBg',
        purpose: 'Unfocused editor text selection background',
      },
      'editor.selectionHighlightBackground': {
        token: 'editor.wordHighlightBg',
        purpose: 'Matches of currently selected text background',
      },
      'editor.wordHighlightBackground': {
        token: 'editor.wordHighlightBg',
        purpose: 'Symbol read-access highlight background',
      },
      'editor.wordHighlightStrongBackground': {
        token: 'editor.wordHighlightStrongBg',
        purpose: 'Symbol write-access highlight background',
      },
      'editor.findMatchBackground': {
        token: 'editor.findMatchBg',
        purpose: 'Current search match highlight background',
        status: true,
      },
      'editor.findMatchBorder': {
        token: 'borderColor.accentEmphasis',
        purpose: 'Current search match highlight border',
      },
      'editor.findMatchHighlightBackground': {
        token: 'editor.findMatchMutedBg',
        purpose: 'Other search matches highlight background',
        status: true,
      },
      'editor.findRangeHighlightBackground': {
        token: 'control.bgHover',
        purpose: 'Find-in-selection range background',
      },
      'editor.hoverHighlightBackground': {
        token: 'control.bgHover',
        purpose: 'Symbol hover highlight background',
      },
      'editor.lineHighlightBackground': {
        token: 'editor.lineHighlightBg',
        purpose: 'Current cursor line background highlight',
      },
      'editor.rangeHighlightBackground': {
        token: 'control.bgHover',
        purpose: 'Command/jump target range line background',
      },
      'editorLink.activeForeground': {
        token: 'fgColor.accent',
        purpose: 'Active clickable symbol/link foreground',
        onBg: 'bgColor.default',
      },
      'editorWhitespace.foreground': {
        token: 'editor.whitespaceFg',
        purpose: 'Visible whitespace glyph color',
      },
      'editorIndentGuide.background1': {
        token: 'editor.indentGuideBorder',
        purpose: 'Inactive indentation guide stroke',
      },
      'editorIndentGuide.activeBackground1': {
        token: 'editor.indentGuideActiveBorder',
        purpose: 'Active block indentation guide stroke',
      },
      'editorRuler.foreground': {
        token: 'borderColor.muted',
        purpose: 'Vertical column ruler stroke',
      },
      'editorCodeLens.foreground': {
        token: 'fgColor.muted',
        purpose: 'Inline CodeLens hint foreground',
        onBg: 'bgColor.default',
      },
      'editorBracketMatch.background': {
        token: 'editor.bracketMatchBg',
        purpose: 'Matching bracket background',
      },
      'editorBracketMatch.border': {
        token: 'borderColor.accentEmphasis',
        purpose: 'Matching bracket outline border',
      },
      'editorGutter.background': {
        token: 'bgColor.default',
        purpose: 'Line number & fold gutter background (seamless with canvas)',
      },
      'editorGutter.addedBackground': {
        token: 'bgColor.successEmphasis',
        purpose: 'Gutter Git added lines indicator',
        status: true,
      },
      'editorGutter.modifiedBackground': {
        token: 'bgColor.attentionEmphasis',
        purpose: 'Gutter Git modified lines indicator',
        status: true,
      },
      'editorGutter.deletedBackground': {
        token: 'bgColor.dangerEmphasis',
        purpose: 'Gutter Git deleted lines indicator',
        status: true,
      },
      'editorOverviewRuler.border': {
        token: 'borderColor.default',
        purpose: 'Right overview ruler left border',
      },
      'editorOverviewRuler.addedForeground': {
        token: 'fgColor.success',
        purpose: 'Overview ruler Git added marker',
        status: true,
      },
      'editorOverviewRuler.modifiedForeground': {
        token: 'fgColor.attention',
        purpose: 'Overview ruler Git modified marker',
        status: true,
      },
      'editorOverviewRuler.deletedForeground': {
        token: 'fgColor.danger',
        purpose: 'Overview ruler Git deleted marker',
        status: true,
      },
      'editorOverviewRuler.errorForeground': {
        token: 'fgColor.danger',
        purpose: 'Overview ruler error diagnostic marker',
        status: true,
      },
      'editorOverviewRuler.warningForeground': {
        token: 'fgColor.attention',
        purpose: 'Overview ruler warning diagnostic marker',
        status: true,
      },
      'editorOverviewRuler.findMatchForeground': {
        token: 'fgColor.accent',
        purpose: 'Overview ruler search match marker',
      },
      'editorStickyScroll.background': {
        token: 'bgColor.default',
        purpose: 'Sticky scroll pinned header background',
      },
      'editorStickyScroll.border': {
        token: 'borderColor.default',
        purpose: 'Sticky scroll bottom border',
      },
      'editorStickyScroll.shadow': {
        token: 'shadow.default',
        purpose: 'Sticky scroll drop shadow',
      },
      'editorStickyScrollHover.background': {
        token: 'control.bgHover',
        purpose: 'Sticky scroll hovered line background',
      },
      'editorCommentsWidget.rangeBackground': {
        token: 'bgColor.accentMuted',
        purpose: 'Review comment thread code range highlight',
      },
      'editorCommentsWidget.rangeActiveBackground': {
        token: 'editor.selectionInactiveBg',
        purpose: 'Active review comment thread code range highlight',
      },
      'breadcrumb.background': {
        token: 'bgColor.default',
        purpose: 'Breadcrumb navigation bar background',
      },
      'breadcrumb.foreground': {
        token: 'fgColor.muted',
        purpose: 'Breadcrumb item default foreground',
        onBg: 'bgColor.default',
      },
      'breadcrumb.focusForeground': {
        token: 'fgColor.default',
        purpose: 'Breadcrumb item focused foreground',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'breadcrumb.activeSelectionForeground': {
        token: 'fgColor.default',
        purpose:
          'Breadcrumb active selection foreground (official 2026 neutral role)',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'breadcrumbPicker.background': {
        token: 'bgColor.elevated',
        purpose: 'Breadcrumb dropdown picker background',
      },
    },
  },
  {
    id: 'tabs-editorgroup',
    title: '8. EditorGroup & Connected Tabs',
    source: 'official-2026',
    entries: {
      'editorGroup.border': {
        token: 'borderColor.default',
        purpose: 'Divider border between split editor groups',
      },
      'editorGroupHeader.tabsBackground': {
        token: 'bgColor.inset',
        purpose: 'Zone 1: Tab strip trough background (unified with TitleBar)',
      },
      'editorGroupHeader.connectedTabsBackground': {
        token: 'bgColor.inset',
        purpose: 'Modern UI connected tab strip trough background',
      },
      'editorGroupHeader.tabsBorder': {
        token: 'borderColor.default',
        purpose:
          'Tab bar bottom divider (official 2026 role; bridged by active tab)',
      },
      'tab.activeBackground': {
        token: 'bgColor.default',
        purpose: 'Active tab background (seamless with editor canvas)',
      },
      'tab.activeForeground': {
        token: 'fgColor.default',
        purpose: 'Active tab label foreground',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'tab.activeBorder': {
        token: 'bgColor.default',
        purpose:
          'Active tab bottom bridge matching canvas (official 2026 seamless merge)',
      },
      'tab.activeBorderTop': {
        token: 'borderColor.accentEmphasis',
        purpose: 'Active tab top accent indicator',
      },
      'tab.inactiveBackground': {
        token: 'bgColor.inset',
        purpose: 'Inactive tab background',
      },
      'tab.inactiveForeground': {
        token: 'fgColor.muted',
        purpose: 'Inactive tab label foreground',
        onBg: 'bgColor.inset',
      },
      'tab.hoverBackground': {
        token: 'control.bgHover',
        purpose: 'Hovered tab background',
      },
      'tab.hoverForeground': {
        token: 'fgColor.default',
        purpose: 'Hovered tab label foreground',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'tab.border': {
        token: 'borderColor.default',
        purpose: 'Tab edge/shoulder stroke (official 2026 role)',
      },
      'tab.divider': {
        token: 'borderColor.default',
        purpose: 'Modern UI subtle vertical divider between inactive tabs',
      },
      'tab.lastPinnedBorder': {
        token: 'borderColor.default',
        purpose: 'Right divider after the last pinned tab',
      },
      'tab.selectedBackground': {
        token: 'control.bgSelected',
        purpose: 'Multi-selected tab background',
      },
      'tab.selectedForeground': {
        token: 'fgColor.default',
        purpose: 'Multi-selected tab label foreground',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'tab.selectedBorderTop': {
        token: 'borderColor.accentMuted',
        purpose: 'Multi-selected tab top indicator border',
      },
      'tab.unfocusedActiveBackground': {
        token: 'bgColor.default',
        purpose: 'Active tab background in an unfocused editor group',
      },
      'tab.unfocusedActiveForeground': {
        token: 'fgColor.muted',
        purpose: 'Active tab label in an unfocused editor group',
        onBg: 'bgColor.default',
      },
      'tab.unfocusedActiveBorder': {
        token: 'bgColor.default',
        purpose: 'Unfocused active tab bottom bridge matching canvas',
      },
      'tab.unfocusedActiveBorderTop': {
        token: 'borderColor.transparent',
        purpose: 'Unfocused active tab top border',
      },
      'tab.unfocusedInactiveBackground': {
        token: 'bgColor.inset',
        purpose: 'Inactive tab background in an unfocused editor group',
      },
      'tab.unfocusedInactiveForeground': {
        token: 'fgColor.subtle',
        purpose: 'Inactive tab label in an unfocused editor group',
        onBg: 'bgColor.inset',
        minLc: 20,
      },
      'tab.unfocusedHoverBackground': {
        token: 'control.bgHover',
        purpose: 'Hovered tab background in an unfocused editor group',
      },
    },
  },
  {
    id: 'diff-git-status',
    title: '9. Diff, Git Decorations & Ports (Deuteranopia Status Takeover)',
    source: 'official-2026',
    entries: {
      'diffEditor.insertedTextBackground': {
        token: 'diff.additionTextBg',
        purpose: 'Diff inline inserted characters highlight',
        status: true,
      },
      'diffEditor.removedTextBackground': {
        token: 'diff.deletionTextBg',
        purpose: 'Diff inline removed characters highlight',
        status: true,
      },
      'diffEditor.insertedLineBackground': {
        token: 'diff.additionLineBg',
        purpose: 'Diff inserted whole-line background',
        status: true,
      },
      'diffEditor.removedLineBackground': {
        token: 'diff.deletionLineBg',
        purpose: 'Diff removed whole-line background',
        status: true,
      },
      'diffEditor.unchangedRegionBackground': {
        token: 'bgColor.muted',
        purpose: 'Diff collapsed unchanged region background',
      },
      'gitDecoration.addedResourceForeground': {
        token: 'fgColor.success',
        purpose: 'Explorer Git added file foreground',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.untrackedResourceForeground': {
        token: 'fgColor.success',
        purpose: 'Explorer Git untracked file foreground',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.modifiedResourceForeground': {
        token: 'fgColor.attention',
        purpose: 'Explorer Git modified file foreground',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.stageModifiedResourceForeground': {
        token: 'fgColor.attention',
        purpose: 'Explorer Git staged modified file foreground',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.deletedResourceForeground': {
        token: 'fgColor.danger',
        purpose: 'Explorer Git deleted file foreground',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.stageDeletedResourceForeground': {
        token: 'fgColor.danger',
        purpose: 'Explorer Git staged deleted file foreground',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.conflictingResourceForeground': {
        token: 'fgColor.severe',
        purpose: 'Explorer Git merge conflict file foreground',
        status: true,
        onBg: 'bgColor.muted',
      },
      'gitDecoration.ignoredResourceForeground': {
        token: 'fgColor.subtle',
        purpose: 'Explorer Git ignored file foreground',
        onBg: 'bgColor.muted',
        minLc: 20,
      },
      'ports.iconRunningProcessForeground': {
        token: 'fgColor.success',
        purpose:
          'Forwarded port running process icon (takes over default green)',
        status: true,
        onBg: 'bgColor.elevated',
      },
      'problemsWarningIcon.foreground': {
        token: 'fgColor.attention',
        purpose: 'Problems panel warning icon foreground',
        status: true,
        onBg: 'bgColor.elevated',
      },
    },
  },
  {
    id: 'list-widgets-peek',
    title: '10. List, Suggest, QuickInput & PeekView',
    source: 'official-2026',
    entries: {
      'list.activeSelectionBackground': {
        token: 'control.bgActive',
        purpose: 'Focused list/tree selected row background',
      },
      'list.activeSelectionForeground': {
        token: 'fgColor.default',
        purpose: 'Focused list/tree selected row foreground',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'list.activeSelectionIconForeground': {
        token: 'fgColor.default',
        purpose: 'Focused list/tree selected row icon foreground',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'list.inactiveSelectionBackground': {
        token: 'control.bgSelected',
        purpose: 'Unfocused list/tree selected row background',
      },
      'list.inactiveSelectionForeground': {
        token: 'fgColor.default',
        purpose: 'Unfocused list/tree selected row foreground',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'list.hoverBackground': {
        token: 'control.bgHover',
        purpose: 'Hovered list/tree row background',
      },
      'list.hoverForeground': {
        token: 'fgColor.default',
        purpose: 'Hovered list/tree row foreground',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'list.focusBackground': {
        token: 'control.bgHover',
        purpose: 'Keyboard-focused list/tree row background',
      },
      'list.focusForeground': {
        token: 'fgColor.default',
        purpose: 'Keyboard-focused list/tree row foreground',
        onBg: 'bgColor.muted',
        minLc: 60,
      },
      'list.focusOutline': {
        token: 'borderColor.transparent',
        purpose:
          'Keyboard-focused list/tree row outline (transparent to avoid blue box)',
      },
      'list.focusAndSelectionOutline': {
        token: 'borderColor.transparent',
        purpose:
          'Focused and selected list/tree row outline (transparent to avoid blue box)',
      },
      'list.highlightForeground': {
        token: 'fgColor.accent',
        purpose: 'List filter match substring highlight foreground',
        onBg: 'bgColor.muted',
      },
      'list.dropBackground': {
        token: 'control.dropTargetBg',
        purpose: 'List drag-and-drop target background',
      },
      'list.invalidItemForeground': {
        token: 'fgColor.subtle',
        purpose: 'Invalid list item (e.g. broken root) foreground',
        onBg: 'bgColor.muted',
        minLc: 20,
      },
      'list.errorForeground': {
        token: 'fgColor.danger',
        purpose: 'List item containing errors foreground',
        status: true,
        onBg: 'bgColor.muted',
      },
      'list.warningForeground': {
        token: 'fgColor.attention',
        purpose: 'List item containing warnings foreground',
        status: true,
        onBg: 'bgColor.muted',
      },
      'listFilterWidget.shadow': {
        token: 'shadow.default',
        purpose: 'List quick-filter popup shadow',
      },
      'editorWidget.background': {
        token: 'bgColor.elevated',
        purpose: 'Editor overlay widget (Find/Replace) background',
      },
      'editorWidget.foreground': {
        token: 'fgColor.default',
        purpose: 'Editor overlay widget foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'editorWidget.border': {
        token: 'borderColor.default',
        purpose: 'Editor overlay widget border',
      },
      'editorSuggestWidget.background': {
        token: 'bgColor.elevated',
        purpose: 'Code completion popup background',
      },
      'editorSuggestWidget.border': {
        token: 'borderColor.default',
        purpose: 'Code completion popup border',
      },
      'editorSuggestWidget.foreground': {
        token: 'fgColor.default',
        purpose: 'Code completion item foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'editorSuggestWidget.highlightForeground': {
        token: 'fgColor.accent',
        purpose: 'Code completion matched prefix highlight',
        onBg: 'bgColor.elevated',
      },
      'editorSuggestWidget.selectedBackground': {
        token: 'control.bgActive',
        purpose: 'Selected completion item background',
      },
      'editorSuggestWidget.selectedForeground': {
        token: 'fgColor.default',
        purpose: 'Selected completion item foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'editorSuggestWidget.selectedIconForeground': {
        token: 'fgColor.default',
        purpose: 'Selected completion item icon foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'editorSuggestWidget.focusOutline': {
        token: 'borderColor.transparent',
        purpose:
          'Selected completion item focus outline (transparent to avoid blue box)',
      },
      'editorHoverWidget.background': {
        token: 'bgColor.elevated',
        purpose: 'Hover documentation tooltip background',
      },
      'editorHoverWidget.border': {
        token: 'borderColor.default',
        purpose: 'Hover documentation tooltip border',
      },
      'quickInput.background': {
        token: 'bgColor.elevated',
        purpose: 'Command Palette (QuickInput) background',
      },
      'quickInput.foreground': {
        token: 'fgColor.default',
        purpose: 'Command Palette foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'quickInputTitle.background': {
        token: 'bgColor.elevated',
        purpose: 'Command Palette title bar background',
      },
      'quickInputList.focusBackground': {
        token: 'control.bgActive',
        purpose:
          'Command Palette focused item background (unified calm list selection)',
      },
      'quickInputList.focusForeground': {
        token: 'fgColor.default',
        purpose: 'Command Palette focused item foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'quickInputList.focusIconForeground': {
        token: 'fgColor.default',
        purpose: 'Command Palette focused item icon foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'quickInputList.focusHighlightForeground': {
        token: 'fgColor.accent',
        purpose:
          'Command Palette focused item matched keyword highlight (accent on calm fill)',
        onBg: 'bgColor.elevated',
      },
      'pickerGroup.border': {
        token: 'borderColor.default',
        purpose: 'Command Palette group divider border',
      },
      'pickerGroup.foreground': {
        token: 'fgColor.default',
        purpose:
          'Command Palette group header foreground (official 2026 primary role)',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'peekView.border': {
        token: 'borderColor.accentEmphasis',
        purpose: 'Peek view outer accent border',
      },
      'peekViewEditor.background': {
        token: 'bgColor.elevated',
        purpose: 'Peek view inline code editor background',
      },
      'peekViewEditor.matchHighlightBackground': {
        token: 'editor.findMatchMediumBg',
        purpose: 'Peek view editor match highlight',
        status: true,
      },
      'peekViewResult.background': {
        token: 'bgColor.elevated',
        purpose: 'Peek view reference results list background',
      },
      'peekViewResult.fileForeground': {
        token: 'fgColor.default',
        purpose: 'Peek view result filename foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'peekViewResult.lineForeground': {
        token: 'fgColor.muted',
        purpose: 'Peek view result code snippet foreground',
        onBg: 'bgColor.elevated',
        minLc: 40,
      },
      'peekViewResult.matchHighlightBackground': {
        token: 'editor.findMatchMediumBg',
        purpose: 'Peek view result match highlight',
        status: true,
      },
      'peekViewResult.selectionBackground': {
        token: 'control.bgActive',
        purpose: 'Peek view selected result background',
      },
      'peekViewResult.selectionForeground': {
        token: 'fgColor.default',
        purpose: 'Peek view selected result foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'peekViewTitle.background': {
        token: 'bgColor.inset',
        purpose: 'Peek view header bar background',
      },
      'peekViewTitleLabel.foreground': {
        token: 'fgColor.default',
        purpose: 'Peek view primary title foreground',
        onBg: 'bgColor.inset',
        minLc: 60,
      },
      'peekViewTitleDescription.foreground': {
        token: 'fgColor.muted',
        purpose: 'Peek view subtitle description foreground',
        onBg: 'bgColor.inset',
      },
    },
  },
  {
    id: 'controls-settings-notebook',
    title: '11. Form Controls, Input Validation, Settings & Notebook',
    source: 'official-2026',
    entries: {
      'button.background': {
        token: 'bgColor.accentEmphasis',
        purpose: 'Primary action button fill',
      },
      'button.foreground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Primary action button foreground',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'button.border': {
        token: 'borderColor.transparent',
        purpose: 'Primary action button border',
      },
      'button.hoverBackground': {
        token: 'control.accentBgHover',
        purpose: 'Primary action button hover fill',
      },
      'button.secondaryBackground': {
        token: 'control.bgActive',
        purpose: 'Secondary action button background',
      },
      'button.secondaryForeground': {
        token: 'fgColor.default',
        purpose: 'Secondary action button foreground',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'button.secondaryBorder': {
        token: 'borderColor.default',
        purpose: 'Secondary action button border',
      },
      'button.secondaryHoverBackground': {
        token: 'control.bgSelected',
        purpose: 'Secondary action button hover background',
      },
      'extensionButton.prominentBackground': {
        token: 'bgColor.accentEmphasis',
        purpose: 'Marketplace prominent install button fill',
      },
      'extensionButton.prominentForeground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Marketplace prominent install button foreground',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'extensionButton.prominentHoverBackground': {
        token: 'control.accentBgHover',
        purpose: 'Marketplace prominent install button hover fill',
      },
      'checkbox.background': {
        token: 'control.inputBg',
        purpose: 'Checkbox background (mode-asymmetric input surface)',
      },
      'checkbox.foreground': {
        token: 'fgColor.accent',
        purpose: 'Checkbox checkmark foreground',
        onBg: 'control.inputBg',
      },
      'checkbox.border': {
        token: 'borderColor.emphasis',
        purpose: 'Checkbox outer border (high contrast)',
      },
      'dropdown.background': {
        token: 'bgColor.elevated',
        purpose: 'Dropdown control background',
      },
      'dropdown.foreground': {
        token: 'fgColor.default',
        purpose: 'Dropdown control foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'dropdown.border': {
        token: 'borderColor.default',
        purpose: 'Dropdown control border',
      },
      'dropdown.listBackground': {
        token: 'bgColor.elevated',
        purpose: 'Dropdown popup list background',
      },
      'input.background': {
        token: 'control.inputBg',
        purpose:
          'Text input background (mode-asymmetric: recessed in dark, crisp in light)',
      },
      'input.foreground': {
        token: 'fgColor.default',
        purpose: 'Text input foreground',
        onBg: 'control.inputBg',
        minLc: 60,
      },
      'input.border': {
        token: 'borderColor.default',
        purpose: 'Text input border',
      },
      'input.placeholderForeground': {
        token: 'fgColor.subtle',
        purpose: 'Text input placeholder foreground',
        onBg: 'control.inputBg',
        minLc: 20,
      },
      'inputOption.activeBackground': {
        token: 'control.bgActive',
        purpose: 'Active input toggle (regex/case) background',
      },
      'inputOption.activeBorder': {
        token: 'borderColor.accentEmphasis',
        purpose: 'Active input toggle border',
      },
      'inputOption.activeForeground': {
        token: 'fgColor.default',
        purpose: 'Active input toggle foreground',
        onBg: 'control.inputBg',
        minLc: 60,
      },
      'inputValidation.infoBackground': {
        token: 'bgColor.infoMuted',
        purpose: 'Input info validation banner background',
        status: true,
      },
      'inputValidation.infoBorder': {
        token: 'fgColor.info',
        purpose: 'Input info validation banner border',
        status: true,
      },
      'inputValidation.infoForeground': {
        token: 'fgColor.default',
        purpose: 'Input info validation banner text',
        status: true,
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'inputValidation.warningBackground': {
        token: 'bgColor.attentionMuted',
        purpose: 'Input warning validation banner background',
        status: true,
      },
      'inputValidation.warningBorder': {
        token: 'fgColor.attention',
        purpose: 'Input warning validation banner border',
        status: true,
      },
      'inputValidation.warningForeground': {
        token: 'fgColor.default',
        purpose: 'Input warning validation banner text',
        status: true,
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'inputValidation.errorBackground': {
        token: 'bgColor.dangerMuted',
        purpose: 'Input error validation banner background',
        status: true,
      },
      'inputValidation.errorBorder': {
        token: 'fgColor.danger',
        purpose: 'Input error validation banner border',
        status: true,
      },
      'inputValidation.errorForeground': {
        token: 'fgColor.default',
        purpose: 'Input error validation banner text',
        status: true,
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'keybindingLabel.foreground': {
        token: 'fgColor.default',
        purpose: 'Keyboard shortcut badge label foreground',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'searchEditor.textInputBorder': {
        token: 'borderColor.default',
        purpose: 'Search editor text input border',
      },
      'settings.dropdownBackground': {
        token: 'bgColor.elevated',
        purpose: 'Settings editor dropdown background',
      },
      'settings.dropdownBorder': {
        token: 'borderColor.default',
        purpose: 'Settings editor dropdown border',
      },
      'settings.headerForeground': {
        token: 'fgColor.emphasis',
        purpose: 'Settings editor section header foreground',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'settings.modifiedItemIndicator': {
        token: 'fgColor.attention',
        purpose: 'Modified setting left bar indicator',
        status: true,
      },
      'settings.numberInputBorder': {
        token: 'borderColor.default',
        purpose: 'Settings editor numeric input border',
      },
      'settings.textInputBorder': {
        token: 'borderColor.default',
        purpose: 'Settings editor text input border',
      },
      'notebook.cellBorderColor': {
        token: 'borderColor.default',
        purpose: 'Notebook cell container border',
      },
      'notebook.selectedCellBackground': {
        token: 'editor.selectionInactiveBg',
        purpose: 'Selected notebook cell background',
      },
      'welcomePage.tileBackground': {
        token: 'bgColor.muted',
        purpose: 'Welcome page walkthrough tile background',
      },
      'welcomePage.progress.foreground': {
        token: 'fgColor.accent',
        purpose: 'Welcome page walkthrough progress fill',
      },
    },
  },
  {
    id: 'notifications',
    title: '12. Notifications & Status Icons',
    source: 'official-2026',
    entries: {
      'notifications.background': {
        token: 'bgColor.elevated',
        purpose: 'Notification card background',
      },
      'notifications.foreground': {
        token: 'fgColor.default',
        purpose: 'Notification body foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'notifications.border': {
        token: 'borderColor.default',
        purpose: 'Notification item separator border',
      },
      'notificationCenter.border': {
        token: 'borderColor.default',
        purpose: 'Notification center outer border',
      },
      'notificationCenterHeader.background': {
        token: 'bgColor.elevated',
        purpose: 'Notification center header background',
      },
      'notificationCenterHeader.foreground': {
        token: 'fgColor.default',
        purpose: 'Notification center header foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'notificationToast.border': {
        token: 'borderColor.default',
        purpose: 'Floating notification toast border',
      },
      'notificationLink.foreground': {
        token: 'fgColor.accent',
        purpose: 'Notification hyperlink foreground',
        onBg: 'bgColor.elevated',
      },
      'notificationsInfoIcon.foreground': {
        token: 'fgColor.info',
        purpose: 'Notification info icon foreground',
        status: true,
        onBg: 'bgColor.elevated',
      },
      'notificationsWarningIcon.foreground': {
        token: 'fgColor.attention',
        purpose: 'Notification warning icon foreground',
        status: true,
        onBg: 'bgColor.elevated',
      },
      'notificationsErrorIcon.foreground': {
        token: 'fgColor.danger',
        purpose: 'Notification error icon foreground',
        status: true,
        onBg: 'bgColor.elevated',
      },
    },
  },
  {
    id: 'scrollbar-minimap',
    title: '13. Scrollbar & MinimapSlider',
    source: 'official-2026',
    entries: {
      'scrollbar.shadow': {
        token: 'shadow.default',
        purpose: 'Scrolled viewport top shadow',
      },
      'scrollbarSlider.background': {
        token: 'scrollbar.thumbBg',
        purpose: 'Scrollbar thumb resting background',
      },
      'scrollbarSlider.hoverBackground': {
        token: 'scrollbar.thumbHoverBg',
        purpose: 'Scrollbar thumb hovered background',
      },
      'scrollbarSlider.activeBackground': {
        token: 'scrollbar.thumbActiveBg',
        purpose: 'Scrollbar thumb active drag background',
      },
      'minimapSlider.background': {
        token: 'scrollbar.thumbBg',
        purpose: 'Minimap viewport slider resting background',
      },
      'minimapSlider.hoverBackground': {
        token: 'scrollbar.thumbHoverBg',
        purpose: 'Minimap viewport slider hovered background',
      },
      'minimapSlider.activeBackground': {
        token: 'scrollbar.thumbActiveBg',
        purpose: 'Minimap viewport slider active drag background',
      },
    },
  },
  {
    id: 'charts-confetti',
    title: '14. Charts & Confetti (Deuteranopia-Safe Categorical Palette)',
    source: 'official-2026',
    entries: {
      'charts.foreground': {
        token: 'fgColor.default',
        purpose: 'Chart labels and tick foreground',
        onBg: 'bgColor.default',
        minLc: 60,
      },
      'charts.lines': {
        token: 'borderColor.emphasis',
        purpose: 'Chart axes and gridlines',
      },
      'charts.blue': {
        token: 'fgColor.accent',
        purpose: 'Chart blue data series',
        status: true,
      },
      'charts.green': {
        token: 'fgColor.success',
        purpose: 'Chart teal-green data series (deuteranopia-safe)',
        status: true,
      },
      'charts.yellow': {
        token: 'fgColor.attention',
        purpose: 'Chart amber data series',
        status: true,
      },
      'charts.orange': {
        token: 'fgColor.severe',
        purpose: 'Chart warm orange data series',
        status: true,
      },
      'charts.red': {
        token: 'fgColor.danger',
        purpose: 'Chart red data series',
        status: true,
      },
      'charts.purple': {
        token: 'syntax.fg.keyword',
        purpose: 'Chart purple/magenta data series',
        status: true,
      },
      'confetti.color1': {
        token: 'fgColor.accent',
        purpose: 'Celebration confetti color 1',
      },
      'confetti.color2': {
        token: 'fgColor.attention',
        purpose: 'Celebration confetti color 2',
      },
      'confetti.color3': {
        token: 'fgColor.success',
        purpose: 'Celebration confetti color 3',
      },
      'confetti.color4': {
        token: 'fgColor.severe',
        purpose: 'Celebration confetti color 4',
      },
      'confetti.color5': {
        token: 'syntax.fg.keyword',
        purpose: 'Celebration confetti color 5',
      },
      'confetti.color6': {
        token: 'fgColor.info',
        purpose: 'Celebration confetti color 6',
      },
    },
  },
  {
    id: 'chat-agents',
    title: '15. 2026 AI Chat, InlineChat & Agents Window',
    source: 'official-2026',
    entries: {
      'chat.requestBubbleBackground': {
        token: 'bgColor.accentMuted',
        purpose: 'Chat user prompt bubble background',
      },
      'chat.requestBubbleHoverBackground': {
        token: 'editor.selectionInactiveBg',
        purpose: 'Chat user prompt bubble hover background',
      },
      'chat.slashCommandBackground': {
        token: 'bgColor.accentMuted',
        purpose: 'Chat slash command pill background',
      },
      'chat.slashCommandForeground': {
        token: 'fgColor.accent',
        purpose: 'Chat slash command pill foreground',
        onBg: 'bgColor.default',
      },
      'chat.editedFileForeground': {
        token: 'fgColor.attention',
        purpose: 'Chat edited file entry foreground',
        status: true,
        onBg: 'bgColor.elevated',
      },
      'chat.thinkingShimmer': {
        token: 'fgColor.muted',
        purpose: 'Chat thinking shimmer foreground',
        onBg: 'bgColor.elevated',
        minLc: 40,
      },
      'chat.inputWorkingBorderColor1': {
        token: 'borderColor.accentEmphasis',
        purpose: 'Chat input active generation animated border',
      },
      'inlineChat.border': {
        token: 'borderColor.transparent',
        purpose: 'Inline AI chat widget border (official 2026 borderless role)',
      },
      'agents.background': {
        token: 'bgColor.inset',
        purpose: 'Agents standalone window outer chrome background',
      },
      'agentsPanel.background': {
        token: 'bgColor.elevated',
        purpose: 'Agents session panel background',
      },
      'agentsPanel.foreground': {
        token: 'fgColor.default',
        purpose: 'Agents session panel foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'agentsPanel.border': {
        token: 'borderColor.default',
        purpose: 'Agents session panel border',
      },
      'agentsChatInput.background': {
        token: 'control.inputBg',
        purpose: 'Agents chat input background (mode-asymmetric input surface)',
      },
      'agentsChatInput.foreground': {
        token: 'fgColor.default',
        purpose: 'Agents chat input foreground',
        onBg: 'control.inputBg',
        minLc: 60,
      },
      'agentsChatInput.border': {
        token: 'borderColor.default',
        purpose: 'Agents chat input border',
      },
      'agentsChatInput.focusBorder': {
        token: 'control.focusBorder',
        purpose: 'Agents chat input focused border (calm Hakimi focus border)',
      },
      'agentsChatInput.placeholderForeground': {
        token: 'fgColor.subtle',
        purpose: 'Agents chat input placeholder foreground',
        onBg: 'control.inputBg',
        minLc: 20,
      },
      'agentsNewSessionButton.background': {
        token: 'borderColor.transparent',
        purpose: 'Agents new session button transparent fill',
      },
      'agentsNewSessionButton.foreground': {
        token: 'fgColor.default',
        purpose: 'Agents new session button foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'agentsNewSessionButton.border': {
        token: 'borderColor.default',
        purpose: 'Agents new session button border',
      },
      'agentsNewSessionButton.hoverBackground': {
        token: 'control.bgHover',
        purpose: 'Agents new session button hover background',
      },
      'agentsBadge.background': {
        token: 'bgColor.accentEmphasis',
        purpose: 'Agents status badge fill',
      },
      'agentsBadge.foreground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Agents status badge foreground',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'agentsUnreadBadge.background': {
        token: 'bgColor.accentEmphasis',
        purpose: 'Agents unread badge fill',
      },
      'agentsUnreadBadge.foreground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Agents unread badge foreground',
        onBg: 'bgColor.accentEmphasis',
        minLc: 55,
      },
      'agentsGradient.tintColor': {
        token: 'fgColor.accent',
        purpose: 'Agents window accent gradient tint',
      },
      'agentStatusIndicator.background': {
        token: 'bgColor.default',
        purpose: 'Agent status dot backdrop',
      },
    },
  },
  {
    id: 'terminal-base',
    title: '16. Integrated Terminal Base Slots',
    source: 'official-2026',
    entries: {
      'terminal.background': {
        token: 'terminal.bg',
        purpose: 'Zone 3: Integrated terminal background (matches panel)',
      },
      'terminal.foreground': {
        token: 'terminal.fg',
        purpose: 'Integrated terminal default foreground',
        onBg: 'terminal.bg',
        minLc: 60,
      },
      'terminal.border': {
        token: 'borderColor.default',
        purpose: 'Split terminal pane divider border',
      },
      'terminal.selectionBackground': {
        token: 'editor.selectionBg',
        purpose: 'Terminal active selection background',
      },
      'terminal.inactiveSelectionBackground': {
        token: 'terminal.inactiveSelectionBg',
        purpose: 'Terminal unfocused selection background',
      },
      'terminal.tab.activeBorder': {
        token: 'borderColor.accentEmphasis',
        purpose: 'Active terminal tab indicator border',
      },
      'terminalCursor.foreground': {
        token: 'editor.cursor',
        purpose: 'Terminal cursor foreground',
      },
      'terminalCursor.background': {
        token: 'terminal.bg',
        purpose: 'Inverted character background under block cursor',
      },
    },
  },
  {
    id: 'hakimi-terminal-ansi',
    title: 'Extension A. Terminal ANSI 16-Color Deuteranopia Takeover',
    source: 'hakimi-extension',
    entries: {
      'terminal.ansiBlack': {
        token: 'terminal.ansiBlack',
        purpose: 'ANSI 0 Black',
        status: true,
      },
      'terminal.ansiRed': {
        token: 'terminal.ansiRed',
        purpose: 'ANSI 1 Red',
        status: true,
      },
      'terminal.ansiGreen': {
        token: 'terminal.ansiGreen',
        purpose: 'ANSI 2 Teal-Green (deuteranopia-safe)',
        status: true,
      },
      'terminal.ansiYellow': {
        token: 'terminal.ansiYellow',
        purpose: 'ANSI 3 Yellow (light-mode calibrated)',
        status: true,
      },
      'terminal.ansiBlue': {
        token: 'terminal.ansiBlue',
        purpose: 'ANSI 4 Blue',
        status: true,
      },
      'terminal.ansiMagenta': {
        token: 'terminal.ansiMagenta',
        purpose: 'ANSI 5 Magenta',
        status: true,
      },
      'terminal.ansiCyan': {
        token: 'terminal.ansiCyan',
        purpose: 'ANSI 6 Cyan',
        status: true,
      },
      'terminal.ansiWhite': {
        token: 'terminal.ansiWhite',
        purpose: 'ANSI 7 White (light-mode inverted)',
        status: true,
      },
      'terminal.ansiBrightBlack': {
        token: 'terminal.ansiBrightBlack',
        purpose: 'ANSI 8 Bright Black (autosuggestions/comments)',
        status: true,
      },
      'terminal.ansiBrightRed': {
        token: 'terminal.ansiBrightRed',
        purpose: 'ANSI 9 Bright Red',
        status: true,
      },
      'terminal.ansiBrightGreen': {
        token: 'terminal.ansiBrightGreen',
        purpose: 'ANSI 10 Bright Teal-Green',
        status: true,
      },
      'terminal.ansiBrightYellow': {
        token: 'terminal.ansiBrightYellow',
        purpose: 'ANSI 11 Bright Yellow (signature warm orange/caramel)',
        status: true,
      },
      'terminal.ansiBrightBlue': {
        token: 'terminal.ansiBrightBlue',
        purpose: 'ANSI 12 Bright Blue',
        status: true,
      },
      'terminal.ansiBrightMagenta': {
        token: 'terminal.ansiBrightMagenta',
        purpose: 'ANSI 13 Bright Magenta',
        status: true,
      },
      'terminal.ansiBrightCyan': {
        token: 'terminal.ansiBrightCyan',
        purpose: 'ANSI 14 Bright Cyan',
        status: true,
      },
      'terminal.ansiBrightWhite': {
        token: 'terminal.ansiBrightWhite',
        purpose: 'ANSI 15 Bright White',
        status: true,
      },
    },
  },
  {
    id: 'hakimi-spatial-diagnostics',
    title: 'Extension B. Hakimi 4-Zone Spatial & Diagnostic Extensions',
    source: 'hakimi-extension',
    entries: {
      'auxiliaryBar.background': {
        token: 'bgColor.elevated',
        purpose:
          'Zone 3: Secondary sidebar background (strictly matches Panel)',
      },
      'auxiliaryBar.foreground': {
        token: 'fgColor.default',
        purpose: 'Secondary sidebar foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'auxiliaryBar.border': {
        token: 'borderColor.default',
        purpose: 'Secondary sidebar border',
      },
      'auxiliaryBarTitle.foreground': {
        token: 'fgColor.default',
        purpose: 'Secondary sidebar header title foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'auxiliaryBarSectionHeader.background': {
        token: 'bgColor.elevated',
        purpose: 'Secondary sidebar section header background',
      },
      'auxiliaryBarSectionHeader.foreground': {
        token: 'fgColor.default',
        purpose: 'Secondary sidebar section header foreground',
        onBg: 'bgColor.elevated',
        minLc: 60,
      },
      'auxiliaryBarSectionHeader.border': {
        token: 'borderColor.default',
        purpose: 'Secondary sidebar section header border',
      },
      'editorError.foreground': {
        token: 'fgColor.danger',
        purpose: 'Editor error diagnostic squiggle color',
        status: true,
      },
      'editorWarning.foreground': {
        token: 'fgColor.attention',
        purpose: 'Editor warning diagnostic squiggle color',
        status: true,
      },
      'editorInfo.foreground': {
        token: 'fgColor.info',
        purpose: 'Editor info diagnostic squiggle color',
        status: true,
      },
      'selection.background': {
        token: 'editor.selectionBg',
        purpose: 'Workbench general text selection background',
      },
      'editorGroup.emptyBackground': {
        token: 'bgColor.default',
        purpose: 'Empty editor group canvas background',
      },
      'editorGroupHeader.noTabsBackground': {
        token: 'bgColor.default',
        purpose: 'Single-header background when tabs are disabled',
      },
      'statusBarItem.warningBackground': {
        token: 'bgColor.attentionEmphasis',
        purpose: 'Status bar warning item fill',
        status: true,
      },
      'statusBarItem.warningForeground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Status bar warning item foreground',
        status: true,
        onBg: 'bgColor.attentionEmphasis',
        minLc: 60,
      },
      'statusBarItem.errorForeground': {
        token: 'fgColor.onEmphasis',
        purpose: 'Status bar error item foreground',
        status: true,
        onBg: 'bgColor.dangerEmphasis',
        minLc: 55,
      },
    },
  },
  {
    id: 'hakimi-warm-fallback-isolation',
    title:
      'Extension C. Warm-Surface Fallback Isolation (Anti Cool-Gray Bleed)',
    source: 'hakimi-extension',
    entries: {
      'keybindingLabel.background': {
        token: 'control.bgActive',
        purpose:
          'Keyboard shortcut badge pill fill (isolates from default cool-gray fallback)',
      },
      'keybindingLabel.border': {
        token: 'borderColor.default',
        purpose: 'Keyboard shortcut badge outer border',
      },
      'keybindingLabel.bottomBorder': {
        token: 'borderColor.emphasis',
        purpose: 'Keyboard shortcut badge bottom keycap lip',
      },
    },
  },
];

/**
 * Flattened, frozen lookup table of all 395 workbench color slots.
 * Guarantees uniqueness across sections at module load time.
 */
export const VSCODE_WORKBENCH_SCHEMA = Object.freeze(
  VSCODE_WORKBENCH_SCHEMA_SECTIONS.reduce((acc, section) => {
    for (const [colorKey, def] of Object.entries(section.entries)) {
      if (acc[colorKey]) {
        throw new Error(
          `Duplicate VS Code workbench schema key "${colorKey}" in section "${section.id}".`,
        );
      }
      acc[colorKey] = Object.freeze({
        token: def.token,
        purpose: def.purpose,
        status: Boolean(def.status),
        onBg: def.onBg ?? null,
        minLc: def.minLc ?? 45,
        section: section.id,
        source: section.source,
      });
    }
    return acc;
  }, {}),
);
