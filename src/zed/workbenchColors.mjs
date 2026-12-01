/**
 * Builds the complete Zed Workbench UI Colors map from Primer-style Semantic Tokens.
 *
 * Conforms to the official Zed Theme Schema:
 * https://zed.dev/schema/themes/v0.2.0.json
 *
 * Strictly aligned with VS Code semantic token mappings and the 4-zone spatial model:
 * 1. TitleBar & StatusBar & TabBar Header: tokens.bgColor.inset
 * 2. Primary SideBar / Project Panel: tokens.bgColor.muted
 * 3. Bottom Panel / Auxiliary & Terminal: tokens.bgColor.elevated
 * 4. Editor Area & Active Connected Tab: tokens.bgColor.default
 */
export function getZedWorkbenchColors(tokens) {
  return {
    ...getFrameAndChromeColors(tokens),
    ...getEditorColors(tokens),
    ...getPanelColors(tokens),
    ...getElementColors(tokens),
    ...getTextAndIconColors(tokens),
    ...getBorderColors(tokens),
    ...getSearchAndHighlightColors(tokens),
    ...getDiagnosticsAndGitColors(tokens),
    ...getTerminalColors(tokens),
    ...getVimColors(tokens),
    ...getPlayerColors(tokens),
  };
}

/**
 * Zone 1: External Frame, TitleBar, StatusBar, TabBar Header.
 */
function getFrameAndChromeColors(tokens) {
  return {
    'status_bar.background': tokens.bgColor.inset,
    'title_bar.background': tokens.bgColor.inset,
    'title_bar.inactive_background': tokens.bgColor.inset,
    'tab_bar.background': tokens.bgColor.inset,
    'tab.inactive_background': tokens.bgColor.inset,
    'tab.active_background': tokens.bgColor.default, // Connected seamless tab
    'toolbar.background': tokens.bgColor.default,
    'scrollbar.track.background': tokens.bgColor.inset,
    'scrollbar.track.border': tokens.borderColor.default,
    'scrollbar.thumb.background': tokens.scrollbar.thumbBg,
    'scrollbar.thumb.hover_background': tokens.scrollbar.thumbHoverBg,
    'scrollbar.thumb.active_background': tokens.scrollbar.thumbActiveBg,
    'scrollbar.thumb.border': null,
  };
}

/**
 * Zone 4: Main Editor Canvas and gutter surfaces (aligned with VS Code).
 */
function getEditorColors(tokens) {
  return {
    'editor.background': tokens.bgColor.default,
    'editor.gutter.background': tokens.bgColor.default,
    'editor.subheader.background': tokens.bgColor.elevated,
    'editor.foreground': tokens.fgColor.default,
    'editor.active_line.background': tokens.editor.lineHighlightBg,
    'editor.highlighted_line.background': null,
    'editor.line_number': tokens.editor.lineNumberFg,
    'editor.active_line_number': tokens.editor.lineNumberActiveFg,
    'editor.invisible': tokens.editor.whitespaceFg,
    'editor.wrap_guide': tokens.borderColor.muted,
    'editor.active_wrap_guide': tokens.borderColor.emphasis,
    'editor.indent_guide': tokens.editor.indentGuideBorder,
    'editor.indent_guide_active': tokens.editor.indentGuideActiveBorder,
    'editor.document_highlight.bracket_background':
      tokens.editor.bracketMatchBg,
    'editor.document_highlight.read_background': tokens.editor.wordHighlightBg,
    'editor.document_highlight.write_background':
      tokens.editor.wordHighlightStrongBg,
    'editor.debugger_active_line.background':
      tokens.editor.debuggerActiveLineBg,
    'minimap.thumb.background': tokens.scrollbar.thumbBg,
    'minimap.thumb.hover_background': tokens.scrollbar.thumbHoverBg,
    'minimap.thumb.active_background': tokens.scrollbar.thumbActiveBg,
    'minimap.thumb.border': null,
  };
}

/**
 * Zones 2 & 3: Primary SideBar (Project panel) and Bottom/Auxiliary panels.
 */
function getPanelColors(tokens) {
  return {
    background: tokens.bgColor.muted,
    'surface.background': tokens.bgColor.muted,
    'panel.background': tokens.bgColor.muted,
    'panel.overlay_background': tokens.bgColor.muted,
    'elevated_surface.background': tokens.bgColor.elevated,
    'panel.focused_border': tokens.borderColor.accentEmphasis,
    'panel.indent_guide': tokens.editor.indentGuideBorder,
    'panel.indent_guide_active': tokens.editor.indentGuideActiveBorder,
    'panel.indent_guide_hover': tokens.borderColor.accentEmphasis,
  };
}

/**
 * Interactive elements, hover states, and selections.
 */
function getElementColors(tokens) {
  return {
    'background.appearance': 'opaque',
    'element.background': tokens.bgColor.inset,
    'element.hover': tokens.control.bgHover,
    'element.active': tokens.control.bgActive,
    'element.selected': tokens.control.bgSelected,
    'element.disabled': tokens.control.bgDisabled,
    'ghost_element.background': tokens.borderColor.transparent,
    'ghost_element.hover': tokens.control.bgHover,
    'ghost_element.active': tokens.control.bgActive,
    'ghost_element.selected': tokens.control.bgSelected,
    'ghost_element.disabled': tokens.borderColor.transparent,
    'drop_target.background': tokens.control.dropTargetBg,
  };
}

/**
 * Typography and Icon foreground roles.
 */
function getTextAndIconColors(tokens) {
  return {
    text: tokens.fgColor.default,
    'text.muted': tokens.fgColor.muted,
    'text.placeholder': tokens.fgColor.subtle,
    'text.disabled': tokens.fgColor.subtle,
    'text.accent': tokens.fgColor.accent,
    icon: tokens.fgColor.default,
    'icon.muted': tokens.fgColor.muted,
    'icon.placeholder': tokens.fgColor.subtle,
    'icon.disabled': tokens.fgColor.subtle,
    'icon.accent': tokens.fgColor.accent,
    'link_text.hover': tokens.fgColor.accent,
  };
}

/**
 * Pane and widget demarcation borders.
 */
function getBorderColors(tokens) {
  return {
    border: tokens.borderColor.default,
    'border.variant': tokens.borderColor.muted,
    'border.focused': tokens.borderColor.accentEmphasis,
    'border.selected': tokens.borderColor.accentEmphasis,
    'border.transparent': tokens.borderColor.transparent,
    'border.disabled': tokens.borderColor.default,
    'pane.focused_border': tokens.borderColor.accentEmphasis,
    'pane_group.border': tokens.borderColor.default,
  };
}

/**
 * Search matches and in-editor highlights (aligned with VS Code).
 */
function getSearchAndHighlightColors(tokens) {
  return {
    'search.match_background': tokens.editor.findMatchMutedBg,
    'search.active_match_background': tokens.editor.findMatchBg,
  };
}

/**
 * Intent states, diagnostics, and version control status indicators.
 */
function getDiagnosticsAndGitColors(tokens) {
  return {
    // Intent & Diagnostics
    info: tokens.fgColor.info,
    'info.border': tokens.fgColor.info,
    'info.background': tokens.bgColor.infoMuted,
    warning: tokens.fgColor.attention,
    'warning.border': tokens.fgColor.attention,
    'warning.background': tokens.bgColor.attentionMuted,
    error: tokens.fgColor.danger,
    'error.border': tokens.fgColor.danger,
    'error.background': tokens.bgColor.dangerMuted,
    success: tokens.fgColor.success,
    'success.border': tokens.fgColor.success,
    'success.background': tokens.bgColor.successMuted,
    unreachable: tokens.fgColor.danger,
    'unreachable.border': tokens.fgColor.danger,
    'unreachable.background': tokens.bgColor.dangerMuted,
    hint: tokens.fgColor.muted,
    'hint.border': tokens.borderColor.default,
    'hint.background': tokens.bgColor.elevated,
    predictive: tokens.fgColor.subtle,
    'predictive.border': tokens.borderColor.default,
    'predictive.background': tokens.bgColor.elevated,

    // File statuses
    created: tokens.fgColor.success,
    'created.border': tokens.fgColor.success,
    'created.background': tokens.bgColor.successMuted,
    deleted: tokens.fgColor.danger,
    'deleted.border': tokens.fgColor.danger,
    'deleted.background': tokens.bgColor.dangerMuted,
    modified: tokens.fgColor.attention,
    'modified.border': tokens.fgColor.attention,
    'modified.background': tokens.bgColor.attentionMuted,
    conflict: tokens.fgColor.severe,
    'conflict.border': tokens.fgColor.severe,
    'conflict.background': tokens.bgColor.severeMuted,
    renamed: tokens.fgColor.accent,
    'renamed.border': tokens.fgColor.accent,
    'renamed.background': tokens.bgColor.accentMuted,
    hidden: tokens.fgColor.subtle,
    'hidden.border': tokens.borderColor.default,
    'hidden.background': tokens.bgColor.elevated,
    ignored: tokens.fgColor.subtle,
    'ignored.border': tokens.borderColor.default,
    'ignored.background': tokens.bgColor.subtleMuted,

    // Version control markers
    'version_control.added': tokens.fgColor.success,
    'version_control.deleted': tokens.fgColor.danger,
    'version_control.modified': tokens.fgColor.attention,
    'version_control.renamed': tokens.fgColor.accent,
    'version_control.conflict': tokens.fgColor.severe,
    'version_control.conflict_marker.ours': tokens.diff.conflictOursBg,
    'version_control.conflict_marker.theirs': tokens.diff.conflictTheirsBg,
    'version_control.ignored': tokens.fgColor.subtle,
    'debugger.accent': tokens.fgColor.danger,
  };
}

/**
 * ANSI 16-color Terminal Palette unified with VS Code.
 */
function getTerminalColors(tokens) {
  const { terminal } = tokens;

  return {
    'terminal.background': terminal.bg,
    'terminal.ansi.background': terminal.bg,
    'terminal.foreground': terminal.fg,
    'terminal.dim_foreground': tokens.fgColor.subtle,
    'terminal.bright_foreground': tokens.fgColor.emphasis,
    'terminal.ansi.black': terminal.ansiBlack,
    'terminal.ansi.white': terminal.ansiWhite,
    'terminal.ansi.red': terminal.ansiRed,
    'terminal.ansi.green': terminal.ansiGreen,
    'terminal.ansi.yellow': terminal.ansiYellow,
    'terminal.ansi.blue': terminal.ansiBlue,
    'terminal.ansi.magenta': terminal.ansiMagenta,
    'terminal.ansi.cyan': terminal.ansiCyan,
    'terminal.ansi.bright_black': terminal.ansiBrightBlack,
    'terminal.ansi.bright_white': terminal.ansiBrightWhite,
    'terminal.ansi.bright_red': terminal.ansiBrightRed,
    'terminal.ansi.bright_green': terminal.ansiBrightGreen,
    'terminal.ansi.bright_yellow': terminal.ansiBrightYellow,
    'terminal.ansi.bright_blue': terminal.ansiBrightBlue,
    'terminal.ansi.bright_magenta': terminal.ansiBrightMagenta,
    'terminal.ansi.bright_cyan': terminal.ansiBrightCyan,
    'terminal.ansi.dim_black': terminal.ansiBlack,
    'terminal.ansi.dim_white': terminal.ansiBrightBlack,
    'terminal.ansi.dim_red': terminal.ansiRed,
    'terminal.ansi.dim_green': terminal.ansiGreen,
    'terminal.ansi.dim_yellow': terminal.ansiYellow,
    'terminal.ansi.dim_blue': terminal.ansiBlue,
    'terminal.ansi.dim_magenta': terminal.ansiMagenta,
    'terminal.ansi.dim_cyan': terminal.ansiCyan,
  };
}

/**
 * Vim and Helix modal editing status indicators.
 */
function getVimColors(tokens) {
  return {
    'vim.mode.text': tokens.fgColor.onEmphasis,
    'vim.normal.foreground': tokens.fgColor.onEmphasis,
    'vim.normal.background': tokens.bgColor.accentEmphasis,
    'vim.helix_normal.foreground': tokens.fgColor.onEmphasis,
    'vim.helix_normal.background': tokens.bgColor.accentEmphasis,
    'vim.visual.foreground': tokens.fgColor.onEmphasis,
    'vim.visual.background': tokens.syntax.fg.keyword,
    'vim.visual_line.foreground': tokens.fgColor.onEmphasis,
    'vim.visual_line.background': tokens.syntax.fg.keyword,
    'vim.visual_block.foreground': tokens.fgColor.onEmphasis,
    'vim.visual_block.background': tokens.syntax.fg.keyword,
    'vim.helix_select.foreground': tokens.fgColor.onEmphasis,
    'vim.helix_select.background': tokens.syntax.fg.keyword,
    'vim.insert.foreground': tokens.fgColor.onEmphasis,
    'vim.insert.background': tokens.bgColor.successEmphasis,
    'vim.replace.foreground': tokens.fgColor.onEmphasis,
    'vim.replace.background': tokens.bgColor.dangerEmphasis,
  };
}

/**
 * Multi-user collaboration player colors and palette accents.
 * Player 0 strictly uses VS Code's editor cursor and selection tokens.
 */
function getPlayerColors(tokens) {
  return {
    accents: tokens.meta.collaboration.accents,
    players: tokens.meta.collaboration.players,
  };
}
