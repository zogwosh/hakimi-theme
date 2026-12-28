import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hexToRgb, rgbToOklch } from '../src/colors.mjs';

const ROOT_DIR = fileURLToPath(new URL('../', import.meta.url));
const LOCK_PATH = path.join(ROOT_DIR, 'src/vscode/vscode-registry.lock.json');
const REPO = 'microsoft/vscode';

// Authoritative upstream color registry source files in microsoft/vscode
const UPSTREAM_SOURCE_FILES = [
  'src/vs/platform/theme/common/colors/baseColors.ts',
  'src/vs/platform/theme/common/colors/chartsColors.ts',
  'src/vs/platform/theme/common/colors/confettiColors.ts',
  'src/vs/platform/theme/common/colors/editorColors.ts',
  'src/vs/platform/theme/common/colors/inputColors.ts',
  'src/vs/platform/theme/common/colors/listColors.ts',
  'src/vs/platform/theme/common/colors/menuColors.ts',
  'src/vs/platform/theme/common/colors/minimapColors.ts',
  'src/vs/platform/theme/common/colors/miscColors.ts',
  'src/vs/platform/theme/common/colors/quickpickColors.ts',
  'src/vs/platform/theme/common/colors/searchColors.ts',
  'src/vs/workbench/common/theme.ts',
  'src/vs/editor/common/core/editorColorRegistry.ts',
  'src/vs/editor/contrib/suggest/browser/suggestWidget.ts',
  'src/vs/editor/contrib/peekView/browser/peekView.ts',
  'src/vs/editor/contrib/stickyScroll/browser/stickyScrollWidget.ts',
  'src/vs/editor/contrib/wordHighlighter/browser/highlightDecorations.ts',
  'src/vs/editor/contrib/symbolIcons/browser/symbolIcons.ts',
  'src/vs/editor/browser/widget/multiDiffEditor/colors.ts',
  'src/vs/workbench/contrib/terminal/common/terminalColorRegistry.ts',
  'src/vs/workbench/contrib/chat/common/widget/chatColors.ts',
  'src/vs/workbench/contrib/inlineChat/common/inlineChat.ts',
  'src/vs/workbench/contrib/debug/browser/debugColors.ts',
  'src/vs/workbench/contrib/debug/browser/statusbarColorProvider.ts',
  'src/vs/workbench/contrib/scm/common/scm.ts',
  'src/vs/workbench/contrib/scm/common/quickDiff.ts',
  'src/vs/workbench/contrib/scm/browser/scmHistory.ts',
  'src/vs/workbench/contrib/testing/browser/theme.ts',
  'src/vs/workbench/contrib/mergeEditor/browser/view/colors.ts',
  'src/vs/workbench/contrib/markers/browser/markersView.ts',
  'src/vs/workbench/contrib/preferences/common/settingsEditorColorRegistry.ts',
  'src/vs/workbench/contrib/notebook/browser/notebookEditorWidget.ts',
  'src/vs/workbench/contrib/welcomeGettingStarted/browser/gettingStartedColors.ts',
  'src/vs/workbench/contrib/comments/browser/commentColors.ts',
  'src/vs/workbench/contrib/extensions/browser/extensionsWidgets.ts',
  'src/vs/workbench/contrib/extensions/browser/extensionsActions.ts',
  'src/vs/workbench/contrib/remote/browser/remoteExplorer.ts',
  'src/vs/workbench/contrib/remote/browser/tunnelView.ts',
  'extensions/git/package.json',
];

const IGNORED_IDENTIFIERS = new Set([
  'dark',
  'light',
  'hcDark',
  'hcLight',
  'highContrast',
  'highContrastLight',
  'null',
  'undefined',
  'Color',
  'white',
  'black',
  'blue',
  'cyan',
  'lightgrey',
  'transparent',
  'fromHex',
  'new',
  'RGBA',
  'darken',
  'lighten',
  'opaque',
  'oneOf',
  'lessProminent',
  'ifDefinedThenElse',
]);

function ghApi(endpoint) {
  return execFileSync('gh', ['api', endpoint], {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
}

function fetchFileAtRef(filePath, ref) {
  const payload = JSON.parse(
    ghApi(`repos/${REPO}/contents/${filePath}?ref=${encodeURIComponent(ref)}`),
  );
  return Buffer.from(payload.content, 'base64').toString('utf8');
}

function parseBalancedArg(content, startIdx) {
  let depth = 0;
  let inStr = null;
  let i = startIdx;
  for (; i < content.length; i++) {
    const ch = content[i];
    if (inStr) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '(' || ch === '{' || ch === '[') depth++;
    else if (ch === ')' || ch === '}' || ch === ']') {
      if (depth === 0) break;
      depth--;
    } else if (ch === ',' && depth === 0) {
      break;
    }
  }
  return { text: content.slice(startIdx, i).trim(), endIdx: i };
}

function extractColorCalls(content, source) {
  const results = [];

  // 1. Parse package.json contributes.colors
  if (source.endsWith('package.json')) {
    const pkg = JSON.parse(content);
    for (const c of pkg.contributes?.colors ?? []) {
      results.push({
        id: c.id,
        varName: null,
        rawDefault: JSON.stringify(c.defaults),
        deprecated: Boolean(c.deprecationMessage),
        source,
      });
    }
    return results;
  }

  // 2. Parse terminalColorRegistry.ts ansiColorMap dynamic loop
  if (source.endsWith('terminalColorRegistry.ts')) {
    const mapStart = content.indexOf('export const ansiColorMap');
    if (mapStart !== -1) {
      const braceStart = content.indexOf('= {', mapStart);
      const { text: mapBlock } = parseBalancedArg(content, braceStart + 2);
      const entryRe =
        /'(terminal\.ansi[A-Za-z]+)'\s*:\s*\{[\s\S]*?defaults\s*:\s*(\{[\s\S]*?\})\s*\}/g;
      for (const em of mapBlock.matchAll(entryRe)) {
        results.push({
          id: em[1],
          varName: null,
          rawDefault: em[2].replace(/\s+/g, ' '),
          deprecated: false,
          source,
        });
      }
    }
  }

  // 3. Parse standard registerColor('id', defaults, description, needsTransparency?, deprecationMessage?)
  const re =
    /(?:(?:export\s+)?(?:const|let)\s+(\w+)\s*=\s*)?registerColor\(\s*['"]([^'"]+)['"]\s*,/g;
  for (const m of content.matchAll(re)) {
    const varName = m[1] || null;
    const id = m[2];
    const arg2 = parseBalancedArg(content, m.index + m[0].length);
    // Scan remaining arguments of this registerColor call to detect deprecationMessage (5th arg)
    let argIndex = 2;
    let cursor = arg2.endIdx;
    let deprecated = false;
    while (cursor < content.length && content[cursor] === ',') {
      argIndex++;
      const nextArg = parseBalancedArg(content, cursor + 1);
      if (
        argIndex === 5 &&
        nextArg.text &&
        nextArg.text !== 'undefined' &&
        nextArg.text !== 'null'
      ) {
        deprecated = true;
      }
      cursor = nextArg.endIdx;
    }
    results.push({
      id,
      varName,
      rawDefault: arg2.text.replace(/\s+/g, ' '),
      deprecated,
      source,
    });
  }

  return results;
}

function isRedGreenChromatic(hex) {
  try {
    const { r, g, b, a } = hexToRgb(hex);
    if (a < 0.15) return false;
    const { c, h } = rgbToOklch(r, g, b);
    if (c < 0.08) return false;
    const isRed = h <= 42 || h >= 345;
    const isGreen = h >= 115 && h <= 168;
    return isRed || isGreen;
  } catch {
    return false;
  }
}

const NAMED_VSCODE_COLORS = {
  'Color.white': '#ffffff',
  'Color.black': '#000000',
  'Color.blue': '#0000ff',
  'Color.cyan': '#00ffff',
  'Color.lightgrey': '#d3d3d3',
  'Color.transparent': '#00000000',
};

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function toHexByte(n) {
  return clampByte(n).toString(16).padStart(2, '0');
}

function applyHexAlpha(hex, factor) {
  const clean = hex.replace(/^#/, '');
  const expanded =
    clean.length === 3 || clean.length === 4
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  if (expanded.length !== 6 && expanded.length !== 8) return null;
  const rgb = expanded.slice(0, 6);
  const prevA =
    expanded.length === 8 ? parseInt(expanded.slice(6, 8), 16) / 255 : 1;
  const nextA = Math.max(0, Math.min(1, prevA * factor));
  if (nextA >= 0.999) return `#${rgb}`;
  return `#${rgb}${toHexByte(nextA * 255)}`;
}

function parseNumberExpr(expr, numbers) {
  const trimmed = expr.trim();
  if (/^-?[\d.]+$/.test(trimmed)) return Number(trimmed);
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(trimmed) && numbers.has(trimmed)) {
    return numbers.get(trimmed);
  }
  return null;
}

function splitCallArgs(text) {
  const args = [];
  let depth = 0;
  let inStr = null;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '(' || ch === '{' || ch === '[') depth++;
    else if (ch === ')' || ch === '}' || ch === ']') depth--;
    else if (ch === ',' && depth === 0) {
      args.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  args.push(text.slice(start).trim());
  return args;
}

function mixHex(colorA, colorB, ratio) {
  const a = hexToRgb(colorA);
  const b = hexToRgb(colorB);
  const mix = (x, y) => x * (1 - ratio) + y * ratio;
  const alpha = mix(a.a, b.a);
  const rgb = `#${toHexByte(mix(a.r, b.r))}${toHexByte(mix(a.g, b.g))}${toHexByte(mix(a.b, b.b))}`;
  return alpha >= 0.999 ? rgb : `${rgb}${toHexByte(alpha * 255)}`;
}

function evalColorExpr(rawExpr, mode, ctx, depth = 0) {
  if (!rawExpr || depth > 8) return null;
  let expr = rawExpr.trim();
  if (!expr || expr === 'null' || expr === 'undefined') return null;

  // Function wrappers: transparent(color, factor), withOpacity(color, factor), themeColor(color)
  const call = expr.match(
    /^(transparent|withOpacity|themeColor)\(([\s\S]*)\)$/,
  );
  if (call) {
    const args = splitCallArgs(call[2]);
    if (call[1] === 'themeColor') {
      return evalColorExpr(args[0], mode, ctx, depth + 1);
    }
    const inner = evalColorExpr(args[0], mode, ctx, depth + 1);
    const factor = parseNumberExpr(args[1] ?? '', ctx.numbers);
    if (!inner || factor === null) return null;
    return applyHexAlpha(inner, factor);
  }

  // ifDefinedThenElse(condColor, thenColor, elseColor): the condition color is defined
  // by the default registry, so resolve the primary branch first.
  const conditional = expr.match(/^ifDefinedThenElse\(([\s\S]*)\)$/);
  if (conditional) {
    const args = splitCallArgs(conditional[1]);
    if (args.length !== 3) return null;
    const condHex = evalColorExpr(args[0], mode, ctx, depth + 1);
    return evalColorExpr(condHex ? args[1] : args[2], mode, ctx, depth + 1);
  }

  // ColorTransformType.Mix object transform
  const mix = expr.match(
    /^\{\s*op:\s*ColorTransformType\.Mix\s*,\s*color:\s*([\s\S]+?)\s*,\s*with:\s*([\s\S]+?)\s*,\s*ratio:\s*([\d.]+)\s*\}$/,
  );
  if (mix) {
    const colorA = evalColorExpr(mix[1], mode, ctx, depth + 1);
    const colorB = evalColorExpr(mix[2], mode, ctx, depth + 1);
    if (!colorA || !colorB) return null;
    return mixHex(colorA, colorB, Number(mix[3]));
  }

  // Strip trailing .transparent(factor) modifiers (factor may be a local numeric const)
  const alphaFactors = [];
  while (true) {
    const m = expr.match(/^(.*)\.transparent\(\s*([^()]+?)\s*\)$/);
    if (!m) break;
    const factor = parseNumberExpr(m[2], ctx.numbers);
    if (factor === null) return null;
    alphaFactors.unshift(factor);
    expr = m[1].trim();
  }

  let baseHex = null;

  // Direct hex literal '#rgb', '#rgba', '#rrggbb', '#rrggbbaa'
  const hexLit = expr.match(
    /^['"](#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8}))['"]$/,
  );
  if (hexLit) {
    baseHex = hexLit[1];
  }

  // Color.fromHex('#...')
  if (!baseHex) {
    const fromHex = expr.match(
      /^Color\.fromHex\(\s*['"](#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8}))['"]\s*\)$/,
    );
    if (fromHex) baseHex = fromHex[1];
  }

  // new Color(new RGBA(r, g, b[, a]))
  if (!baseHex) {
    const rgba = expr.match(
      /^new\s+Color\(\s*new\s+RGBA\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)\s*\)$/,
    );
    if (rgba) {
      const r = toHexByte(Number(rgba[1]));
      const g = toHexByte(Number(rgba[2]));
      const b = toHexByte(Number(rgba[3]));
      const a = rgba[4] !== undefined ? Number(rgba[4]) : 1;
      baseHex =
        a >= 0.999 ? `#${r}${g}${b}` : `#${r}${g}${b}${toHexByte(a * 255)}`;
    }
  }

  // Named Color.* constants
  if (!baseHex && NAMED_VSCODE_COLORS[expr]) {
    baseHex = NAMED_VSCODE_COLORS[expr];
  }

  // File-local helper constants (raw expressions resolved recursively)
  if (
    !baseHex &&
    /^[A-Za-z_][A-Za-z0-9_]*$/.test(expr) &&
    ctx.colors.has(expr)
  ) {
    baseHex = evalColorExpr(ctx.colors.get(expr), mode, ctx, depth + 1);
  }

  // Registered color variables (resolved through their own default definition)
  if (!baseHex && /^[A-Za-z_][A-Za-z0-9_]*$/.test(expr) && ctx.resolveVar) {
    baseHex = ctx.resolveVar(expr, mode);
  }

  if (!baseHex) return null;

  for (const factor of alphaFactors) {
    baseHex = applyHexAlpha(baseHex, factor);
    if (!baseHex) return null;
  }
  return baseHex;
}

function extractLocalConsts(content) {
  const colors = new Map();
  const numbers = new Map();
  const re = /(?:export\s+)?const\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*/g;
  for (const m of content.matchAll(re)) {
    const name = m[1];
    let i = m.index + m[0].length;
    const start = i;
    let depth = 0;
    let inStr = null;
    for (; i < content.length; i++) {
      const ch = content[i];
      if (inStr) {
        if (ch === '\\') {
          i++;
          continue;
        }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') {
        inStr = ch;
        continue;
      }
      if (ch === '(' || ch === '{' || ch === '[') depth++;
      else if (ch === ')' || ch === '}' || ch === ']') depth--;
      else if (ch === ';' && depth === 0) break;
    }
    const rhs = content.slice(start, i).trim();
    if (!rhs || rhs.startsWith('registerColor(')) continue;
    if (/^-?[\d.]+$/.test(rhs)) {
      numbers.set(name, Number(rhs));
    } else {
      colors.set(name, rhs);
    }
  }
  return { colors, numbers };
}

function extractDefaultHexes(rawDefault, ctx) {
  if (!rawDefault || rawDefault === 'null') return undefined;

  // Single-value default (e.g. registerColor('statusBarItem.offlineBackground', '#6c1717', ...))
  const singleHex = evalColorExpr(rawDefault, 'dark', ctx);
  if (singleHex) {
    const lightHex = evalColorExpr(rawDefault, 'light', ctx) ?? singleHex;
    return { dark: singleHex, light: lightHex };
  }

  const hexes = {};
  for (const mode of ['dark', 'light']) {
    const keyMatch = rawDefault.match(
      new RegExp(`(?:^|[{,\\s])["']?${mode}["']?\\s*:`),
    );
    if (!keyMatch) continue;
    const valText = parseBalancedArg(
      rawDefault,
      keyMatch.index + keyMatch[0].length,
    ).text;
    const evaluated = evalColorExpr(valText, mode, ctx);
    if (evaluated) hexes[mode] = evaluated;
  }
  return Object.keys(hexes).length > 0 ? hexes : undefined;
}

function classifyEntry(rawDefault, varToKey) {
  if (!rawDefault || rawDefault === 'null') {
    return { kind: 'null', parents: [] };
  }

  // Direct string color ID reference, e.g. 'sideBar.background'
  const directStrRef = rawDefault.match(/^['"]([a-zA-Z0-9_.]+)['"]$/);
  if (directStrRef && !directStrRef[1].startsWith('#')) {
    return { kind: 'derived', parents: [directStrRef[1]] };
  }

  // JSON package.json defaults
  if (rawDefault.startsWith('{') && rawDefault.includes('"light"')) {
    try {
      const obj = JSON.parse(rawDefault);
      const parents = [];
      let hasHex = false;
      for (const val of [obj.dark, obj.light]) {
        if (typeof val === 'string') {
          if (val.startsWith('#')) hasHex = true;
          else if (val.includes('.')) parents.push(val);
        }
      }
      const uniqueParents = [...new Set(parents)];
      if (uniqueParents.length > 0 && !hasHex) {
        return { kind: 'derived', parents: uniqueParents };
      }
      if (uniqueParents.length > 0 && hasHex) {
        return { kind: 'hybrid', parents: uniqueParents };
      }
      return { kind: 'root', parents: [] };
    } catch {
      // fall through to TS heuristic
    }
  }

  // Focus on dark & light branches (ignore hcDark/hcLight contrastBorder noise)
  let darkLightScope = rawDefault;
  if (rawDefault.startsWith('{') && /\b(dark|light)\s*:/.test(rawDefault)) {
    const parts = [];
    for (const key of ['dark', 'light']) {
      const keyMatch = rawDefault.match(new RegExp(`\\b${key}\\s*:`));
      if (keyMatch) {
        const val = parseBalancedArg(
          rawDefault,
          keyMatch.index + keyMatch[0].length,
        ).text;
        parts.push(val);
      }
    }
    if (parts.length > 0) darkLightScope = parts.join(' , ');
  }

  // Check if both dark and light are explicitly null
  if (
    darkLightScope
      .split(',')
      .map((s) => s.trim())
      .every((s) => s === 'null')
  ) {
    return { kind: 'null', parents: [] };
  }

  const hasHexOrColor =
    /#[0-9a-fA-F]{3,8}|Color\.(white|black|blue|cyan|lightgrey|transparent|fromHex)|new RGBA|new Color/.test(
      darkLightScope,
    );

  // Also collect string-literal color IDs referenced inside dark/light
  const strRefs = [
    ...darkLightScope.matchAll(/['"]([a-z][a-zA-Z0-9]*\.[a-zA-Z0-9_.]+)['"]/g),
  ].map((x) => x[1]);

  const noStrings = darkLightScope.replace(/['"][^'"]*['"]/g, '');
  const idents = [...noStrings.matchAll(/\b[A-Za-z_][A-Za-z0-9_]*\b/g)]
    .map((x) => x[0])
    .filter((id) => !IGNORED_IDENTIFIERS.has(id));

  const resolvedParents = [
    ...new Set([
      ...strRefs,
      ...idents.map((id) => varToKey.get(id)).filter(Boolean),
    ]),
  ];

  // Unresolved local helper constants (e.g. defaultInsertColor = #9bb95533) count as hardcoded roots
  const hasUnresolvedLocalConst = idents.some((id) => !varToKey.has(id));

  if (resolvedParents.length === 0) {
    return {
      kind: hasHexOrColor || hasUnresolvedLocalConst ? 'root' : 'null',
      parents: [],
    };
  }
  if (!hasHexOrColor && !hasUnresolvedLocalConst) {
    return { kind: 'derived', parents: resolvedParents };
  }
  return { kind: 'hybrid', parents: resolvedParents };
}

function main() {
  const refArgIdx = process.argv.indexOf('--ref');
  const requestedRef = refArgIdx !== -1 ? process.argv[refArgIdx + 1] : 'main';

  console.log(`Resolving ${REPO}@${requestedRef} commit SHA via gh api...`);
  const commitInfo = JSON.parse(
    ghApi(`repos/${REPO}/commits/${encodeURIComponent(requestedRef)}`),
  );
  const commitSha = commitInfo.sha;
  const commitDate = commitInfo.commit?.committer?.date ?? null;
  console.log(`Pinned upstream commit: ${commitSha} (${commitDate})`);

  const rawEntries = [];
  const varToKey = new Map();
  const localConstsBySource = new Map();
  const varEntryByName = new Map();

  for (const filePath of UPSTREAM_SOURCE_FILES) {
    process.stdout.write(`  Fetching ${filePath}... `);
    const content = fetchFileAtRef(filePath, commitSha);
    localConstsBySource.set(filePath, extractLocalConsts(content));
    const extracted = extractColorCalls(content, filePath);
    console.log(`${extracted.length} colors`);
    for (const item of extracted) {
      rawEntries.push(item);
      if (item.varName) {
        varToKey.set(item.varName, item.id);
        varEntryByName.set(item.varName, item);
      }
    }
  }

  const defaultCache = new Map();
  const resolvingDefaults = new Set();

  function createEvalContext(source) {
    const local = localConstsBySource.get(source) ?? {
      colors: new Map(),
      numbers: new Map(),
    };
    return {
      colors: local.colors,
      numbers: local.numbers,
      resolveVar(name, mode) {
        const target = varEntryByName.get(name);
        if (!target) return null;
        return resolveEntryDefaultHexes(target)?.[mode] ?? null;
      },
    };
  }

  function resolveEntryDefaultHexes(item) {
    if (defaultCache.has(item.id)) return defaultCache.get(item.id);
    if (resolvingDefaults.has(item.id)) return undefined;
    resolvingDefaults.add(item.id);
    const result = extractDefaultHexes(
      item.rawDefault,
      createEvalContext(item.source),
    );
    resolvingDefaults.delete(item.id);
    defaultCache.set(item.id, result);
    return result;
  }

  // Second pass: classify every entry using the complete cross-file varToKey map
  const colors = {};
  const sortedEntries = [...rawEntries].sort((a, b) =>
    a.id.localeCompare(b.id),
  );
  for (const item of sortedEntries) {
    const { kind, parents } = classifyEntry(item.rawDefault, varToKey);
    const defaultHexes = resolveEntryDefaultHexes(item);
    if (kind !== 'null' && kind !== 'derived' && !defaultHexes) {
      throw new Error(
        `Unable to resolve default color for "${item.id}" (kind=${kind}) from ${item.source}: ${item.rawDefault}`,
      );
    }
    const hasRedGreenDefault = defaultHexes
      ? Object.values(defaultHexes).some(isRedGreenChromatic)
      : false;

    const record = {
      kind,
      source: item.source,
    };
    if (parents.length > 0) record.parents = parents;
    if (item.deprecated) record.deprecated = true;
    if (defaultHexes) record.defaultHexes = defaultHexes;
    if (hasRedGreenDefault) record.hasRedGreenDefault = true;

    colors[item.id] = record;
  }

  const lock = {
    $comment:
      'Auto-generated from microsoft/vscode registerColor() source via `npm run sync:vscode-registry`. Do not edit manually.',
    upstream: {
      repo: REPO,
      commitSha,
      commitDate,
      filesScanned: UPSTREAM_SOURCE_FILES.length,
      totalColors: Object.keys(colors).length,
    },
    colors,
  };

  fs.writeFileSync(LOCK_PATH, `${JSON.stringify(lock, null, 2)}\n`, 'utf8');
  console.log(
    `\n✓ Wrote ${Object.keys(colors).length} VS Code color definitions to ${path.relative(ROOT_DIR, LOCK_PATH)}`,
  );
}

main();
