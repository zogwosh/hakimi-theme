/**
 * Compiles official Obsidian --code-* CSS variables for a given theme mode.
 *
 * @param {import('../tokens/index.mjs').ThemeTokens} tokens
 * @returns {string} CSS declarations for code variables
 */
export function compileCodeSyntaxVariables(tokens) {
  const { fg: syntaxFg } = tokens.syntax;
  return [
    '  /* --- Code Blocks & Syntax Variables --- */',
    `  --code-background: ${tokens.bgColor.elevated};`,
    `  --code-normal: ${tokens.fgColor.default};`,
    `  --code-comment: ${syntaxFg.comment};`,
    `  --code-keyword: ${syntaxFg.keyword};`,
    `  --code-function: ${syntaxFg.function};`,
    `  --code-string: ${syntaxFg.string};`,
    `  --code-value: ${syntaxFg.number};`,
    `  --code-property: ${syntaxFg.property};`,
    `  --code-operator: ${syntaxFg.operator};`,
    `  --code-punctuation: ${syntaxFg.punctuation};`,
    `  --code-tag: ${syntaxFg.tag};`,
    `  --code-important: ${syntaxFg.regex};`,
    `  --code-error: ${syntaxFg.error};`,
  ].join('\n');
}

/**
 * Compiles CodeMirror 6 and Prism syntax highlighting rules.
 * Implements the Color x Font Style Dual-Coding Matrix for Deuteranopia accessibility.
 *
 * @returns {string}
 */
export function compileCodeSyntaxRules() {
  return `/* ------------------Code Syntax Highlighting (Dual-Coding Matrix)------------------- */
/* Inline Code & Code Blocks */
code,
pre > code {
  color: var(--code-normal);
  background-color: var(--code-background);
  font-family: var(--font-monospace);
}

/* Keywords (Color: Violet, Style: Bold) */
.cm-s-obsidian .cm-keyword,
.token.keyword {
  color: var(--code-keyword);
  font-weight: 700;
}

/* Comments (Color: Muted Slate, Style: Italic) */
.cm-s-obsidian .cm-comment,
.token.comment {
  color: var(--code-comment);
  font-style: italic;
}

/* Functions & Methods (Color: Blue) */
.cm-s-obsidian .cm-def,
.cm-s-obsidian .cm-function,
.token.function {
  color: var(--code-function);
}

/* Strings (Color: Cyan) */
.cm-s-obsidian .cm-string,
.token.string {
  color: var(--code-string);
}

/* Numbers & Values (Color: Peach) */
.cm-s-obsidian .cm-number,
.token.number,
.token.boolean {
  color: var(--code-value);
}

/* Properties & Fields (Color: Teal - Decoupled from Variables) */
.cm-s-obsidian .cm-property,
.token.property {
  color: var(--code-property);
}

/* Operators (Color: Default Foreground) */
.cm-s-obsidian .cm-operator,
.token.operator {
  color: var(--code-operator);
}

/* Punctuation & Brackets (Color: Muted Slate) */
.cm-s-obsidian .cm-punctuation,
.token.punctuation {
  color: var(--code-punctuation);
}

/* Tags & Built-ins (Color: Violet, Style: Bold — aligned with VS Code) */
.cm-s-obsidian .cm-tag,
.token.tag,
.token.builtin {
  color: var(--code-tag);
  font-weight: 700;
}

/* Regular Expressions & Special (Color: Peach) */
.token.regex,
.token.important {
  color: var(--code-important);
}

/* Syntax Errors (Bold — aligned with VS Code) */
.token.error,
.cm-s-obsidian .cm-error {
  color: var(--code-error);
  font-weight: 700;
  text-decoration: underline wavy var(--code-error);
}`;
}
