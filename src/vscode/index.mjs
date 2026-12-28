import {
  FLAVOR_NAMES,
  getFlavorDefinition,
  getThemeTokens,
} from '../tokens/index.mjs';
import { getWorkbenchColors } from './workbenchColors.mjs';
import { getSyntaxHighlighting } from './syntaxHighlighting.mjs';

export const manifest = {
  publisher: 'hakimi',
  displayName: 'Hakimi Deuteranopia Safe',
  description:
    'A VSCode theme extension optimized specifically for deuteranopia (green-blindness) accessibility (Light and Dark versions)',
  engines: {
    vscode: '^1.80.0',
  },
  categories: ['Themes'],
  keywords: [
    'colorblind',
    'accessibility',
    'deuteranopia',
    'deutan',
    'theme',
    'colorblind-safe',
    'accessible',
  ],
  icon: 'images/icon.png',
  contributes: {
    themes: FLAVOR_NAMES.map((flavor) => {
      const { name, mode, fileStem } = getFlavorDefinition(flavor);
      return {
        label: name,
        uiTheme: mode === 'light' ? 'vs' : 'vs-dark',
        path: `./themes/hakimi-${fileStem}.json`,
      };
    }),
  },
  files: ['themes/*.json', 'images/icon.png', 'README.md', 'LICENSE'],
};

/**
 * Compiles a VS Code theme JSON object for the given flavor.
 * Uses pure Semantic Tokens and Workbench/Syntax mappings conforming to VS Code specifications.
 */
export function compileTheme(flavor, providedTokens = null) {
  const { mode, name } = getFlavorDefinition(flavor);
  const tokens = providedTokens ?? getThemeTokens(flavor);
  const colors = getWorkbenchColors(tokens);
  const { tokenColors, semanticTokenColors } = getSyntaxHighlighting(tokens);

  return {
    $schema: 'vscode://schemas/color-theme',
    name,
    type: mode,
    colors,
    semanticHighlighting: true,
    semanticTokenColors,
    tokenColors,
  };
}
