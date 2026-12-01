import { getThemeTokens } from '../tokens/index.mjs';
import {
  compileChromeStructuralRules,
  compileChromeVariables,
} from './chrome.mjs';
import {
  compileComponentRules,
  compileComponentVariables,
} from './components.mjs';
import { compileFoundationsVariables } from './foundations.mjs';
import {
  compileCodeSyntaxRules,
  compileCodeSyntaxVariables,
} from './syntax.mjs';

export const manifest = {
  name: 'Hakimi Deuteranopia Safe',
  minAppVersion: '1.13.0',
  author: 'hakimi',
  authorUrl: 'https://github.com/zogwosh/hakimi-theme',
};

/**
 * Compiles the complete Obsidian theme.css string in a clean, top-down structure.
 * Purely driven by the unified 3-Tier Semantic Tokens and conforms to Obsidian standards.
 *
 * @param {{ light?: object, dark?: object } | null} [themeTokens=null] Precomputed semantic tokens
 * @param {string} [version='2.0.1'] Package version for banner comment
 * @returns {string} Complete compiled theme.css content
 */
export function compileObsidianTheme(themeTokens = null, version = '2.0.1') {
  const banner = compileThemeBanner(version);
  const darkThemeVariables = compileFlavorThemeVariables(
    'dark',
    themeTokens?.dark ?? null,
  );
  const lightThemeVariables = compileFlavorThemeVariables(
    'light',
    themeTokens?.light ?? null,
  );
  const chromeRules = compileChromeStructuralRules();
  const syntaxRules = compileCodeSyntaxRules();
  const componentRules = compileComponentRules();

  return `${[
    banner,
    darkThemeVariables,
    lightThemeVariables,
    chromeRules,
    syntaxRules,
    componentRules,
  ].join('\n\n')}\n`;
}

/**
 * Compiles the top-level theme banner and copyright comment.
 *
 * @param {string} version
 * @returns {string}
 */
function compileThemeBanner(version) {
  return `/* -----------------------------------------------------------------------------
 * Hakimi Deuteranopia Safe Theme for Obsidian
 * Version: ${version}
 * Pure Semantic Design Tokens & Deuteranopia Color Calibration
 * Conforms to Obsidian Developer Documentation (https://docs.obsidian.md/Themes)
 * ----------------------------------------------------------------------------- */`;
}

/**
 * Compiles all CSS variables for a specific theme flavor ('dark' | 'light').
 *
 * @param {'dark' | 'light'} flavor
 * @param {object | null} [providedTokens=null]
 * @returns {string}
 */
export function compileFlavorThemeVariables(flavor, providedTokens = null) {
  const tokens = providedTokens ?? getThemeTokens(flavor);
  const selector = flavor === 'light' ? '.theme-light' : '.theme-dark';

  const declarations = [
    compileFoundationsVariables(tokens),
    compileChromeVariables(tokens),
    compileCodeSyntaxVariables(tokens),
    compileComponentVariables(tokens),
  ].join('\n\n');

  return `${selector} {\n${declarations}\n}`;
}
