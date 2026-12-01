/**
 * Compiles component variables for Obsidian (Links, Callouts, Tables, Tags, Form Controls).
 *
 * @param {object} tokens
 * @returns {string} CSS variable declarations
 */
export function compileComponentVariables(tokens) {
  return [
    '  /* --- Link Variables --- */',
    `  --link-color: ${tokens.fgColor.accent};`,
    `  --link-color-hover: ${tokens.control.accentFgHover};`,
    `  --link-decoration: none;`,
    `  --link-decoration-hover: underline;`,
    `  --link-external-color: ${tokens.fgColor.info};`,
    `  --link-external-color-hover: ${tokens.control.infoFgHover};`,
    `  --link-unresolved-color: ${tokens.fgColor.subtle};`,
    '  --link-unresolved-opacity: 0.7;',
    '  --link-unresolved-decoration-style: dashed;',
    `  --link-unresolved-decoration-color: ${tokens.borderColor.default};`,
    '',
    /* --- Built-in Callout Type Colors (RGB triplets for rgba mixing) --- */
    '  --callout-default: var(--color-blue-rgb);',
    '  --callout-summary: var(--color-blue-rgb);',
    '  --callout-info: var(--color-cyan-rgb);',
    '  --callout-todo: var(--color-cyan-rgb);',
    '  --callout-tip: var(--color-green-rgb);',
    '  --callout-success: var(--color-green-rgb);',
    '  --callout-question: var(--color-yellow-rgb);',
    '  --callout-warning: var(--color-yellow-rgb);',
    '  --callout-fail: var(--color-red-rgb);',
    '  --callout-error: var(--color-red-rgb);',
    '  --callout-bug: var(--color-red-rgb);',
    '  --callout-example: var(--color-purple-rgb);',
    '  --callout-quote: var(--text-muted-rgb);',
    '',
    '  /* --- Tables & Lists --- */',
    `  --table-border-color: ${tokens.borderColor.default};`,
    '  --table-border-width: 1px;',
    `  --table-header-background: ${tokens.bgColor.elevated};`,
    `  --table-header-background-hover: ${tokens.control.bgHover};`,
    `  --table-header-border-color: ${tokens.borderColor.default};`,
    '  --table-header-border-width: 1px;',
    `  --table-header-color: ${tokens.fgColor.emphasis};`,
    `  --table-text-color: ${tokens.fgColor.default};`,
    '  --table-background: transparent;',
    `  --table-column-alt-background: ${tokens.control.bgHover};`,
    `  --list-marker-color: ${tokens.fgColor.muted};`,
    '',
    '  /* --- Tags, Checkboxes & Blockquotes --- */',
    `  --tag-color: ${tokens.fgColor.accent};`,
    `  --tag-color-hover: ${tokens.fgColor.accent};`,
    `  --tag-background: ${tokens.control.bgSelected};`,
    `  --tag-background-hover: ${tokens.control.bgActive};`,
    `  --tag-border-color: ${tokens.borderColor.default};`,
    `  --tag-border-color-hover: ${tokens.borderColor.emphasis};`,
    '  --tag-border-width: 1px;',
    '  --tag-radius: var(--radius-s);',
    '  --tag-padding-x: 0.5em;',
    '  --tag-padding-y: 0.15em;',
    `  --checkbox-color: ${tokens.bgColor.accentEmphasis};`,
    `  --checkbox-color-hover: ${tokens.control.accentFgHover};`,
    `  --checkbox-marker-color: ${tokens.fgColor.onEmphasis};`,
    `  --checkbox-border-color: ${tokens.borderColor.emphasis};`,
    `  --checkbox-border-color-hover: ${tokens.borderColor.accentEmphasis};`,
    `  --checklist-done-color: ${tokens.fgColor.subtle};`,
    '  --checklist-done-decoration: line-through;',
    `  --blockquote-border-color: ${tokens.fgColor.accent};`,
    '  --blockquote-border-thickness: 2px;',
    `  --blockquote-color: ${tokens.fgColor.muted};`,
    '  --blockquote-background-color: transparent;',
    '',
    '  /* --- Properties (Metadata) --- */',
    '  --metadata-background: transparent;',
    `  --metadata-border-color: ${tokens.borderColor.default};`,
    `  --metadata-divider-color: ${tokens.borderColor.default};`,
    `  --metadata-divider-color-hover: ${tokens.borderColor.emphasis};`,
    `  --metadata-divider-color-focus: ${tokens.borderColor.accentEmphasis};`,
    `  --metadata-property-background-hover: ${tokens.control.bgHover};`,
    `  --metadata-property-background-active: ${tokens.control.bgActive};`,
    `  --metadata-label-text-color: ${tokens.fgColor.muted};`,
    `  --metadata-label-text-color-hover: ${tokens.fgColor.default};`,
  ].join('\n');
}

/**
 * Compiles low-specificity component rules adhering to official Obsidian theme guidelines.
 *
 * @returns {string}
 */
export function compileComponentRules() {
  return `/* ------------------Obsidian Native Components Rules------------------- */
/* Links: Unresolved notes use dashed underline for dual-coding identification */
.markdown-rendered .internal-link.is-unresolved {
  color: var(--link-unresolved-color);
  opacity: var(--link-unresolved-opacity);
  text-decoration: underline dashed var(--link-unresolved-decoration-color);
}

/* Callouts: Clean borders and accessible typography */
.callout {
  border-left: 3px solid rgb(var(--callout-color));
  border-radius: var(--radius-s);
  background-color: rgba(var(--callout-color), 0.08);
}

.callout-title {
  color: rgb(var(--callout-color));
  font-weight: 600;
}

/* Tags: Clean pill layout */
.tag {
  color: var(--tag-color);
  background-color: var(--tag-background);
  border: var(--tag-border-width, 1px) solid var(--tag-border-color);
  border-radius: var(--tag-radius, var(--radius-s));
  padding: 0.1em 0.4em;
  transition: background-color 0.15s ease;
}

.tag:hover {
  background-color: var(--tag-background-hover);
  border-color: var(--tag-border-color-hover);
}`;
}
