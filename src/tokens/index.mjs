import {
  deriveNeutralScale,
  deriveWorkbenchBackgrounds,
} from './derivation.mjs';
import {
  ANCHOR_EDITOR_BACKGROUND,
  CHROMATIC_PALETTES,
  NEUTRAL_PALETTES,
  TERMINAL_ANSI_PALETTES,
} from './primitives.mjs';
import { createSemanticTokens } from './semanticTokens.mjs';
import { createTolDarkTokens } from './tolDark.mjs';

const EXPORTABLE_TOKEN_GROUPS = [
  ['bgColor', (tokens) => tokens.bgColor],
  ['fgColor', (tokens) => tokens.fgColor],
  ['borderColor', (tokens) => tokens.borderColor],
  ['control', (tokens) => tokens.control],
  ['shadow', (tokens) => tokens.shadow],
  ['editor', (tokens) => tokens.editor],
  ['scrollbar', (tokens) => tokens.scrollbar],
  ['diff', (tokens) => tokens.diff],
  ['syntax', (tokens) => tokens.syntax.fg],
  ['terminal', (tokens) => tokens.terminal],
];

function camelToSnake(value) {
  return value.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
}

export const FLAVOR_DEFINITIONS = Object.freeze({
  light: {
    mode: 'light',
    variant: 'deuteranopia',
    name: 'Hakimi Deuteranopia Light',
    fileStem: 'deuteranopia-light',
    zedFamily: 'deuteranopia',
  },
  dark: {
    mode: 'dark',
    variant: 'deuteranopia',
    name: 'Hakimi Deuteranopia Dark',
    fileStem: 'deuteranopia-dark',
    zedFamily: 'deuteranopia',
  },
  softDark: {
    mode: 'dark',
    variant: 'softDark',
    name: 'Hakimi Soft Dark',
    fileStem: 'soft-dark',
    zedFamily: 'soft-dark',
  },
  tolDark: {
    mode: 'dark',
    variant: 'tolDark',
    name: 'Hakimi Tol Dark',
    fileStem: 'tol-dark',
    zedFamily: 'tol-dark',
  },
});

export const FLAVOR_NAMES = Object.freeze(Object.keys(FLAVOR_DEFINITIONS));

export function getFlavorDefinition(flavor) {
  if (!Object.hasOwn(FLAVOR_DEFINITIONS, flavor)) {
    throw new Error(
      `Unknown theme flavor "${flavor}". Known flavors: ${FLAVOR_NAMES.join(', ')}`,
    );
  }
  return FLAVOR_DEFINITIONS[flavor];
}

/**
 * Gets the complete Primer-structured Semantic Token object for the given flavor
 * ('dark' | 'light' | 'softDark' | 'tolDark').
 */
export function getThemeTokens(flavor = 'dark') {
  const { mode: normalizedMode, variant } = getFlavorDefinition(flavor);
  if (flavor === 'tolDark') return createTolDarkTokens();
  const editorBaseHex = ANCHOR_EDITOR_BACKGROUND[flavor];
  const backgrounds = deriveWorkbenchBackgrounds(editorBaseHex, normalizedMode);
  const neutrals = NEUTRAL_PALETTES[flavor];
  const chromatics = CHROMATIC_PALETTES[flavor];
  const terminalAnsi = TERMINAL_ANSI_PALETTES[flavor];
  const neutralScale = deriveNeutralScale({
    backgrounds,
    neutrals,
    mode: normalizedMode,
  });

  return createSemanticTokens({
    mode: normalizedMode,
    variant,
    backgrounds,
    neutrals,
    chromatics,
    terminalAnsi,
    neutralScale,
  });
}

/**
 * Returns the public semantic token tree for npm/JSON distribution
 * (excludes internal platform metadata under tokens.meta).
 */
export function getPublicTokenTree(tokens) {
  return {
    bgColor: tokens.bgColor,
    fgColor: tokens.fgColor,
    borderColor: tokens.borderColor,
    control: tokens.control,
    shadow: tokens.shadow,
    editor: tokens.editor,
    scrollbar: tokens.scrollbar,
    diff: tokens.diff,
    syntax: tokens.syntax.fg,
    terminal: tokens.terminal,
  };
}

/**
 * Flattens all public color semantic tokens into a flat Record<string, string>
 * (e.g. bg_color_default, fg_color_on_emphasis, border_color_default,
 * control_bg_hover, syntax_keyword, terminal_ansi_blue)
 * for npm, JSON, CSS, SCSS, and Less package exports.
 */
export function flattenColorTokens(tokens) {
  const flat = {};

  for (const [groupName, selectGroup] of EXPORTABLE_TOKEN_GROUPS) {
    const entries = selectGroup(tokens);
    if (!entries || typeof entries !== 'object') continue;
    const prefix = camelToSnake(groupName);
    for (const [key, value] of Object.entries(entries)) {
      if (typeof value === 'string' && value.startsWith('#')) {
        flat[`${prefix}_${camelToSnake(key)}`] = value.toLowerCase();
      }
    }
  }

  return flat;
}
