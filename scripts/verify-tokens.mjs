import assert from 'node:assert';
import fs from 'node:fs';
import {
  apcaLc,
  dEok,
  deutan,
  flatten,
  hexToRgb,
  rgbToOklch,
} from '../src/colors.mjs';
import { getThemeTokens } from '../src/tokens/index.mjs';
import {
  resolveTokenPath,
  VSCODE_OMITTED_DERIVED_KEYS,
  VSCODE_RED_GREEN_AUDIT_ALLOWLIST,
  VSCODE_WORKBENCH_SCHEMA,
} from '../src/vscode/workbenchSchema.mjs';

const vscodeRegistryLock = JSON.parse(
  fs.readFileSync('src/vscode/vscode-registry.lock.json', 'utf8'),
);

console.log(
  'Verifying Unified VS Code, Zed Editor, Obsidian & Dist Semantic Tokens...',
);

const catppuccinTerms = [
  'crust',
  'mantle',
  'surface0',
  'surface1',
  'surface2',
  'rosewater',
  'flamingo',
  'mauve',
  'sapphire',
  'maroon',
  'ctp-',
];

// 43 Official captures required by Zed documentation (https://zed.dev/docs/extensions/languages)
const requiredZedCaptures = [
  'attribute',
  'boolean',
  'comment',
  'comment.doc',
  'constant',
  'constant.builtin',
  'constructor',
  'embedded',
  'emphasis',
  'emphasis.strong',
  'enum',
  'function',
  'hint',
  'keyword',
  'label',
  'link_text',
  'link_uri',
  'number',
  'operator',
  'predictive',
  'preproc',
  'primary',
  'property',
  'punctuation',
  'punctuation.bracket',
  'punctuation.delimiter',
  'punctuation.list_marker',
  'punctuation.special',
  'string',
  'string.escape',
  'string.regex',
  'string.special',
  'string.special.symbol',
  'tag',
  'tag.doctype',
  'text.literal',
  'title',
  'type',
  'type.builtin',
  'variable',
  'variable.special',
  'variable.parameter',
  'variant',
];

const zedThemeFamilyFile = 'zed/themes/hakimi-deuteranopia.json';
const zedThemeFamily = JSON.parse(fs.readFileSync(zedThemeFamilyFile, 'utf8'));
const distPalette = JSON.parse(fs.readFileSync('dist/palette.json', 'utf8'));
const distArtifactContents = [
  ['dist/palette.json', fs.readFileSync('dist/palette.json', 'utf8')],
  ['dist/index.js', fs.readFileSync('dist/index.js', 'utf8')],
  [
    'dist/hakimi-deuteranopia.css',
    fs.readFileSync('dist/hakimi-deuteranopia.css', 'utf8'),
  ],
  [
    'dist/hakimi-deuteranopia.scss',
    fs.readFileSync('dist/hakimi-deuteranopia.scss', 'utf8'),
  ],
  [
    'dist/hakimi-deuteranopia.less',
    fs.readFileSync('dist/hakimi-deuteranopia.less', 'utf8'),
  ],
];

function findTextMateRule(tokenColors, scope) {
  return tokenColors.find(
    (rule) => Array.isArray(rule.scope) && rule.scope.includes(scope),
  );
}

for (const flavor of ['dark', 'light']) {
  console.log(`\n========================================`);
  console.log(`  Validating ${flavor.toUpperCase()} Theme`);
  console.log(`========================================`);

  const tokens = getThemeTokens(flavor);
  const vsCodeThemeFile = `vscode/themes/hakimi-deuteranopia-${flavor}.json`;
  const vsCodeTheme = JSON.parse(fs.readFileSync(vsCodeThemeFile, 'utf8'));
  const zedTheme = zedThemeFamily.themes.find((t) => t.appearance === flavor);
  assert(zedTheme, `Zed theme for appearance ${flavor} not found!`);

  // ---------------------------------------------------------------------------
  // 1. VS Code 4-Zone Background Rules
  // ---------------------------------------------------------------------------
  console.log('1. VS Code 4-Zone Background Rule Verification:');
  const vsColors = vsCodeTheme.colors;
  assert.strictEqual(
    vsColors['titleBar.activeBackground'],
    vsColors['statusBar.background'],
    `VS Code: TitleBar and StatusBar backgrounds must be identical in ${flavor}!`,
  );
  assert.notStrictEqual(
    vsColors['sideBar.background'],
    vsColors['panel.background'],
    `VS Code: SideBar and Panel backgrounds should be distinct in ${flavor}!`,
  );
  assert.strictEqual(
    vsColors['editor.background'],
    tokens.bgColor.default,
    `VS Code: Editor background must match tokens.bgColor.default!`,
  );
  console.log('   ✓ VS Code 4-Zone background rules strictly satisfied.');

  // ---------------------------------------------------------------------------
  // 2. Zed 4-Zone Background Rules & Connected Tabs
  // ---------------------------------------------------------------------------
  console.log('2. Zed 4-Zone Background & Connected Tab Rule Verification:');
  const zedStyle = zedTheme.style;
  assert.strictEqual(
    zedStyle['title_bar.background'],
    zedStyle['status_bar.background'],
    `Zed: TitleBar and StatusBar backgrounds must be identical in ${flavor}!`,
  );
  assert.strictEqual(
    zedStyle['tab_bar.background'],
    zedStyle['title_bar.background'],
    `Zed: TabBar background must match TitleBar (Zone 1 Chrome) in ${flavor}!`,
  );
  assert.strictEqual(
    zedStyle['tab.active_background'],
    zedStyle['editor.background'],
    `Zed: Active Tab must seamlessly match Editor background in ${flavor}!`,
  );
  assert.strictEqual(
    zedStyle['editor.background'],
    tokens.bgColor.default,
    `Zed: Editor background must match tokens.bgColor.default!`,
  );
  assert.strictEqual(
    zedStyle['panel.background'],
    tokens.bgColor.muted,
    `Zed: Project panel background must match tokens.bgColor.muted!`,
  );
  console.log('   ✓ Zed 4-Zone background rules strictly satisfied.');

  // ---------------------------------------------------------------------------
  // 3. Obsidian 4-Zone Background & Connected Tab Rules
  // ---------------------------------------------------------------------------
  console.log(
    '3. Obsidian 4-Zone Background & Connected Tab Rule Verification:',
  );
  const obsidianCss = fs.readFileSync('obsidian/theme.css', 'utf8');
  const flavorSelector = flavor === 'light' ? '.theme-light' : '.theme-dark';
  const flavorBlockMatch = obsidianCss.match(
    new RegExp(`${flavorSelector} \\{([\\s\\S]*?)\\n\\}`),
  );
  assert(
    flavorBlockMatch,
    `Obsidian theme.css is missing selector block for ${flavorSelector}!`,
  );
  const flavorDeclarations = flavorBlockMatch[1];

  const extractVar = (name) => {
    const match = flavorDeclarations.match(new RegExp(`${name}:\\s*([^;]+);`));
    return match ? match[1].trim() : null;
  };

  assert.strictEqual(
    extractVar('--titlebar-background'),
    extractVar('--status-bar-background'),
    `Obsidian: TitleBar and StatusBar backgrounds must be identical in ${flavor}!`,
  );
  assert.strictEqual(
    extractVar('--status-bar-background'),
    tokens.bgColor.inset,
    `Obsidian: StatusBar background must match tokens.bgColor.inset in ${flavor}!`,
  );
  assert.strictEqual(
    extractVar('--tab-background-active'),
    tokens.bgColor.default,
    `Obsidian: Active Tab must seamlessly match tokens.bgColor.default in ${flavor}!`,
  );
  assert.strictEqual(
    extractVar('--background-primary'),
    tokens.bgColor.default,
    `Obsidian: Primary background must match tokens.bgColor.default in ${flavor}!`,
  );
  assert.strictEqual(
    extractVar('--background-secondary'),
    tokens.bgColor.muted,
    `Obsidian: Secondary background must match tokens.bgColor.muted in ${flavor}!`,
  );
  assert.strictEqual(
    extractVar('--tab-outline-color'),
    'transparent',
    `Obsidian: Tab outline color must be transparent to eliminate double bounding boxes!`,
  );
  assert.strictEqual(
    extractVar('--text-selection'),
    tokens.editor.selectionBg,
    `Obsidian: Text selection background must match tokens.editor.selectionBg in ${flavor}!`,
  );
  assert.strictEqual(
    extractVar('--inline-title-color'),
    tokens.fgColor.default,
    `Obsidian: Inline title color must match tokens.fgColor.default in ${flavor}!`,
  );
  assert.strictEqual(
    extractVar('--callout-default'),
    'var(--color-blue-rgb)',
    `Obsidian: Callout default must reference RGB triplet in ${flavor}!`,
  );
  console.log('   ✓ Obsidian 4-Zone background rules strictly satisfied.');

  // ---------------------------------------------------------------------------
  // 4. Cross-Platform Token Parity (VS Code Canonical Reference)
  // ---------------------------------------------------------------------------
  console.log(
    '4. Cross-Platform Token Parity Verification (VS Code Reference):',
  );
  const zedSyntax = zedStyle.syntax;
  const distFlavor = distPalette.flavors[flavor];

  // 4a. Cursor & Selection parity across VS Code, Zed, Obsidian, dist
  assert.strictEqual(
    zedStyle.players[0].cursor,
    vsColors['editorCursor.foreground'],
    `Parity (${flavor}): Zed local cursor (players[0]) must match VS Code editorCursor.foreground!`,
  );
  assert.strictEqual(
    extractVar('--caret-color'),
    vsColors['editorCursor.foreground'],
    `Parity (${flavor}): Obsidian --caret-color must match VS Code editorCursor.foreground!`,
  );
  assert.strictEqual(
    zedStyle.players[0].selection,
    vsColors['editor.selectionBackground'],
    `Parity (${flavor}): Zed local selection (players[0]) must match VS Code editor.selectionBackground!`,
  );
  assert.strictEqual(
    extractVar('--text-selection'),
    vsColors['editor.selectionBackground'],
    `Parity (${flavor}): Obsidian --text-selection must match VS Code editor.selectionBackground!`,
  );

  // 4b. Line numbers, search highlights, indent guides, scrollbars
  assert.strictEqual(
    zedStyle['editor.line_number'],
    vsColors['editorLineNumber.foreground'],
    `Parity (${flavor}): Zed editor.line_number must match VS Code!`,
  );
  assert.strictEqual(
    zedStyle['editor.active_line_number'],
    vsColors['editorLineNumber.activeForeground'],
    `Parity (${flavor}): Zed editor.active_line_number must match VS Code!`,
  );
  assert.strictEqual(
    zedStyle['search.active_match_background'],
    vsColors['editor.findMatchBackground'],
    `Parity (${flavor}): Zed search.active_match_background must match VS Code!`,
  );
  assert.strictEqual(
    zedStyle['search.match_background'],
    vsColors['editor.findMatchHighlightBackground'],
    `Parity (${flavor}): Zed search.match_background must match VS Code!`,
  );
  assert.strictEqual(
    zedStyle['editor.indent_guide'],
    vsColors['editorIndentGuide.background1'],
    `Parity (${flavor}): Zed editor.indent_guide must match VS Code!`,
  );
  assert.strictEqual(
    zedStyle['editor.indent_guide_active'],
    vsColors['editorIndentGuide.activeBackground1'],
    `Parity (${flavor}): Zed editor.indent_guide_active must match VS Code!`,
  );
  assert.strictEqual(
    zedStyle['scrollbar.thumb.background'],
    vsColors['scrollbarSlider.background'],
    `Parity (${flavor}): Zed scrollbar.thumb.background must match VS Code!`,
  );
  assert.strictEqual(
    zedStyle['scrollbar.thumb.hover_background'],
    vsColors['scrollbarSlider.hoverBackground'],
    `Parity (${flavor}): Zed scrollbar.thumb.hover_background must match VS Code!`,
  );
  assert.strictEqual(
    zedStyle['scrollbar.thumb.active_background'],
    vsColors['scrollbarSlider.activeBackground'],
    `Parity (${flavor}): Zed scrollbar.thumb.active_background must match VS Code!`,
  );
  assert.strictEqual(
    extractVar('--scrollbar-thumb-bg'),
    vsColors['scrollbarSlider.background'],
    `Parity (${flavor}): Obsidian --scrollbar-thumb-bg must match VS Code!`,
  );
  assert.strictEqual(
    extractVar('--scrollbar-active-thumb-bg'),
    vsColors['scrollbarSlider.activeBackground'],
    `Parity (${flavor}): Obsidian --scrollbar-active-thumb-bg must match VS Code!`,
  );

  // 4c. Terminal ANSI 16-color parity between VS Code and Zed
  const ansiPairs = [
    ['terminal.ansiBlack', 'terminal.ansi.black'],
    ['terminal.ansiRed', 'terminal.ansi.red'],
    ['terminal.ansiGreen', 'terminal.ansi.green'],
    ['terminal.ansiYellow', 'terminal.ansi.yellow'],
    ['terminal.ansiBlue', 'terminal.ansi.blue'],
    ['terminal.ansiMagenta', 'terminal.ansi.magenta'],
    ['terminal.ansiCyan', 'terminal.ansi.cyan'],
    ['terminal.ansiWhite', 'terminal.ansi.white'],
    ['terminal.ansiBrightBlack', 'terminal.ansi.bright_black'],
    ['terminal.ansiBrightRed', 'terminal.ansi.bright_red'],
    ['terminal.ansiBrightGreen', 'terminal.ansi.bright_green'],
    ['terminal.ansiBrightYellow', 'terminal.ansi.bright_yellow'],
    ['terminal.ansiBrightBlue', 'terminal.ansi.bright_blue'],
    ['terminal.ansiBrightMagenta', 'terminal.ansi.bright_magenta'],
    ['terminal.ansiBrightCyan', 'terminal.ansi.bright_cyan'],
    ['terminal.ansiBrightWhite', 'terminal.ansi.bright_white'],
  ];
  for (const [vsKey, zedKey] of ansiPairs) {
    assert.strictEqual(
      zedStyle[zedKey],
      vsColors[vsKey],
      `Parity (${flavor}): Zed ${zedKey} must match VS Code ${vsKey}!`,
    );
  }

  // 4d. Syntax color & font-style parity between VS Code and Zed
  const syntaxParityChecks = [
    ['keyword', 'keyword'],
    ['keyword.operator', 'keyword.operator'],
    ['entity.name.function', 'function'],
    ['entity.name.type', 'type'],
    ['string', 'string'],
    ['constant.numeric', 'number'],
    ['constant.language', 'constant'],
    ['variable.other.property', 'property'],
    ['variable.parameter', 'variable.parameter'],
    ['comment', 'comment'],
    ['comment.documentation', 'comment.doc'],
    ['entity.name.tag', 'tag'],
    ['markup.bold', 'emphasis.strong'],
    ['markup.italic', 'emphasis'],
  ];
  for (const [tmScope, zedCapture] of syntaxParityChecks) {
    const tmRule = findTextMateRule(vsCodeTheme.tokenColors, tmScope);
    assert(tmRule, `VS Code missing TextMate scope ${tmScope}`);
    const zedEntry = zedSyntax[zedCapture];
    assert(zedEntry, `Zed missing syntax capture ${zedCapture}`);
    assert.strictEqual(
      zedEntry.color,
      tmRule.settings.foreground,
      `Parity (${flavor}): Zed syntax.${zedCapture} color must match VS Code ${tmScope}!`,
    );
    const vsBold = (tmRule.settings.fontStyle || '').includes('bold');
    const vsItalic = (tmRule.settings.fontStyle || '').includes('italic');
    assert.strictEqual(
      zedEntry.font_weight === 700,
      vsBold,
      `Parity (${flavor}): Zed syntax.${zedCapture} bold weight must match VS Code ${tmScope}!`,
    );
    assert.strictEqual(
      zedEntry.font_style === 'italic',
      vsItalic,
      `Parity (${flavor}): Zed syntax.${zedCapture} italic style must match VS Code ${tmScope}!`,
    );
  }

  // 4e. Obsidian --code-* and dist/palette.json parity with VS Code
  assert.strictEqual(
    extractVar('--code-background'),
    vsColors['panel.background'],
  );
  assert.strictEqual(extractVar('--code-keyword'), tokens.syntax.fg.keyword);
  assert.strictEqual(extractVar('--code-function'), tokens.syntax.fg.function);
  assert.strictEqual(extractVar('--code-string'), tokens.syntax.fg.string);
  assert.strictEqual(extractVar('--code-property'), tokens.syntax.fg.property);
  assert.strictEqual(
    distFlavor.colors.bg_color_default.hex,
    vsColors['editor.background'],
  );
  assert.strictEqual(
    distFlavor.colors.bg_color_inset.hex,
    vsColors['titleBar.activeBackground'],
  );
  assert.strictEqual(
    distFlavor.colors.bg_color_muted.hex,
    vsColors['sideBar.background'],
  );
  assert.strictEqual(
    distFlavor.colors.bg_color_elevated.hex,
    vsColors['panel.background'],
  );
  assert.strictEqual(
    distFlavor.colors.editor_cursor.hex,
    vsColors['editorCursor.foreground'],
  );
  assert.strictEqual(
    distFlavor.colors.editor_selection_bg.hex,
    vsColors['editor.selectionBackground'],
  );
  console.log(
    '   ✓ Cross-platform parity strictly verified across VS Code, Zed, Obsidian, and dist.',
  );

  // ---------------------------------------------------------------------------
  // 5. Zero Catppuccin Leaks Verification (All Targets Including dist/*)
  // ---------------------------------------------------------------------------
  console.log('5. Zero Catppuccin Leaks Verification:');
  const vsCodeStr = JSON.stringify(vsCodeTheme);
  const zedStr = JSON.stringify(zedTheme);

  for (const term of catppuccinTerms) {
    assert(
      !vsCodeStr.includes(`"${term}"`),
      `Found legacy Catppuccin token "${term}" in ${vsCodeThemeFile}!`,
    );
    assert(
      !zedStr.includes(`"${term}"`),
      `Found legacy Catppuccin token "${term}" in ${zedThemeFamilyFile}!`,
    );
    assert(
      !obsidianCss.includes(term),
      `Found legacy Catppuccin token "${term}" in obsidian/theme.css!`,
    );
    for (const [distFile, distContent] of distArtifactContents) {
      assert(
        !distContent.includes(term),
        `Found legacy Catppuccin token "${term}" in ${distFile}!`,
      );
    }
  }
  console.log(
    '   ✓ Zero Catppuccin keys or scopes detected across VS Code, Zed, Obsidian, and dist/*.',
  );

  // ---------------------------------------------------------------------------
  // 6. Zed Official Tree-sitter Captures Coverage
  // ---------------------------------------------------------------------------
  console.log('6. Zed Official Tree-sitter Captures Coverage Verification:');
  for (const capture of requiredZedCaptures) {
    assert(
      zedSyntax[capture] !== undefined,
      `Missing required Tree-sitter capture "${capture}" in Zed ${flavor} theme!`,
    );
    assert(
      typeof zedSyntax[capture].color === 'string' &&
        zedSyntax[capture].color.startsWith('#'),
      `Capture "${capture}" does not have a valid hex color in Zed ${flavor} theme!`,
    );
  }
  console.log(
    `   ✓ All ${requiredZedCaptures.length} official Zed captures strictly covered.`,
  );

  // ---------------------------------------------------------------------------
  // 7. APCA Contrast Verification
  // ---------------------------------------------------------------------------
  console.log('7. APCA Accessibility Verification (vs Editor Canvas):');
  const bg = tokens.bgColor.default;
  const fg = tokens.fgColor.default;
  const fgScore = Math.abs(apcaLc(fg, bg));
  console.log(
    `   - Foreground text contrast: Lc ${fgScore.toFixed(1)} (threshold >= 60)`,
  );
  assert(fgScore >= 60, `Foreground text contrast too low: ${fgScore}`);

  for (const [name, color] of Object.entries(tokens.syntax.fg)) {
    if (name === 'comment') continue;
    const score = Math.abs(apcaLc(color, bg));
    console.log(`   - Syntax ${name} (${color}): Lc ${score.toFixed(1)}`);
    assert(score >= 45, `Syntax ${name} contrast too low: ${score}`);
  }
  console.log('   ✓ All key foregrounds pass APCA readability criteria.');

  // ---------------------------------------------------------------------------
  // 8. Deuteranopia Color Difference Verification
  // ---------------------------------------------------------------------------
  console.log('8. Deuteranopia Simulated Discriminability:');
  const syntaxPairs = [
    ['keyword', 'function'],
    ['function', 'type'],
    ['type', 'string'],
    ['string', 'number'],
    ['keyword', 'string'],
    ['property', 'variable'],
    ['property', 'string'],
    ['property', 'function'],
  ];

  for (const [a, b] of syntaxPairs) {
    const colA = tokens.syntax.fg[a];
    const colB = tokens.syntax.fg[b];
    const simA = deutan(colA, bg);
    const simB = deutan(colB, bg);
    const diff = dEok(simA, simB);
    console.log(
      `   - ΔE_OK(${a}, ${b}) under deutan simulation: ${diff.toFixed(3)}`,
    );
    assert(
      diff >= 0.04,
      `Deutan distinction between ${a} and ${b} too low: ${diff}`,
    );
  }
  console.log('   ✓ Deuteranopia distinctiveness verified.');

  // ---------------------------------------------------------------------------
  // 9. Terminal ANSI 16-Color Palette Verification
  // ---------------------------------------------------------------------------
  console.log('9. Terminal ANSI 16-Color Palette Verification:');
  const term = tokens.terminal;
  const termBg = term.bg;

  const normalColors = [
    ['Black', term.ansiBlack],
    ['Red', term.ansiRed],
    ['Green', term.ansiGreen],
    ['Yellow', term.ansiYellow],
    ['Blue', term.ansiBlue],
    ['Magenta', term.ansiMagenta],
    ['Cyan', term.ansiCyan],
    ['White', term.ansiWhite],
  ];

  const brightColors = [
    ['BrightBlack', term.ansiBrightBlack],
    ['BrightRed', term.ansiBrightRed],
    ['BrightGreen', term.ansiBrightGreen],
    ['BrightYellow', term.ansiBrightYellow],
    ['BrightBlue', term.ansiBrightBlue],
    ['BrightMagenta', term.ansiBrightMagenta],
    ['BrightCyan', term.ansiBrightCyan],
    ['BrightWhite', term.ansiBrightWhite],
  ];

  for (let i = 0; i < 8; i++) {
    const [normName, normCol] = normalColors[i];
    const [brName, brCol] = brightColors[i];

    // Guarantee Normal and Bright are never identical duplicates
    assert.notStrictEqual(
      normCol,
      brCol,
      `Terminal ${flavor}: ${normName} and ${brName} must have distinct colors!`,
    );

    const pairDiff = dEok(normCol, brCol);
    console.log(`   - ΔE_OK(${normName}, ${brName}): ${pairDiff.toFixed(3)}`);
    assert(
      pairDiff >= 0.04,
      `Terminal ${flavor}: Distinction between ${normName} and ${brName} too low (${pairDiff.toFixed(3)})!`,
    );
  }

  // Yellow pair specific distinction under Deuteranopia simulation
  const simYellow = deutan(term.ansiYellow, termBg);
  const simBrightYellow = deutan(term.ansiBrightYellow, termBg);
  const yellowDeutanDiff = dEok(simYellow, simBrightYellow);
  console.log(
    `   - ΔE_OK(Yellow, BrightYellow) under deutan: ${yellowDeutanDiff.toFixed(3)}`,
  );
  assert(
    yellowDeutanDiff >= 0.05,
    `Terminal ${flavor}: Yellow vs BrightYellow deutan distinction too low (${yellowDeutanDiff.toFixed(3)})!`,
  );
  console.log('   ✓ Terminal ANSI 16-color palette verified.');

  // ---------------------------------------------------------------------------
  // 10. VS Code 2026 Declarative Schema Integrity, APCA & Monotonicity Audit
  // ---------------------------------------------------------------------------
  console.log('10. VS Code 2026 Declarative Schema & APCA Audit:');
  assert.strictEqual(
    vsCodeTheme.$schema,
    'vscode://schemas/color-theme',
    `VS Code ${flavor} theme must declare official $schema URI!`,
  );

  const schemaKeys = Object.keys(VSCODE_WORKBENCH_SCHEMA).sort();
  const actualKeys = Object.keys(vsColors).sort();
  assert.deepStrictEqual(
    actualKeys,
    schemaKeys,
    `VS Code ${flavor} colors keys drifted from VSCODE_WORKBENCH_SCHEMA!`,
  );

  let apcaPairsChecked = 0;
  for (const [colorKey, slot] of Object.entries(VSCODE_WORKBENCH_SCHEMA)) {
    const expectedVal = resolveTokenPath(tokens, slot.token);
    assert.strictEqual(
      vsColors[colorKey],
      expectedVal,
      `VS Code ${flavor}: "${colorKey}" (${vsColors[colorKey]}) differs from schema token ${slot.token} (${expectedVal})!`,
    );
    if (slot.onBg) {
      const bgVal = resolveTokenPath(tokens, slot.onBg);
      const flatFg = flatten(expectedVal, bgVal);
      const lc = Math.abs(apcaLc(flatFg, bgVal));
      assert(
        lc >= slot.minLc,
        `VS Code ${flavor} APCA failure: "${colorKey}" (${slot.token}=${expectedVal} on ${slot.onBg}=${bgVal}) has Lc ${lc.toFixed(1)} < ${slot.minLc}!`,
      );
      apcaPairsChecked++;
    }
  }

  // Interaction state opacity monotonicity (hover < selected < active; scrollbar rest < hover < active)
  const hoverAlpha = hexToRgb(tokens.control.bgHover).a;
  const selectedAlpha = hexToRgb(tokens.control.bgSelected).a;
  const activeAlpha = hexToRgb(tokens.control.bgActive).a;
  assert(
    hoverAlpha < selectedAlpha && selectedAlpha < activeAlpha,
    `Control overlay monotonicity violated in ${flavor}: hover=${hoverAlpha}, selected=${selectedAlpha}, active=${activeAlpha}`,
  );

  const sbRest = hexToRgb(tokens.scrollbar.thumbBg).a;
  const sbHover = hexToRgb(tokens.scrollbar.thumbHoverBg).a;
  const sbActive = hexToRgb(tokens.scrollbar.thumbActiveBg).a;
  assert(
    sbRest < sbHover && sbHover < sbActive,
    `Scrollbar thumb monotonicity violated in ${flavor}: rest=${sbRest}, hover=${sbHover}, active=${sbActive}`,
  );

  // 4-zone spatial background distinctness
  const zones = new Set([
    tokens.bgColor.inset,
    tokens.bgColor.muted,
    tokens.bgColor.elevated,
    tokens.bgColor.default,
  ]);
  assert.strictEqual(
    zones.size,
    4,
    `4-Zone spatial surfaces collapsed in ${flavor}! Expected 4 distinct zones.`,
  );

  // Mode-asymmetric inputBg geometry (prevent sunken dark inputs in light mode)
  const getOklchL = (hex) => {
    const { r, g, b } = hexToRgb(hex);
    return rgbToOklch(r, g, b).l;
  };
  const inputL = getOklchL(tokens.control.inputBg);
  const elevatedL = getOklchL(tokens.bgColor.elevated);
  if (flavor === 'light') {
    assert(
      inputL >= elevatedL,
      `Light mode inputBg (${tokens.control.inputBg}, L=${inputL.toFixed(3)}) must not be darker than elevated overlays (${tokens.bgColor.elevated}, L=${elevatedL.toFixed(3)})!`,
    );
  } else {
    assert(
      inputL <= elevatedL,
      `Dark mode inputBg (${tokens.control.inputBg}, L=${inputL.toFixed(3)}) must not exceed elevated overlays (${tokens.bgColor.elevated}, L=${elevatedL.toFixed(3)})!`,
    );
  }

  // Root-Only Fallback-Graph & Hakimi low-fatigue guardrails
  for (const omittedKey of VSCODE_OMITTED_DERIVED_KEYS) {
    assert.strictEqual(
      vsColors[omittedKey],
      undefined,
      `VS Code ${flavor}: "${omittedKey}" must remain omitted to respect native fallback DAG (or remove phantom keys)!`,
    );
  }
  assert.strictEqual(
    vsColors['list.focusOutline'],
    tokens.borderColor.transparent,
    `VS Code ${flavor}: "list.focusOutline" must be transparent to avoid blue focus-box clutter!`,
  );
  assert.strictEqual(
    vsColors['list.activeSelectionBackground'],
    tokens.control.bgActive,
    `VS Code ${flavor}: list.activeSelectionBackground (root for QuickInput/Menu/Suggest) must use calm control.bgActive!`,
  );
  assert.strictEqual(
    vsColors['list.highlightForeground'],
    tokens.fgColor.accent,
    `VS Code ${flavor}: list.highlightForeground (root for QuickInput/Suggest highlights) must preserve fgColor.accent!`,
  );
  assert.strictEqual(
    vsColors['keybindingLabel.background'],
    tokens.control.bgActive,
    `VS Code ${flavor}: keybindingLabel.background must isolate warm surfaces from default cool-gray fallback!`,
  );
  assert.strictEqual(
    vsColors['gitDecoration.renamedResourceForeground'],
    tokens.fgColor.success,
    `VS Code ${flavor}: gitDecoration.renamedResourceForeground must take over default green for deuteranopia safety!`,
  );

  const rootCount = Object.values(VSCODE_WORKBENCH_SCHEMA).filter(
    (s) => s.role === 'root',
  ).length;
  const overrideCount = schemaKeys.length - rootCount;

  console.log(
    `   ✓ Verified Root-Only Schema (${schemaKeys.length} keys = ${rootCount} roots + ${overrideCount} overrides), ${apcaPairsChecked} APCA pairs, ${VSCODE_OMITTED_DERIVED_KEYS.length} omitted cascade/phantom guards & inputBg geometry.`,
  );

  // ---------------------------------------------------------------------------
  // 11. Upstream VS Code Lockfile Contract & Fallback-DAG Simulation Audit
  // ---------------------------------------------------------------------------
  console.log(
    `11. Upstream VS Code Registry Lockfile Contract (${vscodeRegistryLock.upstream.commitSha.slice(0, 7)}):`,
  );
  const reg = vscodeRegistryLock.colors;

  // 11a. Existence, Non-Deprecation & Root-ness Purity
  for (const [colorKey, slot] of Object.entries(VSCODE_WORKBENCH_SCHEMA)) {
    const entry = reg[colorKey];
    assert(
      entry,
      `Phantom key "${colorKey}" is not registered in microsoft/vscode lockfile!`,
    );
    assert(
      !entry.deprecated,
      `Schema key "${colorKey}" is deprecated in microsoft/vscode!`,
    );
    if (slot.role === 'root') {
      const isEffectiveRoot =
        entry.kind === 'root' ||
        entry.kind === 'hybrid' ||
        (entry.kind === 'derived' &&
          Array.isArray(entry.parents) &&
          entry.parents.length > 0 &&
          entry.parents.every((p) => reg[p]?.deprecated));
      assert(
        isEffectiveRoot,
        `Schema key "${colorKey}" is marked role='root' but upstream kind is "${entry.kind}" (parents: ${JSON.stringify(entry.parents ?? [])})!`,
      );
    }
  }

  // 11b. Zero Red/Green Hardcoded Root Blind Spots
  for (const [regKey, entry] of Object.entries(reg)) {
    if (entry.deprecated || !entry.hasRedGreenDefault) continue;
    if (entry.kind !== 'root' && entry.kind !== 'hybrid') continue;
    const covered =
      Boolean(VSCODE_WORKBENCH_SCHEMA[regKey]) ||
      Boolean(VSCODE_RED_GREEN_AUDIT_ALLOWLIST[regKey]);
    assert(
      covered,
      `Deuteranopia blind spot in upstream lockfile: "${regKey}" (${entry.source}) has hardcoded red/green defaults ${JSON.stringify(entry.defaultHexes)} and is neither covered by workbenchSchema nor allowlisted!`,
    );
  }

  // 11c. Fallback-DAG Cascade Simulation for Omitted Derived Children
  const simulateCascade = (key, visited = new Set()) => {
    if (vsColors[key] !== undefined)
      return { color: vsColors[key], source: key };
    if (visited.has(key)) return null;
    visited.add(key);
    const entry = reg[key];
    if (!entry) return null;
    if (entry.kind === 'null') return { color: null, source: `${key}(null)` };
    if (Array.isArray(entry.parents)) {
      for (const parent of entry.parents) {
        const resolved = simulateCascade(parent, visited);
        if (resolved) return resolved;
      }
    }
    return null;
  };

  let simulatedCascades = 0;
  for (const omittedKey of VSCODE_OMITTED_DERIVED_KEYS) {
    if (omittedKey.startsWith('auxiliaryBar.')) {
      assert.strictEqual(
        reg[omittedKey],
        undefined,
        `Expected phantom key "${omittedKey}" to remain absent from upstream lockfile.`,
      );
      continue;
    }
    const resolved = simulateCascade(omittedKey);
    assert(
      resolved !== null,
      `VS Code ${flavor}: omitted key "${omittedKey}" failed to cascade to any Hakimi token or null default!`,
    );
    simulatedCascades++;
  }

  // 11d. Simulated APCA Contrast on Key Cascaded (fg, bg) Pairs
  const cascadedApcaPairs = [
    ['quickInput.foreground', 'quickInput.background', 60],
    ['quickInputList.focusForeground', 'quickInput.background', 60],
    ['quickInputList.focusHighlightForeground', 'quickInput.background', 45],
    ['menu.foreground', 'menu.background', 60],
    ['menu.selectionForeground', 'menu.background', 60],
    ['notifications.foreground', 'notifications.background', 60],
    ['notificationsErrorIcon.foreground', 'notifications.background', 45],
    ['notificationsWarningIcon.foreground', 'notifications.background', 45],
    ['notificationsInfoIcon.foreground', 'notifications.background', 45],
    [
      'extensionButton.prominentForeground',
      'extensionButton.prominentBackground',
      55,
    ],
  ];
  for (const [fgKey, bgKey, minLc] of cascadedApcaPairs) {
    const fgRes = simulateCascade(fgKey);
    const bgRes = simulateCascade(bgKey);
    assert(
      fgRes?.color && bgRes?.color,
      `VS Code ${flavor}: failed to resolve cascaded APCA pair (${fgKey}, ${bgKey})`,
    );
    const lc = Math.abs(apcaLc(flatten(fgRes.color, bgRes.color), bgRes.color));
    assert(
      lc >= minLc,
      `VS Code ${flavor} cascaded APCA failure: "${fgKey}" (${fgRes.color} via ${fgRes.source}) on "${bgKey}" (${bgRes.color} via ${bgRes.source}) has Lc ${lc.toFixed(1)} < ${minLc}!`,
    );
  }

  console.log(
    `   ✓ Verified 0 phantom/deprecated keys, root-ness purity, 0 red/green blind spots across ${Object.keys(reg).length} upstream keys, ${simulatedCascades} DAG cascades & ${cascadedApcaPairs.length} cascaded APCA pairs.`,
  );
}

console.log('\n========================================');
console.log(
  'All VS Code, Zed, Obsidian & Dist verifications passed successfully!',
);
console.log('========================================');
