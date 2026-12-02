import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hexToRgb, rgbToOklch } from '../src/colors.mjs';

const ROOT_DIR = fileURLToPath(new URL('../', import.meta.url));
const LOCK_PATH = path.join(ROOT_DIR, 'src/zed/zed-registry.lock.json');
const REPO = 'zed-industries/zed';

// Authoritative upstream theme source files in zed-industries/zed
const UPSTREAM_SOURCE_FILES = [
  'crates/settings_content/src/theme.rs',
  'crates/theme/src/default_colors.rs',
  'crates/theme/src/styles/status.rs',
  'crates/theme/src/styles/colors.rs',
  'crates/theme/src/fallback_themes.rs',
  'crates/theme_settings/src/schema.rs',
];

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

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function toHexByte(n) {
  return clampByte(n).toString(16).padStart(2, '0');
}

function hslaToHex(h, s, l, a = 1) {
  const hue = ((h % 1) + 1) % 1;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue * 6) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  const seg = hue * 6;
  if (seg < 1) [r1, g1, b1] = [c, x, 0];
  else if (seg < 2) [r1, g1, b1] = [x, c, 0];
  else if (seg < 3) [r1, g1, b1] = [0, c, x];
  else if (seg < 4) [r1, g1, b1] = [0, x, c];
  else if (seg < 5) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  const base = `#${toHexByte((r1 + m) * 255)}${toHexByte((g1 + m) * 255)}${toHexByte((b1 + m) * 255)}`;
  if (a >= 0.999) return base;
  return `${base}${toHexByte(a * 255)}`;
}

function applyHexAlpha(hex, factor, mode = 'replace') {
  const clean = hex.replace(/^#/, '');
  const rgb = clean.slice(0, 6);
  const prevA = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) / 255 : 1;
  const nextA = mode === 'multiply' ? prevA * factor : factor;
  if (nextA >= 0.999) return `#${rgb}`;
  return `#${rgb}${toHexByte(nextA * 255)}`;
}

function isRedGreenChromatic(hex) {
  if (!hex || hex === 'null') return false;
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

/**
 * Parses `ThemeColorsContent` and `StatusColorsContent` from
 * `crates/settings_content/src/theme.rs` to get exact JSON keys & deprecation flags.
 */
function parseContentStruct(src, structName, category) {
  const m = src.match(
    new RegExp(`pub struct ${structName} \\{([\\s\\S]*?)\\n\\}`),
  );
  if (!m) {
    throw new Error(
      `Could not locate \`pub struct ${structName}\` in settings_content/src/theme.rs`,
    );
  }
  const fields = [];
  let rename = null;
  let deprecated = false;
  for (const line of m[1].split('\n')) {
    const renameMatch = line.match(/serde\(rename\s*=\s*"([^"]+)"\)/);
    if (renameMatch) rename = renameMatch[1];
    if (line.includes('#[deprecated')) deprecated = true;
    const fieldMatch = line.match(/^\s*pub\s+(\w+)\s*:/);
    if (fieldMatch) {
      const rustField = fieldMatch[1];
      const jsonKey = rename ?? rustField;
      if (rustField.startsWith('deprecated_')) deprecated = true;
      fields.push({
        rustField,
        jsonKey,
        category,
        deprecated,
      });
      rename = null;
      deprecated = false;
    }
  }
  return fields;
}

/**
 * Parses all static Radix color scales (`StaticColorScaleSet`) and HSLA constants
 * from `crates/theme/src/default_colors.rs`.
 */
function parseDefaultScalesAndConsts(src) {
  const scales = new Map();
  const fnRe =
    /pub(?:\(crate\))?\s+fn\s+(\w+)\(\)\s*->\s*ColorScaleSet\s*\{[\s\S]*?StaticColorScaleSet\s*\{([\s\S]*?)\}\s*\.try_into\(\)/g;

  for (const m of src.matchAll(fnRe)) {
    const name = m[1];
    const body = m[2];
    const entry = {};
    for (const variant of ['light', 'light_alpha', 'dark', 'dark_alpha']) {
      const vm = body.match(new RegExp(`${variant}:\\s*\\[([\\s\\S]*?)\\]`));
      if (vm) {
        entry[variant] = [...vm[1].matchAll(/"(#[0-9a-fA-F]{6,8})"/g)].map(
          (x) => x[1].toLowerCase(),
        );
      }
    }
    scales.set(name, entry);
  }

  // `neutral()` delegates to `sand()`
  if (scales.has('sand')) {
    scales.set('neutral', scales.get('sand'));
  }

  const hslaConsts = new Map();
  const constRe =
    /const\s+(\w+):\s*Hsla\s*=\s*Hsla\s*\{\s*h:\s*([\d.]+)\s*\/\s*([\d.]+)\s*,\s*s:\s*([\d.]+)\s*,\s*l:\s*([\d.]+)\s*,\s*a:\s*([\d.]+)\s*,?\s*\};/g;
  for (const m of src.matchAll(constRe)) {
    const hex = hslaToHex(
      Number(m[2]) / Number(m[3]),
      Number(m[4]),
      Number(m[5]),
      Number(m[6]),
    );
    hslaConsts.set(m[1], hex);
  }

  return { scales, hslaConsts };
}

/**
 * Evaluates a Rust default color expression (e.g. `neutral().dark().step_6()`,
 * `ADDED_COLOR.opacity(0.12)`, `green().light().step_10().alpha(0.5)`,
 * `system.transparent`, `gpui::transparent_black()`, `None`) into a hex string.
 */
function evalDefaultColorExpr(expr, scales, hslaConsts) {
  const trimmed = expr.trim().replace(/\s+/g, '');
  if (trimmed === 'None') return null;
  if (
    trimmed === 'system.transparent' ||
    trimmed === 'gpui::transparent_black()'
  ) {
    return '#00000000';
  }

  let baseHex = null;
  let rest = '';

  const scaleMatch = trimmed.match(
    /^(\w+)\(\)\.(light|light_alpha|dark|dark_alpha)\(\)\.step_(\d+)\(\)(.*)$/,
  );
  if (scaleMatch) {
    const [, scaleName, variant, stepStr, tail] = scaleMatch;
    const scale = scales.get(scaleName);
    const stepIdx = Number(stepStr) - 1;
    baseHex = scale?.[variant]?.[stepIdx] ?? null;
    rest = tail;
  } else {
    const constMatch = trimmed.match(/^([A-Z0-9_]+)(.*)$/);
    if (constMatch && hslaConsts.has(constMatch[1])) {
      baseHex = hslaConsts.get(constMatch[1]);
      rest = constMatch[2];
    }
  }

  if (!baseHex) return undefined;

  for (const mod of rest.matchAll(/\.(alpha|opacity)\(([\d.]+)\)/g)) {
    const fn = mod[1];
    const val = Number(mod[2]);
    baseHex = applyHexAlpha(
      baseHex,
      val,
      fn === 'opacity' ? 'multiply' : 'replace',
    );
  }
  return baseHex;
}

/**
 * Parses `pub fn light() -> Self { ... }` and `pub fn dark() -> Self { ... }`
 * inside `impl ThemeColors` or `impl StatusColors`.
 */
function parseImplDefaults(src, structName, scales, hslaConsts) {
  const implMatch = src.match(
    new RegExp(`impl ${structName} \\{([\\s\\S]*?)\\n\\}`),
  );
  if (!implMatch) {
    throw new Error(`Could not locate \`impl ${structName}\``);
  }
  const implBody = implMatch[1];
  const result = { light: new Map(), dark: new Map() };

  for (const mode of ['light', 'dark']) {
    const fnMatch = implBody.match(
      new RegExp(
        `pub fn ${mode}\\(\\) -> Self \\{[\\s\\S]*?Self \\{([\\s\\S]*?)\\n\\s{8}\\}`,
      ),
    );
    if (!fnMatch) {
      throw new Error(`Could not locate \`${structName}::${mode}()\``);
    }
    for (const line of fnMatch[1].split('\n')) {
      const m = line.match(/^\s*(\w+)\s*:\s*(.+?),\s*$/);
      if (!m) continue;
      const [, field, rawExpr] = m;
      const hex = evalDefaultColorExpr(rawExpr, scales, hslaConsts);
      result[mode].set(field, { rawExpr: rawExpr.trim(), hex });
    }
  }
  return result;
}

/**
 * Programmatically extracts all fallback edges from:
 * 1. `crates/theme/src/fallback_themes.rs` (`apply_status_color_defaults`, `apply_theme_color_defaults`)
 * 2. `crates/theme_settings/src/schema.rs` (`theme_colors_refinement` `.or(...)` / `.or_else(...)`)
 * 3. `crates/theme/src/styles/colors.rs` (`unwrap_or` runtime fallbacks)
 */
function parseFallbacks(
  schemaSrc,
  fallbackThemesSrc,
  stylesColorsSrc,
  rustToJsonTheme,
  rustToJsonStatus,
) {
  const fallbacks = new Map();

  const addFallback = (jsonKey, parents, rule, stage) => {
    fallbacks.set(jsonKey, {
      parents: [...new Set(parents)],
      rule,
      stage,
    });
  };

  // 1. `apply_status_color_defaults` in fallback_themes.rs
  const statusFn = fallbackThemesSrc.match(
    /pub fn apply_status_color_defaults[\s\S]*?\n\}/,
  );
  if (statusFn) {
    for (const m of statusFn[0].matchAll(
      /\(&status\.(\w+),\s*&mut status\.(\w+)\)/g,
    )) {
      const parentJson = rustToJsonStatus.get(m[1]);
      const childJson = rustToJsonStatus.get(m[2]);
      if (parentJson && childJson) {
        addFallback(
          childJson,
          [parentJson],
          'opacity(0.25)',
          'apply_status_color_defaults',
        );
      }
    }
  }

  // 2. `apply_theme_color_defaults` in fallback_themes.rs
  const themeFn = fallbackThemesSrc.match(
    /pub fn apply_theme_color_defaults[\s\S]*?\n\}/,
  );
  if (themeFn) {
    for (const m of themeFn[0].matchAll(
      /if theme_colors\.(\w+)\.is_none\(\)/g,
    )) {
      const childJson = rustToJsonTheme.get(m[1]);
      if (childJson) {
        addFallback(
          childJson,
          ['players[0].selection'],
          'alpha_if_opaque(0.25)',
          'apply_theme_color_defaults',
        );
      }
    }
  }

  // 3. `theme_colors_refinement` in theme_settings/src/schema.rs
  const refineFn = schemaSrc.match(
    /pub fn theme_colors_refinement\([\s\S]*?\n\}/,
  );
  if (!refineFn) {
    throw new Error('Could not locate `theme_colors_refinement` in schema.rs');
  }
  const refineBody = refineFn[0];

  // Collect local `let <var> = ...;` declarations before `ThemeColorsRefinement {`
  // (use lastIndexOf because the function signature has `-> ThemeColorsRefinement {`)
  const structStart = refineBody.lastIndexOf('ThemeColorsRefinement {');
  const preamble = refineBody.slice(0, structStart);
  const structInit = refineBody.slice(structStart);

  const inspectFallbackExpr = (fieldRust, expr) => {
    const childJson = rustToJsonTheme.get(fieldRust);
    if (!childJson) return;

    // Find all `.or(...)` / `.or_else(...)` clauses
    const orIdx = expr.search(/\.or(?:_else)?\(/);
    if (orIdx === -1) return;
    const orTail = expr.slice(orIdx);

    // Ignore deprecated alias fallbacks like `this.deprecated_*` or `this.version_control_conflict_*`
    if (/^\.or(?:_else)?\(\s*(?:\|\|\s*\{?\s*)?this\./.test(orTail)) return;

    const parents = [];
    // Match `status_colors.<field>`
    for (const sm of orTail.matchAll(/status_colors\.(\w+)/g)) {
      const pj = rustToJsonStatus.get(sm[1]);
      if (pj) parents.push(pj);
    }
    // Match local variables corresponding to ThemeColors fields
    for (const id of orTail.matchAll(/\b([a-z][a-z0-9_]+)\b/g)) {
      const name = id[1];
      if (name === 'status_colors' || name === fieldRust) continue;
      const pj = rustToJsonTheme.get(name);
      if (pj) parents.push(pj);
    }

    if (parents.length > 0) {
      let rule = 'direct';
      if (orTail.includes('ensure_opaque') && orTail.includes('.blend(')) {
        rule = 'ensure_opaque(blend)';
      } else if (orTail.includes('ensure_opaque')) {
        rule = 'ensure_opaque';
      } else if (orTail.includes('ensure_non_opaque')) {
        rule = 'ensure_non_opaque(max_0.7)';
      } else if (orTail.includes('hunk_fill')) {
        rule = 'opacity(0.16_light / 0.12_dark)';
      } else if (orTail.includes('hunk_hollow_bg')) {
        rule = 'opacity(0.08_light / 0.06_dark)';
      } else if (orTail.includes('hunk_hollow_border')) {
        rule = 'opacity(0.48_light / 0.36_dark)';
      }
      addFallback(childJson, parents, rule, 'theme_colors_refinement');
    }
  };

  // Parse `let <field> = <expr>;` statements in preamble
  for (const m of preamble.matchAll(/let\s+(\w+)\s*=\s*([\s\S]*?);/g)) {
    inspectFallbackExpr(m[1], m[2]);
  }

  // Parse `<field>: <expr>,` entries in `ThemeColorsRefinement { ... }`
  const initLines = structInit.split('\n');
  let curField = null;
  let curBuf = [];
  const flushField = () => {
    if (curField && curBuf.length > 0) {
      inspectFallbackExpr(curField, curBuf.join('\n'));
    }
    curField = null;
    curBuf = [];
  };
  for (const line of initLines) {
    const startMatch = line.match(/^\s{8}(\w+)\s*:\s*(.*)$/);
    const shorthandMatch = line.match(/^\s{8}(\w+),\s*$/);
    if (startMatch) {
      flushField();
      curField = startMatch[1];
      curBuf.push(startMatch[2]);
    } else if (shorthandMatch) {
      flushField();
    } else if (curField) {
      curBuf.push(line);
    }
  }
  flushField();

  // 4. Runtime `unwrap_or` fallbacks in `crates/theme/src/styles/colors.rs`
  for (const m of stylesColorsSrc.matchAll(
    /self\.(\w+)\.unwrap_or\(self\.(\w+)\)/g,
  )) {
    const childJson = rustToJsonTheme.get(m[1]);
    const parentJson = rustToJsonTheme.get(m[2]);
    if (childJson && parentJson) {
      addFallback(childJson, [parentJson], 'runtime_unwrap_or', 'runtime');
    }
  }

  return fallbacks;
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

  const files = {};
  for (const filePath of UPSTREAM_SOURCE_FILES) {
    process.stdout.write(`  Fetching ${filePath}... `);
    files[filePath] = fetchFileAtRef(filePath, commitSha);
    console.log(`${files[filePath].split('\n').length} lines`);
  }

  const themeFields = parseContentStruct(
    files['crates/settings_content/src/theme.rs'],
    'ThemeColorsContent',
    'theme',
  );
  const statusFields = parseContentStruct(
    files['crates/settings_content/src/theme.rs'],
    'StatusColorsContent',
    'status',
  );

  const rustToJsonTheme = new Map(
    themeFields
      .filter((f) => !f.deprecated)
      .map((f) => [f.rustField, f.jsonKey]),
  );
  const rustToJsonStatus = new Map(
    statusFields
      .filter((f) => !f.deprecated)
      .map((f) => [f.rustField, f.jsonKey]),
  );

  const { scales, hslaConsts } = parseDefaultScalesAndConsts(
    files['crates/theme/src/default_colors.rs'],
  );

  const themeDefaults = parseImplDefaults(
    files['crates/theme/src/default_colors.rs'],
    'ThemeColors',
    scales,
    hslaConsts,
  );
  const statusDefaults = parseImplDefaults(
    files['crates/theme/src/styles/status.rs'],
    'StatusColors',
    scales,
    hslaConsts,
  );

  const fallbacks = parseFallbacks(
    files['crates/theme_settings/src/schema.rs'],
    files['crates/theme/src/fallback_themes.rs'],
    files['crates/theme/src/styles/colors.rs'],
    rustToJsonTheme,
    rustToJsonStatus,
  );

  const allFields = [...themeFields, ...statusFields].sort((a, b) =>
    a.jsonKey.localeCompare(b.jsonKey),
  );

  const colors = {};
  let derivedCount = 0;
  let rootCount = 0;
  let deprecatedCount = 0;
  let redGreenCount = 0;

  for (const field of allFields) {
    const defaultsMap =
      field.category === 'theme' ? themeDefaults : statusDefaults;
    const lightDef = defaultsMap.light.get(field.rustField);
    const darkDef = defaultsMap.dark.get(field.rustField);
    const fb = fallbacks.get(field.jsonKey);

    const kind = field.deprecated ? 'deprecated' : fb ? 'derived' : 'root';
    if (kind === 'deprecated') deprecatedCount++;
    else if (kind === 'derived') derivedCount++;
    else rootCount++;

    const defaultHexes = {};
    if (darkDef && darkDef.hex !== undefined) {
      defaultHexes.dark = darkDef.hex;
    }
    if (lightDef && lightDef.hex !== undefined) {
      defaultHexes.light = lightDef.hex;
    }

    const hasRedGreenDefault =
      Object.values(defaultHexes).some(isRedGreenChromatic);
    if (hasRedGreenDefault && !field.deprecated) redGreenCount++;

    const record = {
      kind,
      category: field.category,
      rustField: field.rustField,
      source:
        field.category === 'theme'
          ? 'crates/theme/src/default_colors.rs'
          : 'crates/theme/src/styles/status.rs',
    };
    if (fb) {
      record.parents = fb.parents;
      record.fallbackRule = fb.rule;
      record.fallbackStage = fb.stage;
    }
    if (field.deprecated) record.deprecated = true;
    if (Object.keys(defaultHexes).length > 0) {
      record.defaultHexes = defaultHexes;
    }
    if (hasRedGreenDefault) record.hasRedGreenDefault = true;

    colors[field.jsonKey] = record;
  }

  const lock = {
    $comment:
      'Auto-generated from zed-industries/zed Rust theme source via `npm run sync:zed-registry`. Do not edit manually.',
    upstream: {
      repo: REPO,
      commitSha,
      commitDate,
      filesScanned: UPSTREAM_SOURCE_FILES.length,
      totalColors: Object.keys(colors).length,
      rootColors: rootCount,
      derivedColors: derivedCount,
      deprecatedColors: deprecatedCount,
      redGreenDefaults: redGreenCount,
    },
    colors,
  };

  fs.writeFileSync(LOCK_PATH, `${JSON.stringify(lock, null, 2)}\n`, 'utf8');
  console.log(
    `\n✓ Wrote ${Object.keys(colors).length} Zed color definitions (${rootCount} root, ${derivedCount} derived, ${deprecatedCount} deprecated, ${redGreenCount} red/green defaults) to ${path.relative(ROOT_DIR, LOCK_PATH)}`,
  );
}

main();
