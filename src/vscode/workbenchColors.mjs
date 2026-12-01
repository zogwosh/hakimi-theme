/**
 * Builds the complete VS Code Workbench UI Colors map from Primer-style Semantic Tokens.
 *
 * Directly conforms to the official VS Code Theme Color specification:
 * https://code.visualstudio.com/api/references/theme-color
 *
 * Strictly implements the 4 background zones:
 * 1. TitleBar & Footer (StatusBar) & Tab Bar Header: tokens.bgColor.inset
 * 2. Primary SideBar: tokens.bgColor.muted
 * 3. Bottom Panel & Secondary SideBar (AuxiliaryBar): tokens.bgColor.elevated
 * 4. Editor Area (Canvas, Active Tab, Breadcrumbs, Sticky Scroll, Gutters): tokens.bgColor.default
 */
export function getWorkbenchColors(tokens) {
  return {
    ...getBaseColors(tokens),
    ...getTextColors(tokens),
    ...getTitleBarAndStatusBarColors(tokens),
    ...getCommandCenterColors(tokens),
    ...getSideBarColors(tokens),
    ...getActivityBarColors(tokens),
    ...getPanelAndAuxiliaryColors(tokens),
    ...getEditorColors(tokens),
    ...getBreadcrumbColors(tokens),
    ...getTabAndGroupColors(tokens),
    ...getListAndTreeColors(tokens),
    ...getControlColors(tokens),
    ...getWidgetColors(tokens),
    ...getNotificationAndMenuColors(tokens),
    ...getPeekViewColors(tokens),
    ...getScrollbarColors(tokens),
    ...getDiffColors(tokens),
    ...getTerminalColors(tokens),
  };
}

function getBaseColors(tokens) {
  return {
    focusBorder: tokens.borderColor.accentEmphasis,
    foreground: tokens.fgColor.default,
    disabledForeground: tokens.fgColor.subtle,
    'widget.shadow': tokens.shadow.default,
    'widget.border': tokens.borderColor.default,
    'surface.border': tokens.borderColor.default,
    'selection.background': tokens.editor.selectionBg,
    descriptionForeground: tokens.fgColor.muted,
    errorForeground: tokens.fgColor.danger,
    'icon.foreground': tokens.fgColor.accent,
    'sash.hoverBorder': tokens.borderColor.accentEmphasis,
    'keybindingLabel.background': tokens.control.bgActive,
    'keybindingLabel.foreground': tokens.fgColor.default,
    'keybindingLabel.border': tokens.borderColor.default,
    'keybindingLabel.bottomBorder': tokens.borderColor.emphasis,
  };
}

function getTextColors(tokens) {
  return {
    'textBlockQuote.background': tokens.bgColor.muted,
    'textBlockQuote.border': tokens.borderColor.emphasis,
    'textCodeBlock.background': tokens.bgColor.elevated,
    'textLink.activeForeground': tokens.fgColor.accent,
    'textLink.foreground': tokens.fgColor.accent,
    'textPreformat.foreground': tokens.syntax.fg.keyword,
    'textPreformat.background': tokens.bgColor.neutralMuted,
    'textSeparator.foreground': tokens.borderColor.default,
  };
}

function getTitleBarAndStatusBarColors(tokens) {
  return {
    // TitleBar (Zone 1: Chrome Inset)
    'titleBar.activeBackground': tokens.bgColor.inset,
    'titleBar.inactiveBackground': tokens.bgColor.inset,
    'titleBar.activeForeground': tokens.fgColor.default,
    'titleBar.inactiveForeground': tokens.fgColor.muted,
    'titleBar.border': tokens.borderColor.default,

    // Modern UI Shell (Zone 1: Chrome backdrop for floating workbench surfaces)
    'modernUI.shellBackground': tokens.bgColor.inset,
    'modernUI.inactiveShellBackground': tokens.bgColor.inset,

    // StatusBar (Footer — strictly identical to TitleBar)
    'statusBar.background': tokens.bgColor.inset,
    'statusBar.inactiveBackground': tokens.bgColor.inset,
    'statusBar.foreground': tokens.fgColor.default,
    'statusBar.border': tokens.borderColor.default,
    'statusBar.focusBorder': tokens.borderColor.accentEmphasis,
    'statusBar.noFolderBackground': tokens.bgColor.inset,
    'statusBar.debuggingBackground': tokens.bgColor.attentionEmphasis,
    'statusBar.debuggingForeground': tokens.fgColor.onEmphasis,
    'statusBarItem.hoverBackground': tokens.control.bgHover,
    'statusBarItem.hoverForeground': tokens.fgColor.default,
    'statusBarItem.activeBackground': tokens.control.bgActive,
    'statusBarItem.compactHoverBackground': tokens.control.bgHover,
    'statusBarItem.prominentBackground': tokens.control.bgActive,
    'statusBarItem.prominentHoverBackground': tokens.control.bgHover,
    'statusBarItem.remoteBackground': tokens.bgColor.accentEmphasis,
    'statusBarItem.remoteForeground': tokens.fgColor.onEmphasis,
    'statusBarItem.errorBackground': tokens.bgColor.dangerEmphasis,
    'statusBarItem.errorForeground': tokens.fgColor.onEmphasis,
    'statusBarItem.warningBackground': tokens.bgColor.attentionEmphasis,
    'statusBarItem.warningForeground': tokens.fgColor.onEmphasis,
    'statusBarItem.focusBorder': tokens.borderColor.accentEmphasis,
  };
}

function getCommandCenterColors(tokens) {
  return {
    'commandCenter.background': tokens.bgColor.translucent,
    'commandCenter.activeBackground': tokens.bgColor.default,
    'commandCenter.border': tokens.borderColor.default,
    'commandCenter.foreground': tokens.fgColor.default,
    'commandCenter.activeForeground': tokens.fgColor.default,
    'commandCenter.inactiveForeground': tokens.fgColor.muted,
    'commandCenter.inactiveBorder': tokens.borderColor.default,
  };
}

function getSideBarColors(tokens) {
  return {
    // Primary SideBar (Zone 2: Muted Surface)
    'sideBar.background': tokens.bgColor.muted,
    'sideBar.foreground': tokens.fgColor.default,
    'sideBar.border': tokens.borderColor.default,
    'sideBar.dropBackground': tokens.control.bgActive,
    'sideBarTitle.foreground': tokens.fgColor.default,
    'sideBarSectionHeader.background': tokens.bgColor.muted,
    'sideBarSectionHeader.foreground': tokens.fgColor.default,
    'sideBarSectionHeader.border': tokens.borderColor.default,
    'sideBarStickyScroll.background': tokens.bgColor.muted,
  };
}

function getActivityBarColors(tokens) {
  return {
    'activityBar.background': tokens.bgColor.muted,
    'activityBar.foreground': tokens.fgColor.accent,
    'activityBar.inactiveForeground': tokens.fgColor.muted,
    'activityBar.border': tokens.borderColor.default,
    'activityBarBadge.background': tokens.bgColor.accentEmphasis,
    'activityBarBadge.foreground': tokens.fgColor.onEmphasis,
    'activityBar.activeBorder': tokens.borderColor.accentEmphasis,
    'activityBar.activeBackground': tokens.control.bgHover,
    'activityBarTop.foreground': tokens.fgColor.accent,
    'activityBarTop.inactiveForeground': tokens.fgColor.muted,
    'activityBarTop.activeBorder': tokens.borderColor.accentEmphasis,
    'modernActivityBarItem.activeBackground': tokens.control.bgActive,
    'modernActivityBarItem.hoverBackground': tokens.control.bgHover,
    'modernActivityBarItem.activeForeground': tokens.fgColor.default,
    'modernActivityBarItem.hoverForeground': tokens.fgColor.default,
    'modernActivityBar.border': tokens.borderColor.default,
  };
}

function getPanelAndAuxiliaryColors(tokens) {
  return {
    // Bottom Panel & Terminals (Zone 3: Elevated Surface)
    'panel.background': tokens.bgColor.elevated,
    'panel.border': tokens.borderColor.default,
    'panel.dropBorder': tokens.borderColor.accentEmphasis,
    'panelInput.border': tokens.borderColor.default,
    'panelTitle.activeBorder': tokens.borderColor.accentEmphasis,
    'panelTitle.activeForeground': tokens.fgColor.default,
    'panelTitle.inactiveForeground': tokens.fgColor.muted,
    'panelSection.border': tokens.borderColor.default,
    'panelSectionHeader.background': tokens.bgColor.elevated,
    'panelSectionHeader.foreground': tokens.fgColor.default,
    'panelSectionHeader.border': tokens.borderColor.default,

    // Secondary SideBar (Auxiliary Bar / Right Panel) — strictly identical to Panel
    'auxiliaryBar.background': tokens.bgColor.elevated,
    'auxiliaryBar.foreground': tokens.fgColor.default,
    'auxiliaryBar.border': tokens.borderColor.default,
    'auxiliaryBarTitle.foreground': tokens.fgColor.default,
    'auxiliaryBarSectionHeader.background': tokens.bgColor.elevated,
    'auxiliaryBarSectionHeader.foreground': tokens.fgColor.default,
    'auxiliaryBarSectionHeader.border': tokens.borderColor.default,
  };
}

function getEditorColors(tokens) {
  return {
    // Editor Area (Zone 4: Default Canvas)
    'editor.background': tokens.bgColor.default,
    'editor.foreground': tokens.fgColor.default,
    'editorLineNumber.foreground': tokens.editor.lineNumberFg,
    'editorLineNumber.activeForeground': tokens.editor.lineNumberActiveFg,
    'editorCursor.foreground': tokens.editor.cursor,
    'editor.selectionBackground': tokens.editor.selectionBg,
    'editor.inactiveSelectionBackground': tokens.editor.selectionInactiveBg,
    'editor.selectionHighlightBackground': tokens.editor.wordHighlightBg,
    'editor.wordHighlightBackground': tokens.editor.wordHighlightBg,
    'editor.wordHighlightStrongBackground': tokens.editor.wordHighlightStrongBg,
    'editor.findMatchBackground': tokens.editor.findMatchBg,
    'editor.findMatchHighlightBackground': tokens.editor.findMatchMutedBg,
    'editor.lineHighlightBackground': tokens.editor.lineHighlightBg,
    'editor.lineHighlightBorder': tokens.borderColor.transparent,
    'editorRuler.foreground': tokens.borderColor.muted,
    'editorOverviewRuler.border': tokens.borderColor.default,
    'editorWhitespace.foreground': tokens.editor.whitespaceFg,
    'editorIndentGuide.background1': tokens.editor.indentGuideBorder,
    'editorIndentGuide.activeBackground1':
      tokens.editor.indentGuideActiveBorder,
    'editorBracketMatch.background': tokens.editor.bracketMatchBg,
    'editorBracketMatch.border': tokens.borderColor.accentEmphasis,
    'editorError.foreground': tokens.fgColor.danger,
    'editorWarning.foreground': tokens.fgColor.attention,
    'editorInfo.foreground': tokens.fgColor.info,
    'editorGutter.background': tokens.bgColor.default,
    'editorGutter.modifiedBackground': tokens.bgColor.attentionEmphasis,
    'editorGutter.addedBackground': tokens.bgColor.successEmphasis,
    'editorGutter.deletedBackground': tokens.bgColor.dangerEmphasis,
    'editorStickyScroll.background': tokens.bgColor.default,
    'editorStickyScrollHover.background': tokens.control.bgHover,
  };
}

function getBreadcrumbColors(tokens) {
  return {
    'breadcrumb.background': tokens.bgColor.default,
    'breadcrumb.foreground': tokens.fgColor.muted,
    'breadcrumb.focusForeground': tokens.fgColor.default,
    'breadcrumb.activeSelectionForeground': tokens.fgColor.accent,
    'breadcrumbPicker.background': tokens.bgColor.elevated,
  };
}

function getTabAndGroupColors(tokens) {
  return {
    // Editor Group Containers (Tab strip seamlessly merges with TitleBar inset)
    'editorGroup.border': tokens.borderColor.default,
    'editorGroup.emptyBackground': tokens.bgColor.default,
    'editorGroupHeader.tabsBackground': tokens.bgColor.inset,
    'editorGroupHeader.connectedTabsBackground': tokens.bgColor.inset,
    'editorGroupHeader.noTabsBackground': tokens.bgColor.default,
    'editorGroupHeader.tabsBorder': tokens.borderColor.transparent,

    // Active Tab: seamlessly part of the editor canvas, distinct from the inset strip
    'tab.activeBackground': tokens.bgColor.default,
    'tab.activeForeground': tokens.fgColor.default,
    'tab.activeBorder': tokens.borderColor.transparent,
    'tab.activeBorderTop': tokens.borderColor.accentEmphasis,
    'tab.selectedBorderTop': tokens.borderColor.accentMuted,

    // Inactive Tabs: clean unbordered items on the inset strip
    'tab.inactiveBackground': tokens.bgColor.inset,
    'tab.inactiveForeground': tokens.fgColor.muted,

    // Unfocused Active Tab
    'tab.unfocusedActiveBackground': tokens.bgColor.default,
    'tab.unfocusedActiveForeground': tokens.fgColor.muted,
    'tab.unfocusedActiveBorder': tokens.borderColor.transparent,
    'tab.unfocusedActiveBorderTop': tokens.borderColor.transparent,
    'tab.unfocusedHoverBackground': tokens.control.bgHover,

    // Tab Borders & Hovers
    'tab.border': tokens.borderColor.transparent,
    'tab.lastPinnedBorder': tokens.borderColor.default,
    'tab.hoverBackground': tokens.control.bgHover,
    'tab.hoverForeground': tokens.fgColor.default,
  };
}

function getListAndTreeColors(tokens) {
  return {
    'list.activeSelectionBackground': tokens.control.bgActive,
    'list.activeSelectionForeground': tokens.fgColor.default,
    'list.activeSelectionIconForeground': tokens.fgColor.default,
    'list.inactiveSelectionBackground': tokens.control.bgSelected,
    'list.inactiveSelectionForeground': tokens.fgColor.default,
    'list.hoverBackground': tokens.control.bgHover,
    'list.hoverForeground': tokens.fgColor.default,
    'list.focusBackground': tokens.control.bgHover,
    'list.focusOutline': tokens.borderColor.accentEmphasis,
    'list.focusAndSelectionOutline': tokens.borderColor.accentEmphasis,
    'list.highlightForeground': tokens.fgColor.accent,
    'list.dropBackground': tokens.control.bgActive,
    'tree.indentGuidesStroke': tokens.borderColor.muted,
  };
}

function getControlColors(tokens) {
  return {
    'button.background': tokens.bgColor.accentEmphasis,
    'button.foreground': tokens.fgColor.onEmphasis,
    'button.border': tokens.borderColor.transparent,
    'button.hoverBackground': tokens.control.accentBgHover,
    'button.secondaryBackground': tokens.control.bgActive,
    'button.secondaryForeground': tokens.fgColor.default,
    'button.secondaryHoverBackground': tokens.control.bgSelected,
    'checkbox.background': tokens.bgColor.default,
    'checkbox.foreground': tokens.fgColor.accent,
    'checkbox.border': tokens.borderColor.default,
    'dropdown.background': tokens.bgColor.elevated,
    'dropdown.foreground': tokens.fgColor.default,
    'dropdown.border': tokens.borderColor.default,
    'dropdown.listBackground': tokens.bgColor.elevated,
    'input.background': tokens.bgColor.default,
    'input.foreground': tokens.fgColor.default,
    'input.border': tokens.borderColor.default,
    'input.placeholderForeground': tokens.fgColor.subtle,
    'inputOption.activeBackground': tokens.control.bgActive,
    'inputOption.activeBorder': tokens.borderColor.accentEmphasis,
    'inputOption.activeForeground': tokens.fgColor.default,
    'badge.background': tokens.control.bgActive,
    'badge.foreground': tokens.fgColor.default,
    'progressBar.background': tokens.bgColor.accentEmphasis,
  };
}

function getWidgetColors(tokens) {
  return {
    'editorWidget.background': tokens.bgColor.elevated,
    'editorWidget.border': tokens.borderColor.default,
    'editorSuggestWidget.background': tokens.bgColor.elevated,
    'editorSuggestWidget.border': tokens.borderColor.default,
    'editorSuggestWidget.foreground': tokens.fgColor.default,
    'editorSuggestWidget.selectedBackground': tokens.control.bgActive,
    'editorSuggestWidget.highlightForeground': tokens.fgColor.accent,
    'editorHoverWidget.background': tokens.bgColor.elevated,
    'editorHoverWidget.border': tokens.borderColor.default,
    'quickInput.background': tokens.bgColor.elevated,
    'quickInput.foreground': tokens.fgColor.default,
    'quickInputList.focusBackground': tokens.control.bgActive,
    'quickInputList.focusForeground': tokens.fgColor.default,
    'pickerGroup.border': tokens.borderColor.default,
    'pickerGroup.foreground': tokens.fgColor.muted,
  };
}

function getNotificationAndMenuColors(tokens) {
  return {
    'notifications.background': tokens.bgColor.elevated,
    'notifications.border': tokens.borderColor.default,
    'notifications.foreground': tokens.fgColor.default,
    'notificationCenterHeader.background': tokens.bgColor.elevated,
    'notificationCenterHeader.foreground': tokens.fgColor.default,
    'menu.background': tokens.bgColor.elevated,
    'menu.border': tokens.borderColor.default,
    'menu.selectionBackground': tokens.control.bgActive,
    'menu.selectionForeground': tokens.fgColor.default,
  };
}

function getPeekViewColors(tokens) {
  return {
    'peekView.border': tokens.borderColor.accentEmphasis,
    'peekViewEditor.background': tokens.bgColor.elevated,
    'peekViewEditorGutter.background': tokens.bgColor.elevated,
    'peekViewEditor.matchHighlightBackground': tokens.editor.findMatchMediumBg,
    'peekViewResult.background': tokens.bgColor.elevated,
    'peekViewResult.fileForeground': tokens.fgColor.default,
    'peekViewResult.lineForeground': tokens.fgColor.muted,
    'peekViewResult.matchHighlightBackground': tokens.editor.findMatchMediumBg,
    'peekViewResult.selectionBackground': tokens.control.bgActive,
    'peekViewResult.selectionForeground': tokens.fgColor.default,
    'peekViewTitle.background': tokens.bgColor.inset,
    'peekViewTitleDescription.foreground': tokens.fgColor.muted,
    'peekViewTitleLabel.foreground': tokens.fgColor.default,
  };
}

function getScrollbarColors(tokens) {
  return {
    'scrollbar.shadow': tokens.shadow.default,
    'scrollbarSlider.background': tokens.scrollbar.thumbBg,
    'scrollbarSlider.hoverBackground': tokens.scrollbar.thumbHoverBg,
    'scrollbarSlider.activeBackground': tokens.scrollbar.thumbActiveBg,
  };
}

function getDiffColors(tokens) {
  return {
    'diffEditor.insertedTextBackground': tokens.diff.additionTextBg,
    'diffEditor.removedTextBackground': tokens.diff.deletionTextBg,
    'diffEditor.insertedLineBackground': tokens.diff.additionLineBg,
    'diffEditor.removedLineBackground': tokens.diff.deletionLineBg,
  };
}

function getTerminalColors(tokens) {
  return {
    'terminal.background': tokens.terminal.bg,
    'terminal.foreground': tokens.terminal.fg,
    'terminalCursor.foreground': tokens.editor.cursor,
    'terminal.tab.activeBorder': tokens.borderColor.accentEmphasis,
    'terminal.inactiveSelectionBackground': tokens.terminal.inactiveSelectionBg,
    'terminal.ansiBlack': tokens.terminal.ansiBlack,
    'terminal.ansiRed': tokens.terminal.ansiRed,
    'terminal.ansiGreen': tokens.terminal.ansiGreen,
    'terminal.ansiYellow': tokens.terminal.ansiYellow,
    'terminal.ansiBlue': tokens.terminal.ansiBlue,
    'terminal.ansiMagenta': tokens.terminal.ansiMagenta,
    'terminal.ansiCyan': tokens.terminal.ansiCyan,
    'terminal.ansiWhite': tokens.terminal.ansiWhite,
    'terminal.ansiBrightBlack': tokens.terminal.ansiBrightBlack,
    'terminal.ansiBrightRed': tokens.terminal.ansiBrightRed,
    'terminal.ansiBrightGreen': tokens.terminal.ansiBrightGreen,
    'terminal.ansiBrightYellow': tokens.terminal.ansiBrightYellow,
    'terminal.ansiBrightBlue': tokens.terminal.ansiBrightBlue,
    'terminal.ansiBrightMagenta': tokens.terminal.ansiBrightMagenta,
    'terminal.ansiBrightCyan': tokens.terminal.ansiBrightCyan,
    'terminal.ansiBrightWhite': tokens.terminal.ansiBrightWhite,
  };
}
