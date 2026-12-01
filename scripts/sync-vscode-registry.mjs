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
  'src/vs/workbench/contrib/terminal/common/terminalColorRegistry.ts',
  'src/vs/workbench/contrib/chat/common/widget/chatColors.ts',
  'src/vs/workbench/contrib/inlineChat/common/inlineChat.ts',
  'src/vs/workbench/contrib/debug/browser/debugColors.ts',
  'src/vs/workbench/contrib/debug/browser/statusbarColorProvider.ts',
  'src/vs/workbench/contrib/scm/common/scm.ts',
  'src/vs/workbench/contrib/scm/common/quickDiff.ts',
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

function extractDefaultHexes(rawDefault) {
  const hexes = {};
  for (const mode of ['dark', 'light']) {
    const m = rawDefault.match(
      new RegExp(`["']?${mode}["']?\\s*:\\s*['"](#[0-9a-fA-F]{3,8})['"]`),
    );
    if (m) hexes[mode] = m[1];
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

  for (const filePath of UPSTREAM_SOURCE_FILES) {
    process.stdout.write(`  Fetching ${filePath}... `);
    const content = fetchFileAtRef(filePath, commitSha);
    const extracted = extractColorCalls(content, filePath);
    console.log(`${extracted.length} colors`);
    for (const item of extracted) {
      rawEntries.push(item);
      if (item.varName) varToKey.set(item.varName, item.id);
    }
  }

  // Second pass: classify every entry using the complete cross-file varToKey map
  const colors = {};
  const sortedEntries = [...rawEntries].sort((a, b) =>
    a.id.localeCompare(b.id),
  );
  for (const item of sortedEntries) {
    const { kind, parents } = classifyEntry(item.rawDefault, varToKey);
    const defaultHexes = extractDefaultHexes(item.rawDefault);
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
