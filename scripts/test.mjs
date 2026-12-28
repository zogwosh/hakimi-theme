import fs from 'node:fs';
import { flavorEntries, flavors, theme, version } from '../dist/index.js';
import {
  FLAVOR_NAMES,
  flattenColorTokens,
  getFlavorDefinition,
  getThemeTokens,
} from '../src/tokens/index.mjs';
import { ZED_THEME_FAMILIES } from '../src/zed/index.mjs';

console.log('Validating generated deuteranopia semantic theme tokens...');

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));

// 1. Verify version and theme name
if (version !== pkg.version) {
  console.error(
    `FAIL: Version is ${version}, expected package.json version ${pkg.version}`,
  );
  process.exit(1);
}
if (theme !== 'deuteranopia') {
  console.error(`FAIL: Theme is ${theme}, expected deuteranopia`);
  process.exit(1);
}
console.log(`✓ Theme meta parameters are correct (${version}, ${theme})`);

// 2. Check flavors exist
if (!flavors.light || !flavors.dark || flavorEntries.length !== 2) {
  console.error('FAIL: Light or Dark flavor is missing in flavors', flavors);
  process.exit(1);
}
console.log('✓ Both light and dark flavors are present');

// 3. Validate every generated dist token against the unified src/tokens/ source of truth.
for (const flavorName of ['light', 'dark']) {
  const sourceTokens = getThemeTokens(flavorName);
  const sourceFlat = flattenColorTokens(sourceTokens);
  const actual = flavors[flavorName].colors;

  if (
    Object.keys(actual).sort().join() !== Object.keys(sourceFlat).sort().join()
  ) {
    console.error(
      `FAIL: Generated ${flavorName} token names differ from src/tokens/`,
    );
    process.exit(1);
  }
  for (const [key, hex] of Object.entries(sourceFlat)) {
    if (actual[key]?.hex !== hex) {
      console.error(
        `FAIL: ${flavorName}.${key} (${actual[key]?.hex}) differs from src/tokens/ (${hex})`,
      );
      process.exit(1);
    }
  }
  if (
    flavors[flavorName].tokens?.bgColor?.default !==
    sourceTokens.bgColor.default
  ) {
    console.error(
      `FAIL: ${flavorName} structured semantic tokens differ from src/tokens/`,
    );
    process.exit(1);
  }
}
console.log('✓ Both dist flavors match all unified src/tokens/ definitions');

// 4. Verify styling and theme files exist and have content
const styleFiles = [
  'dist/palette.json',
  'dist/index.js',
  'dist/index.d.ts',
  'dist/hakimi-deuteranopia.css',
  'dist/hakimi-deuteranopia.scss',
  'dist/hakimi-deuteranopia.less',
  ...FLAVOR_NAMES.map(
    (flavor) =>
      `vscode/themes/hakimi-${getFlavorDefinition(flavor).fileStem}.json`,
  ),
  ...Object.values(ZED_THEME_FAMILIES).map(
    (family) => `zed/themes/${family.file}`,
  ),
  'obsidian/theme.css',
  'obsidian/manifest.json',
];
for (const file of styleFiles) {
  if (!fs.existsSync(file)) {
    console.error(`FAIL: File ${file} does not exist`);
    process.exit(1);
  }
  const stat = fs.statSync(file);
  if (stat.size === 0) {
    console.error(`FAIL: File ${file} is empty`);
    process.exit(1);
  }
}
console.log(
  '✓ CSS, SCSS, Less, JS/TS/JSON, VSCode, Zed and Obsidian theme files successfully compiled',
);

// 5. Verify dist CSS/SCSS/Less use Primer-style semantic --hakimi-* naming
const distCss = fs.readFileSync('dist/hakimi-deuteranopia.css', 'utf8');
const distScss = fs.readFileSync('dist/hakimi-deuteranopia.scss', 'utf8');
const distLess = fs.readFileSync('dist/hakimi-deuteranopia.less', 'utf8');
for (const requiredVar of [
  '--hakimi-bg-color-default',
  '--hakimi-fg-color-default',
  '--hakimi-fg-color-on-emphasis',
  '--hakimi-border-color-default',
  '--hakimi-control-bg-hover',
  '--hakimi-syntax-keyword',
  '--hakimi-editor-cursor',
  '--hakimi-editor-selection-bg',
]) {
  if (!distCss.includes(requiredVar)) {
    console.error(
      `FAIL: dist/hakimi-deuteranopia.css missing semantic variable ${requiredVar}`,
    );
    process.exit(1);
  }
}
if (!distScss.includes('$hakimi-dark-bg-color-default:')) {
  console.error('FAIL: dist/hakimi-deuteranopia.scss missing semantic tokens');
  process.exit(1);
}
if (!distLess.includes('@hakimi-dark-bg-color-default:')) {
  console.error('FAIL: dist/hakimi-deuteranopia.less missing semantic tokens');
  process.exit(1);
}
console.log(
  '✓ CSS, SCSS, and Less exports expose pure semantic --hakimi-* tokens',
);

// 6. Verify VSCode theme files content
const lightTheme = JSON.parse(
  fs.readFileSync('vscode/themes/hakimi-deuteranopia-light.json', 'utf8'),
);
const darkTheme = JSON.parse(
  fs.readFileSync('vscode/themes/hakimi-deuteranopia-dark.json', 'utf8'),
);

if (
  lightTheme.name !== 'Hakimi Deuteranopia Light' ||
  lightTheme.type !== 'light'
) {
  console.error('FAIL: Light theme metadata is incorrect', lightTheme);
  process.exit(1);
}
if (
  darkTheme.name !== 'Hakimi Deuteranopia Dark' ||
  darkTheme.type !== 'dark'
) {
  console.error('FAIL: Dark theme metadata is incorrect', darkTheme);
  process.exit(1);
}
console.log('✓ Light and Dark VS Code theme configurations validated');

// 7. Verify Zed theme family content
const zedThemeFamily = JSON.parse(
  fs.readFileSync('zed/themes/hakimi-deuteranopia.json', 'utf8'),
);
if (zedThemeFamily.$schema !== 'https://zed.dev/schema/themes/v0.2.0.json') {
  console.error(
    `FAIL: Zed theme schema is ${zedThemeFamily.$schema}, expected https://zed.dev/schema/themes/v0.2.0.json`,
  );
  process.exit(1);
}
if (zedThemeFamily.name !== 'Hakimi Deuteranopia Safe') {
  console.error(
    `FAIL: Zed theme family name is ${zedThemeFamily.name}, expected Hakimi Deuteranopia Safe`,
  );
  process.exit(1);
}
if (
  !Array.isArray(zedThemeFamily.themes) ||
  zedThemeFamily.themes.length !== 2
) {
  console.error(
    `FAIL: Expected 2 themes in Zed theme family, found ${zedThemeFamily.themes ? zedThemeFamily.themes.length : 0}`,
  );
  process.exit(1);
}

const expectedZedThemes = {
  'Hakimi Deuteranopia Light': 'light',
  'Hakimi Deuteranopia Dark': 'dark',
};

for (const zedTheme of zedThemeFamily.themes) {
  const expectedAppearance = expectedZedThemes[zedTheme.name];
  if (!expectedAppearance) {
    console.error(
      `FAIL: Unexpected theme name in Zed family: ${zedTheme.name}`,
    );
    process.exit(1);
  }
  if (zedTheme.appearance !== expectedAppearance) {
    console.error(
      `FAIL: Zed theme ${zedTheme.name} appearance is ${zedTheme.appearance}, expected ${expectedAppearance}`,
    );
    process.exit(1);
  }
  if (!zedTheme.style?.syntax) {
    console.error(
      `FAIL: Zed theme ${zedTheme.name} is missing style or syntax definition`,
    );
    process.exit(1);
  }
}
console.log('✓ Zed theme family file successfully validated');

// 8. Verify Obsidian manifest and theme
const obsidianManifest = JSON.parse(
  fs.readFileSync('obsidian/manifest.json', 'utf8'),
);
if (obsidianManifest.name !== 'Hakimi Deuteranopia Safe') {
  console.error(
    `FAIL: Obsidian manifest name is ${obsidianManifest.name}, expected Hakimi Deuteranopia Safe`,
  );
  process.exit(1);
}
if (obsidianManifest.version !== pkg.version) {
  console.error(
    `FAIL: Obsidian manifest version is ${obsidianManifest.version}, expected ${pkg.version}`,
  );
  process.exit(1);
}
if (obsidianManifest.minAppVersion !== '1.13.0') {
  console.error(
    `FAIL: Obsidian manifest minAppVersion is ${obsidianManifest.minAppVersion}, expected 1.13.0`,
  );
  process.exit(1);
}
if (obsidianManifest.author !== 'hakimi') {
  console.error(
    `FAIL: Obsidian manifest author is ${obsidianManifest.author}, expected hakimi`,
  );
  process.exit(1);
}
console.log('✓ Obsidian manifest successfully validated');

// 9. Verify Obsidian theme.css contains official semantic CSS variables
const obsidianThemeCss = fs.readFileSync('obsidian/theme.css', 'utf8');
const requiredObsidianVariables = [
  '--background-primary',
  '--background-secondary',
  '--background-secondary-alt',
  '--text-normal',
  '--text-muted',
  '--text-faint',
  '--text-selection',
  '--inline-title-color',
  '--interactive-accent',
  '--code-background',
  '--code-keyword',
  '--code-function',
  '--code-string',
  '--callout-default',
  '--tab-background-active',
  '--titlebar-background',
  '--status-bar-background',
];

for (const variable of requiredObsidianVariables) {
  if (!obsidianThemeCss.includes(variable)) {
    console.error(
      `FAIL: obsidian/theme.css missing expected official CSS variable: ${variable}`,
    );
    process.exit(1);
  }
}
console.log(
  '✓ Obsidian theme.css contains all required official semantic CSS variables',
);

console.log(
  '\nALL TESTS PASSED SUCCESSFULLY! Unified semantic tokens across dist, VS Code, Zed, and Obsidian are verified.',
);
