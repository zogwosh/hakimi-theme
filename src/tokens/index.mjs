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

/**
 * Gets the complete Primer-structured Semantic Token object for the given mode ('dark' | 'light').
 */
export function getThemeTokens(mode = 'dark') {
  const normalizedMode = mode === 'light' ? 'light' : 'dark';
  const editorBaseHex = ANCHOR_EDITOR_BACKGROUND[normalizedMode];
  const backgrounds = deriveWorkbenchBackgrounds(editorBaseHex, normalizedMode);
  const neutrals = NEUTRAL_PALETTES[normalizedMode];
  const chromatics = CHROMATIC_PALETTES[normalizedMode];
  const terminalAnsi = TERMINAL_ANSI_PALETTES[normalizedMode];
  const neutralScale = deriveNeutralScale({
    backgrounds,
    neutrals,
    mode: normalizedMode,
  });

  return createSemanticTokens({
    mode: normalizedMode,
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
