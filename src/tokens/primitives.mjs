/**
 * Hakimi Theme Primitive Tokens
 *
 * Foundational color scales, editor anchor colors, and deuteranopia-safe chromatic palettes.
 * No Catppuccin dependencies.
 */

export const ANCHOR_EDITOR_BACKGROUND = {
  dark: '#263238',
  light: '#ffead8',
  softDark: '#2d3342',
};

export const CHROMATIC_PALETTES = {
  dark: {
    blue: '#7ab2ff',
    cyan: '#80dcff',
    teal: '#50c0b6',
    amber: '#e1be6a',
    peach: '#ff9536',
    violet: '#e878cf',
    red: '#ff8585',
  },
  light: {
    blue: '#336fd6',
    cyan: '#005b9f',
    teal: '#00747a',
    amber: '#684100',
    peach: '#7a3f00',
    violet: '#6f1f65',
    red: '#8a1f1f',
  },
  softDark: {
    blue: '#80a1cc',
    cyan: '#88a7c4',
    teal: '#8fb28d',
    amber: '#c7b885',
    peach: '#c7b885',
    violet: '#8894aa',
    red: '#cf8991',
  },
};

export const NEUTRAL_PALETTES = {
  dark: {
    textHighContrast: '#f5f7fa',
    textDefault: '#e0e0e0',
    textMuted: '#99a0a8',
    textSubtle: '#6c7880',
    borderStrong: '#41535c',
    borderSubtle: '#33424a',
    borderMuted: '#2b373e',
  },
  light: {
    textHighContrast: '#1f2328',
    textDefault: '#45494c',
    textMuted: '#6f706f',
    textSubtle: '#9e9085',
    borderStrong: '#c4af9d',
    borderSubtle: '#dec9b7',
    borderMuted: '#ebd9c9',
  },
  softDark: {
    textHighContrast: '#cdd6e6',
    textDefault: '#b8c2d4',
    textMuted: '#8894aa',
    textSubtle: '#7a869c',
    borderStrong: '#475066',
    borderSubtle: '#3b4356',
    borderMuted: '#333a4b',
  },
};

/**
 * Calibrated ANSI 16-Color Terminal Palettes (8 Normal + 8 Bright).
 *
 * Implements:
 * 1. Semantic Inversion for Light mode (White slots provide readable dark text).
 * 2. Distinct OKLCH perceptual lightness and chroma gradients between Normal and Bright.
 * 3. Integrates Hakimi signature Peach warm tone.
 * 4. High-discrimination Yellow pair in Light mode (#8f6300 vs #4a2800, ΔE > 0.22).
 */
export const TERMINAL_ANSI_PALETTES = {
  dark: {
    black: '#192226',
    red: CHROMATIC_PALETTES.dark.red,
    green: CHROMATIC_PALETTES.dark.teal,
    yellow: CHROMATIC_PALETTES.dark.amber,
    blue: CHROMATIC_PALETTES.dark.blue,
    magenta: CHROMATIC_PALETTES.dark.violet,
    cyan: CHROMATIC_PALETTES.dark.cyan,
    white: NEUTRAL_PALETTES.dark.textDefault,
    brightBlack: NEUTRAL_PALETTES.dark.textMuted,
    brightRed: '#ffa3a3',
    brightGreen: '#72ded5',
    brightYellow: CHROMATIC_PALETTES.dark.peach,
    brightBlue: '#9ec8ff',
    brightMagenta: '#f0a3e0',
    brightCyan: '#a8e7ff',
    brightWhite: '#ffffff',
  },
  light: {
    black: NEUTRAL_PALETTES.light.textHighContrast,
    red: CHROMATIC_PALETTES.light.red,
    green: CHROMATIC_PALETTES.light.teal,
    yellow: '#8f6300',
    blue: CHROMATIC_PALETTES.light.blue,
    magenta: CHROMATIC_PALETTES.light.violet,
    cyan: CHROMATIC_PALETTES.light.cyan,
    white: NEUTRAL_PALETTES.light.textDefault,
    brightBlack: NEUTRAL_PALETTES.light.textMuted,
    brightRed: '#aa2222',
    brightGreen: '#00575c',
    brightYellow: '#4a2800',
    brightBlue: '#255ec4',
    brightMagenta: '#851d78',
    brightCyan: '#004c85',
    brightWhite: NEUTRAL_PALETTES.light.textHighContrast,
  },
  softDark: {
    black: '#232836',
    red: CHROMATIC_PALETTES.softDark.red,
    green: CHROMATIC_PALETTES.softDark.teal,
    yellow: CHROMATIC_PALETTES.softDark.amber,
    blue: CHROMATIC_PALETTES.softDark.blue,
    magenta: '#c28a92',
    cyan: CHROMATIC_PALETTES.softDark.cyan,
    white: NEUTRAL_PALETTES.softDark.textDefault,
    brightBlack: NEUTRAL_PALETTES.softDark.textSubtle,
    brightRed: '#dca1a8',
    brightGreen: '#a8c6a6',
    brightYellow: '#d6ca9d',
    brightBlue: '#9bb6da',
    brightMagenta: '#d4a3aa',
    brightCyan: '#a2bdd6',
    brightWhite: '#d8e0ee',
  },
};
