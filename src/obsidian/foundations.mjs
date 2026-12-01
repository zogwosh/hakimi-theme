/**
 * Compiles foundational CSS variables for Obsidian for a given theme mode.
 * Conforms to the Obsidian Developer Documentation (Foundations: Colors, Backgrounds, Text).
 * Consumes exclusively Primer-style semantic tokens (zero hardcoded colors).
 *
 * @param {object} tokens
 * @returns {string} CSS declarations for the theme flavor
 */
export function compileFoundationsVariables(tokens) {
  const { accentHsl, rgbChannels } = tokens.meta.formats;

  return [
    '  /* --- Accent Colors & Channels --- */',
    `  --accent-h: ${accentHsl.h.toFixed(1)};`,
    `  --accent-s: ${accentHsl.s.toFixed(1)}%;`,
    `  --accent-l: ${accentHsl.l.toFixed(1)}%;`,
    `  --color-accent: ${tokens.fgColor.accent};`,
    `  --color-accent-1: ${tokens.control.accentFgHover};`,
    `  --color-accent-2: ${tokens.borderColor.accentEmphasis};`,
    `  --interactive-accent: ${tokens.bgColor.accentEmphasis};`,
    `  --interactive-accent-hover: ${tokens.control.accentFgHover};`,
    `  --interactive-accent-rgb: ${rgbChannels.accent};`,
    '',
    '  /* --- Four-Zone Spatial Backgrounds --- */',
    `  --background-primary: ${tokens.bgColor.default};`,
    `  --background-primary-alt: ${tokens.bgColor.defaultAlt};`,
    `  --background-secondary: ${tokens.bgColor.muted};`,
    `  --background-secondary-alt: ${tokens.bgColor.inset};`,
    `  --background-modifier-hover: ${tokens.control.bgHover};`,
    `  --background-modifier-active-hover: ${tokens.control.bgActive};`,
    `  --background-modifier-selected: ${tokens.control.bgSelected};`,
    `  --background-modifier-box-shadow: ${tokens.shadow.default};`,
    `  --background-modifier-form-field: ${tokens.control.bgActive};`,
    `  --background-modifier-form-field-highlighted: ${tokens.control.bgSelected};`,
    '',
    '  /* --- Borders & Focus Rings --- */',
    `  --background-modifier-border: ${tokens.borderColor.default};`,
    `  --background-modifier-border-hover: ${tokens.borderColor.emphasis};`,
    `  --background-modifier-border-focus: ${tokens.borderColor.accentEmphasis};`,
    `  --divider-color: ${tokens.borderColor.default};`,
    `  --divider-color-hover: ${tokens.borderColor.emphasis};`,
    '',
    '  /* --- Typography & Foregrounds --- */',
    `  --text-normal: ${tokens.fgColor.default};`,
    `  --text-normal-rgb: ${rgbChannels.textDefault};`,
    `  --text-muted: ${tokens.fgColor.muted};`,
    `  --text-muted-rgb: ${rgbChannels.textMuted};`,
    `  --text-faint: ${tokens.fgColor.subtle};`,
    `  --text-on-accent: ${tokens.fgColor.onEmphasis};`,
    `  --text-on-accent-inverted: ${tokens.fgColor.default};`,
    `  --text-selection: ${tokens.editor.selectionBg};`,
    '  --text-highlight-bg: rgba(var(--color-yellow-rgb), 0.4);',
    '  --text-highlight-bg-active: rgba(var(--color-orange-rgb), 0.6);',
    `  --text-accent: ${tokens.fgColor.accent};`,
    `  --text-accent-hover: ${tokens.control.accentFgHover};`,
    `  --caret-color: ${tokens.editor.cursor};`,
    '',
    '  /* --- Headings & Inline Titles --- */',
    `  --inline-title-color: ${tokens.fgColor.default};`,
    '  --inline-title-weight: 700;',
    `  --heading-formatting: ${tokens.fgColor.subtle};`,
    `  --h1-color: ${tokens.fgColor.default};`,
    `  --h2-color: ${tokens.fgColor.default};`,
    `  --h3-color: ${tokens.fgColor.default};`,
    `  --h4-color: ${tokens.fgColor.default};`,
    `  --h5-color: ${tokens.fgColor.default};`,
    `  --h6-color: ${tokens.fgColor.default};`,
    '',
    '  /* --- Neutral Base Scale (--color-base-*) --- */',
    compileBaseColorScale(tokens),
    '',
    '  /* --- Extended Semantic Colors & -rgb Channels --- */',
    compileExtendedColors(tokens),
  ].join('\n');
}

/**
 * Compiles the 12-step official Obsidian neutral base scale from tokens.meta.neutralScale.
 *
 * @param {object} tokens
 * @returns {string}
 */
function compileBaseColorScale(tokens) {
  return Object.entries(tokens.meta.neutralScale)
    .map(([step, color]) => `  --color-base-${step}: ${color};`)
    .join('\n');
}

/**
 * Compiles official extended functional colors with paired -rgb channel variables.
 *
 * @param {object} tokens
 * @returns {string}
 */
function compileExtendedColors(tokens) {
  const { rgbChannels } = tokens.meta.formats;
  const extendedColorEntries = [
    ['red', tokens.fgColor.danger, rgbChannels.red],
    ['orange', tokens.fgColor.severe, rgbChannels.orange],
    ['yellow', tokens.fgColor.attention, rgbChannels.yellow],
    ['green', tokens.fgColor.success, rgbChannels.green],
    ['cyan', tokens.fgColor.info, rgbChannels.cyan],
    ['blue', tokens.fgColor.accent, rgbChannels.blue],
    ['purple', tokens.syntax.fg.keyword, rgbChannels.purple],
    ['pink', tokens.syntax.fg.regex, rgbChannels.pink],
  ];

  const declarations = [];
  for (const [name, hex, channels] of extendedColorEntries) {
    declarations.push(`  --color-${name}: ${hex};`);
    declarations.push(`  --color-${name}-rgb: ${channels};`);
  }

  // Functional aliases
  declarations.push(
    `  --background-modifier-error: ${tokens.bgColor.dangerEmphasis};`,
  );
  declarations.push(`  --background-modifier-error-rgb: ${rgbChannels.red};`);
  declarations.push(
    `  --background-modifier-success: ${tokens.bgColor.successEmphasis};`,
  );
  declarations.push(
    `  --background-modifier-success-rgb: ${rgbChannels.green};`,
  );
  declarations.push(`  --text-error: ${tokens.fgColor.danger};`);
  declarations.push(`  --text-warning: ${tokens.fgColor.attention};`);
  declarations.push(`  --text-success: ${tokens.fgColor.success};`);

  return declarations.join('\n');
}
