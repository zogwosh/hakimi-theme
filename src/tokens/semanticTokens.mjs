import { hexToRgb, opacity, rgbToHsl } from '../colors.mjs';
import { adjustOklchLightness } from './derivation.mjs';

/**
 * Creates the complete Semantic Token tree for a specific theme mode,
 * structured after GitHub Primer Primitives conventions:
 *
 * 1. Functional UI Tokens (orthogonal Role × Property × Emphasis/Muted):
 *    - bgColor:     4-zone spatial surfaces + semantic muted/emphasis fills
 *    - fgColor:     typography hierarchy + semantic role foregrounds + onEmphasis
 *    - borderColor: demarcation & focus borders
 *    - control:     interactive hover/active/selected/disabled/drop states
 *    - shadow:      elevation shadow
 * 2. Domain Tokens (strictly zero duplicate aliases with functional tokens):
 *    - editor:      cursor, selection, line numbers, guides, highlights
 *    - scrollbar:   thumb rest/hover/active
 *    - diff:        addition/deletion/conflict highlights
 *    - syntax:      { fg, styles } unified color + dual-coding font styles
 *    - terminal:    surfaces + calibrated ANSI 16-color palette
 * 3. Platform Extension Metadata (isolated under meta):
 *    - meta:        { neutralScale, collaboration, formats }
 */
export function createSemanticTokens({
  mode,
  variant = 'deuteranopia',
  backgrounds,
  neutrals,
  chromatics,
  terminalAnsi,
  neutralScale,
}) {
  const isDark = mode === 'dark';

  const bgColor = createBgColorTokens(backgrounds, neutrals, chromatics);
  const fgColor = createFgColorTokens(neutrals, chromatics, isDark);
  const borderColor = createBorderColorTokens(neutrals, chromatics);
  const control = createControlTokens(
    backgrounds,
    neutrals,
    chromatics,
    borderColor,
    isDark,
  );
  const shadow = createShadowTokens(isDark);
  const editor = createEditorTokens({
    fgColor,
    borderColor,
    control,
    chromatics,
    isDark,
  });
  const scrollbar = createScrollbarTokens(fgColor);
  const diff = createDiffTokens(fgColor);
  const buildSyntax = SYNTAX_BUILDERS[variant];
  if (!buildSyntax) {
    throw new Error(`Unknown syntax variant "${variant}".`);
  }
  const syntax = buildSyntax(chromatics, neutrals);
  const terminal = createTerminalTokens(
    backgrounds,
    neutrals,
    fgColor,
    terminalAnsi,
  );
  const meta = createMetaTokens({
    editor,
    fgColor,
    syntax,
    neutralScale,
    isDark,
  });

  return {
    mode,
    bgColor,
    fgColor,
    borderColor,
    control,
    shadow,
    editor,
    scrollbar,
    diff,
    syntax,
    terminal,
    meta,
  };
}

function createBgColorTokens(backgrounds, neutrals, chromatics) {
  return {
    // 4-Zone Spatial Surfaces (Primer naming: inset / muted / default / elevated)
    default: backgrounds.editor, // Zone 4: Editor canvas & active connected tab
    defaultAlt: backgrounds.editorAlt, // Subtle alternate editor surface
    muted: backgrounds.sidebar, // Zone 2: Primary sidebar
    inset: backgrounds.chrome, // Zone 1: TitleBar, StatusBar & TabBar strip
    elevated: backgrounds.panel, // Zone 3: Bottom panel, auxiliary bar, overlays
    translucent: opacity(backgrounds.editor, 0.6), // Translucent editor backdrop
    neutralMuted: opacity(neutrals.textDefault, 0.1), // Inline code / preformat pill

    // Semantic Role Backgrounds (Muted tints + Emphasis solid fills)
    accentMuted: opacity(chromatics.blue, 0.15),
    accentEmphasis: chromatics.blue,
    infoMuted: opacity(chromatics.cyan, 0.15),
    infoEmphasis: chromatics.cyan,
    successMuted: opacity(chromatics.teal, 0.15),
    successEmphasis: chromatics.teal,
    attentionMuted: opacity(chromatics.amber, 0.15),
    attentionEmphasis: chromatics.amber,
    dangerMuted: opacity(chromatics.red, 0.15),
    dangerEmphasis: chromatics.red,
    severeMuted: opacity(chromatics.peach, 0.15),
    severeEmphasis: chromatics.peach,
    subtleMuted: opacity(neutrals.textSubtle, 0.15),
  };
}

function createFgColorTokens(neutrals, chromatics, isDark) {
  return {
    // Typography Hierarchy
    default: neutrals.textDefault,
    emphasis: neutrals.textHighContrast,
    muted: neutrals.textMuted,
    subtle: neutrals.textSubtle,
    onEmphasis: isDark ? '#141c21' : '#ffffff',

    // Semantic Role Foregrounds
    accent: chromatics.blue,
    info: chromatics.cyan,
    success: chromatics.teal,
    attention: chromatics.amber,
    danger: chromatics.red,
    severe: chromatics.peach,
  };
}

function createBorderColorTokens(neutrals, chromatics) {
  return {
    default: neutrals.borderSubtle,
    muted: neutrals.borderMuted,
    emphasis: neutrals.borderStrong,
    accentEmphasis: chromatics.blue,
    accentMuted: opacity(chromatics.blue, 0.7),
    transparent: '#00000000',
  };
}

function createControlTokens(
  backgrounds,
  neutrals,
  chromatics,
  borderColor,
  isDark,
) {
  const overlayBase = isDark ? '#ffffff' : '#000000';
  return {
    bgHover: opacity(overlayBase, isDark ? 0.05 : 0.04),
    bgActive: opacity(overlayBase, isDark ? 0.09 : 0.08),
    bgSelected: opacity(overlayBase, isDark ? 0.07 : 0.06),
    bgDisabled: opacity(neutrals.textSubtle, 0.2),
    // Mode-asymmetric input surface: recessed below elevated overlays in dark,
    // crisply brighter than elevated overlays in light (preventing sunken dark boxes).
    inputBg: isDark
      ? backgrounds.editor
      : adjustOklchLightness(backgrounds.panel, 0.016),
    // Low-fatigue text input focus border (replaces harsh saturated blue rings).
    focusBorder: borderColor.emphasis,
    accentBgHover: opacity(chromatics.blue, 0.85),
    accentFgHover: adjustOklchLightness(chromatics.blue, isDark ? 0.06 : -0.08),
    infoFgHover: adjustOklchLightness(chromatics.cyan, isDark ? 0.06 : -0.08),
    dropTargetBg: opacity(chromatics.blue, isDark ? 0.2 : 0.18),
  };
}

function createShadowTokens(isDark) {
  return {
    default: opacity('#000000', isDark ? 0.3 : 0.12),
  };
}

function createEditorTokens({
  fgColor,
  borderColor,
  control,
  chromatics,
  isDark,
}) {
  const selectionBg = opacity(chromatics.blue, isDark ? 0.35 : 0.25);
  const selectionInactiveBg = opacity(chromatics.blue, isDark ? 0.18 : 0.12);

  return {
    cursor: fgColor.accent,
    selectionBg,
    selectionInactiveBg,
    lineHighlightBg: opacity(
      isDark ? '#ffffff' : '#000000',
      isDark ? 0.04 : 0.03,
    ),
    lineNumberFg: fgColor.subtle,
    lineNumberActiveFg: fgColor.default,
    whitespaceFg: borderColor.default,
    indentGuideBorder: borderColor.muted,
    indentGuideActiveBorder: fgColor.muted,
    bracketMatchBg: control.bgActive,
    wordHighlightBg: selectionInactiveBg,
    wordHighlightStrongBg: selectionBg,
    findMatchBg: opacity(fgColor.attention, 0.4),
    findMatchMediumBg: opacity(fgColor.attention, 0.3),
    findMatchMutedBg: opacity(fgColor.attention, 0.2),
    debuggerActiveLineBg: opacity(fgColor.attention, 0.15),
  };
}

function createScrollbarTokens(fgColor) {
  return {
    thumbBg: opacity(fgColor.muted, 0.2),
    thumbHoverBg: opacity(fgColor.muted, 0.35),
    thumbActiveBg: opacity(fgColor.muted, 0.5),
  };
}

function createDiffTokens(fgColor) {
  return {
    additionTextBg: opacity(fgColor.success, 0.18),
    deletionTextBg: opacity(fgColor.danger, 0.18),
    additionLineBg: opacity(fgColor.success, 0.1),
    deletionLineBg: opacity(fgColor.danger, 0.1),
    conflictOursBg: opacity(fgColor.success, 0.2),
    conflictTheirsBg: opacity(fgColor.accent, 0.2),
  };
}

function createSyntaxTokens(chromatics, neutrals) {
  const fg = {
    keyword: chromatics.violet,
    function: chromatics.blue,
    type: chromatics.amber,
    string: chromatics.cyan,
    number: chromatics.peach,
    constant: chromatics.peach,
    comment: neutrals.textMuted,
    variable: neutrals.textDefault,
    property: chromatics.teal,
    parameter: chromatics.cyan,
    operator: neutrals.textDefault,
    punctuation: neutrals.textMuted,
    tag: chromatics.violet,
    attribute: chromatics.teal,
    regex: chromatics.peach,
    error: chromatics.red,
  };

  /**
   * Canonical Color × Font-Style Dual-Coding definitions (VS Code reference).
   */
  const styles = {
    keyword: { color: fg.keyword, bold: true },
    keywordAsync: { color: fg.keyword, bold: true, italic: true },
    label: { color: fg.keyword, italic: true },
    contextKeyword: { color: fg.keyword, italic: true },
    type: { color: fg.type },
    typeConcrete: { color: fg.type, bold: true },
    typeAbstract: { color: fg.type, italic: true },
    typeBuiltin: { color: fg.type, bold: true, italic: true },
    function: { color: fg.function },
    functionDeclaration: { color: fg.function, bold: true },
    functionBuiltin: { color: fg.function, bold: true, italic: true },
    decorator: { color: fg.function, italic: true },
    variable: { color: fg.variable },
    variableBuiltin: { color: fg.variable, bold: true, italic: true },
    variableReadonly: { color: fg.constant, bold: true },
    property: { color: fg.property },
    propertyDeclaration: { color: fg.property, bold: true },
    propertyReadonly: { color: fg.constant, bold: true },
    readonlyModifier: { bold: true },
    parameter: { color: fg.parameter, italic: true },
    attribute: { color: fg.attribute, italic: true },
    string: { color: fg.string },
    number: { color: fg.number },
    constant: { color: fg.constant, bold: true },
    constantBuiltin: { color: fg.constant, bold: true, italic: true },
    regex: { color: fg.regex },
    comment: { color: fg.comment, italic: true },
    commentDoc: { color: fg.comment, bold: true, italic: true },
    operator: { color: fg.operator },
    punctuation: { color: fg.punctuation },
    tag: { color: fg.tag, bold: true },
    markupHeading: { color: fg.keyword, bold: true },
    markupBold: { color: fg.type, bold: true },
    markupItalic: { color: fg.parameter, italic: true },
    markupCode: { color: fg.string },
    markupLink: { color: fg.function, underline: true },
    error: { color: fg.error, bold: true },
    deprecated: { strikethrough: true },
  };

  return { fg, styles };
}

/**
 * Soft Dark human-semantic 5-role syntax token mapping:
 * Fixed values share misty green, actions use misty blue, types use soft yellow,
 * errors/regex use misty red, and structural skeleton/everyday locals stay neutral.
 */
function createSoftDarkSyntaxTokens(chromatics, neutrals) {
  const fg = {
    keyword: neutrals.textMuted,
    function: chromatics.blue,
    type: chromatics.amber,
    string: chromatics.teal,
    number: chromatics.teal,
    constant: chromatics.teal,
    comment: neutrals.textSubtle,
    variable: neutrals.textDefault,
    property: neutrals.textDefault,
    parameter: neutrals.textDefault,
    operator: neutrals.textMuted,
    punctuation: neutrals.textMuted,
    tag: chromatics.blue,
    attribute: neutrals.textDefault,
    regex: chromatics.red,
    error: chromatics.red,
  };

  const styles = {
    keyword: { color: fg.keyword, bold: true },
    keywordAsync: { color: fg.keyword, bold: true, italic: true },
    label: { color: fg.keyword, italic: true },
    contextKeyword: { color: fg.keyword, italic: true },
    type: { color: fg.type },
    typeConcrete: { color: fg.type },
    typeAbstract: { color: fg.type, italic: true },
    typeBuiltin: { color: fg.type, italic: true },
    function: { color: fg.function },
    functionDeclaration: { color: fg.function },
    functionBuiltin: { color: fg.function, italic: true },
    decorator: { color: fg.function, italic: true },
    variable: { color: fg.variable },
    variableBuiltin: { color: fg.variable, italic: true },
    variableReadonly: { color: fg.variable },
    property: { color: fg.property },
    propertyDeclaration: { color: fg.property },
    propertyReadonly: { color: fg.property },
    readonlyModifier: null,
    parameter: { color: fg.parameter, italic: true },
    attribute: { color: fg.attribute },
    string: { color: fg.string },
    number: { color: fg.number },
    constant: { color: fg.constant },
    constantBuiltin: { color: fg.constant, italic: true },
    regex: { color: fg.regex },
    comment: { color: fg.comment, italic: true },
    commentDoc: { color: fg.comment, italic: true },
    operator: { color: fg.operator },
    punctuation: { color: fg.punctuation },
    tag: { color: fg.tag },
    markupHeading: { color: fg.function, bold: true },
    markupBold: { color: fg.variable, bold: true },
    markupItalic: { color: fg.type, italic: true },
    markupCode: { color: fg.string },
    markupLink: { color: fg.function, underline: true },
    error: { color: fg.error, bold: true },
    deprecated: { strikethrough: true },
  };

  return { fg, styles };
}

const SYNTAX_BUILDERS = {
  deuteranopia: createSyntaxTokens,
  softDark: createSoftDarkSyntaxTokens,
};

function createTerminalTokens(backgrounds, neutrals, fgColor, terminalAnsi) {
  return {
    bg: backgrounds.panel,
    fg: neutrals.textDefault,
    inactiveSelectionBg: opacity(fgColor.accent, 0.15),
    ansiBlack: terminalAnsi.black,
    ansiRed: terminalAnsi.red,
    ansiGreen: terminalAnsi.green,
    ansiYellow: terminalAnsi.yellow,
    ansiBlue: terminalAnsi.blue,
    ansiMagenta: terminalAnsi.magenta,
    ansiCyan: terminalAnsi.cyan,
    ansiWhite: terminalAnsi.white,
    ansiBrightBlack: terminalAnsi.brightBlack,
    ansiBrightRed: terminalAnsi.brightRed,
    ansiBrightGreen: terminalAnsi.brightGreen,
    ansiBrightYellow: terminalAnsi.brightYellow,
    ansiBrightBlue: terminalAnsi.brightBlue,
    ansiBrightMagenta: terminalAnsi.brightMagenta,
    ansiBrightCyan: terminalAnsi.brightCyan,
    ansiBrightWhite: terminalAnsi.brightWhite,
  };
}

function formatRgbChannels(hex) {
  const { r, g, b } = hexToRgb(hex);
  return `${r}, ${g}, ${b}`;
}

/**
 * Platform-specific metadata isolated from core functional tokens.
 */
function createMetaTokens({ editor, fgColor, syntax, neutralScale, isDark }) {
  const remotePalette = [
    fgColor.danger,
    fgColor.severe,
    fgColor.attention,
    fgColor.success,
    syntax.fg.keyword,
    fgColor.info,
  ];

  const collaboration = {
    accents: [editor.cursor, ...remotePalette],
    players: [
      {
        cursor: editor.cursor,
        selection: editor.selectionBg,
        background: editor.cursor,
      },
      ...remotePalette.map((color) => ({
        cursor: color,
        selection: opacity(color, isDark ? 0.28 : 0.22),
        background: color,
      })),
    ],
  };

  const { r, g, b } = hexToRgb(fgColor.accent);
  const formats = {
    accentHsl: rgbToHsl(r, g, b),
    rgbChannels: {
      accent: formatRgbChannels(fgColor.accent),
      textDefault: formatRgbChannels(fgColor.default),
      textMuted: formatRgbChannels(fgColor.muted),
      red: formatRgbChannels(fgColor.danger),
      orange: formatRgbChannels(fgColor.severe),
      yellow: formatRgbChannels(fgColor.attention),
      green: formatRgbChannels(fgColor.success),
      cyan: formatRgbChannels(fgColor.info),
      blue: formatRgbChannels(fgColor.accent),
      purple: formatRgbChannels(syntax.fg.keyword),
      pink: formatRgbChannels(syntax.fg.regex),
    },
  };

  return {
    neutralScale,
    collaboration,
    formats,
  };
}
