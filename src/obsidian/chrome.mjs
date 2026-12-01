/**
 * Compiles window frame, ribbon, status bar, tabs, and navigation variables.
 *
 * @param {object} tokens
 * @returns {string} CSS variable declarations
 */
export function compileChromeVariables(tokens) {
  return [
    '  /* --- Window Chrome & Frame --- */',
    `  --titlebar-background: ${tokens.bgColor.inset};`,
    `  --titlebar-background-focused: ${tokens.bgColor.inset};`,
    `  --titlebar-text-color: ${tokens.fgColor.muted};`,
    `  --titlebar-text-color-focused: ${tokens.fgColor.default};`,
    `  --status-bar-background: ${tokens.bgColor.inset};`,
    `  --status-bar-text-color: ${tokens.fgColor.muted};`,
    `  --status-bar-border-color: ${tokens.borderColor.default};`,
    `  --ribbon-background: ${tokens.bgColor.inset};`,
    `  --ribbon-background-collapsed: ${tokens.bgColor.inset};`,
    '',
    '  /* --- Connected Tabs System --- */',
    `  --tab-background-active: ${tokens.bgColor.default};`,
    `  --tab-text-color: ${tokens.fgColor.muted};`,
    `  --tab-text-color-active: ${tokens.fgColor.emphasis};`,
    `  --tab-text-color-focused: ${tokens.fgColor.default};`,
    `  --tab-text-color-focused-active: ${tokens.fgColor.emphasis};`,
    '  --tab-outline-color: transparent;',
    `  --tab-divider-color: ${tokens.borderColor.default};`,
    '',
    '  /* --- Scrollbars --- */',
    '  --scrollbar-bg: transparent;',
    `  --scrollbar-thumb-bg: ${tokens.scrollbar.thumbBg};`,
    `  --scrollbar-active-thumb-bg: ${tokens.scrollbar.thumbActiveBg};`,
    '',
    '  /* --- Navigation & File Explorer --- */',
    `  --nav-item-color: ${tokens.fgColor.muted};`,
    `  --nav-item-color-hover: ${tokens.fgColor.default};`,
    `  --nav-item-color-active: ${tokens.fgColor.emphasis};`,
    `  --nav-item-color-selected: ${tokens.fgColor.emphasis};`,
    `  --nav-item-background-hover: ${tokens.control.bgHover};`,
    `  --nav-item-background-active: ${tokens.control.bgSelected};`,
    `  --nav-item-background-selected: ${tokens.control.bgSelected};`,
    `  --nav-indentation-guide-color: ${tokens.borderColor.default};`,
    `  --nav-collapse-icon-color: ${tokens.fgColor.muted};`,
    `  --nav-collapse-icon-color-collapsed: ${tokens.fgColor.subtle};`,
  ].join('\n');
}

/**
 * Compiles structural rules for window chrome, status bar and connected tabs,
 * preventing visual traps (horizontal slashes, double bounding boxes, and muddy strips).
 *
 * @returns {string}
 */
export function compileChromeStructuralRules() {
  return `/* ------------------Window Chrome & Connected Tabs Rules------------------- */
.workspace-tab-header-container {
  background-color: var(--background-secondary-alt);
  border-bottom: 1px solid var(--divider-color);
}

.workspace-tab-header {
  border: none;
  outline: none;
}

.workspace-tab-header.is-active {
  background-color: var(--tab-background-active);
  box-shadow: none;
  border-top-left-radius: var(--radius-s);
  border-top-right-radius: var(--radius-s);
}

.workspace-tab-header.is-active::before,
.workspace-tab-header.is-active::after {
  display: none;
}

.status-bar {
  background-color: var(--status-bar-background);
  border-top: 1px solid var(--status-bar-border-color);
}`;
}
