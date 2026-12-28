import { getFlavorDefinition, getThemeTokens } from '../tokens/index.mjs';
import { getZedSyntax } from './syntax.mjs';
import { getZedWorkbenchColors } from './workbenchColors.mjs';

export const manifest = {
  id: 'hakimi-deuteranopia-theme',
  name: 'Hakimi Deuteranopia Safe',
  schema_version: 1,
  authors: ['hakimi'],
  description:
    'A deuteranopia-safe theme extension built entirely using accessible colors',
  repository: 'https://github.com/zogwosh/hakimi-theme',
};

export const ZED_THEME_FAMILIES = Object.freeze({
  deuteranopia: {
    name: 'Hakimi Deuteranopia Safe',
    file: 'hakimi-deuteranopia.json',
  },
  'soft-dark': { name: 'Hakimi Soft Dark', file: 'hakimi-soft-dark.json' },
  'tol-dark': { name: 'Hakimi Tol Dark', file: 'hakimi-tol-dark.json' },
});

/**
 * Compiles a single Zed theme object for the specified flavor.
 *
 * Uses pure Semantic Tokens and Workbench/Tree-sitter captures conforming to Zed's schema:
 * https://zed.dev/schema/themes/v0.2.0.json
 */
export function compileZedTheme(flavor = 'dark', providedTokens = null) {
  const { mode, name } = getFlavorDefinition(flavor);
  const tokens = providedTokens ?? getThemeTokens(flavor);
  const workbenchColors = getZedWorkbenchColors(tokens);
  const syntax = getZedSyntax(tokens);

  return {
    name,
    appearance: mode,
    style: {
      ...workbenchColors,
      syntax,
    },
  };
}

/**
 * Compiles a Zed theme family for the given family id and flavors.
 * Accepts precomputed theme tokens ({ [flavor]: tokens }) from the build pipeline.
 */
export function compileZedThemeFamily(
  familyId,
  flavorNames,
  tokensByFlavor = null,
) {
  if (!Object.hasOwn(ZED_THEME_FAMILIES, familyId)) {
    throw new Error(`Unknown Zed theme family "${familyId}".`);
  }
  if (!Array.isArray(flavorNames) || flavorNames.length === 0) {
    throw new Error(
      `Zed theme family "${familyId}" requires at least one flavor.`,
    );
  }
  const family = ZED_THEME_FAMILIES[familyId];
  return {
    $schema: 'https://zed.dev/schema/themes/v0.2.0.json',
    name: family.name,
    author: 'hakimi',
    themes: flavorNames.map((flavor) => {
      const definition = getFlavorDefinition(flavor);
      if (definition.zedFamily !== familyId) {
        throw new Error(
          `Flavor "${flavor}" belongs to Zed family "${definition.zedFamily}", not "${familyId}".`,
        );
      }
      return compileZedTheme(flavor, tokensByFlavor?.[flavor] ?? null);
    }),
  };
}
