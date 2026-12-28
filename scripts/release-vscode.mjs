import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZED_THEME_FAMILIES } from '../src/zed/index.mjs';

const ROOT_DIR = fileURLToPath(new URL('../', import.meta.url));
const PKG_PATH = path.join(ROOT_DIR, 'package.json');
const LOCK_PATH = path.join(ROOT_DIR, 'package-lock.json');

const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)$/;

function run(cmd, args, options = {}) {
  return execFileSync(cmd, args, {
    cwd: ROOT_DIR,
    stdio: options.capture ? 'pipe' : 'inherit',
    encoding: 'utf8',
    ...options,
  });
}

function computeNextVersion(current, bump) {
  const explicit = bump.match(SEMVER_RE);
  if (explicit) {
    if (bump === current) {
      throw new Error(
        `Target version ${bump} is identical to current version.`,
      );
    }
    return bump;
  }
  const parsed = current.match(SEMVER_RE);
  if (!parsed) {
    throw new Error(
      `Current package.json version "${current}" is not valid X.Y.Z SemVer.`,
    );
  }
  const [major, minor, patch] = parsed.slice(1).map(Number);
  switch (bump) {
    case 'patch':
      return `${major}.${minor}.${patch + 1}`;
    case 'minor':
      return `${major}.${minor + 1}.0`;
    case 'major':
      return `${major + 1}.0.0`;
    default:
      throw new Error(
        `Invalid version argument "${bump}". Use patch | minor | major | X.Y.Z`,
      );
  }
}

function updateJsonVersion(filePath, nextVersion, isLockfile = false) {
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  data.version = nextVersion;
  if (isLockfile && data.packages?.['']) {
    data.packages[''].version = nextVersion;
  }
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith('--')));
  const positional = args.filter((a) => !a.startsWith('--'));
  const bump = positional[0] ?? 'patch';

  const dryRun = flags.has('--dry-run');
  const noCommit = flags.has('--no-commit');
  const noTag = flags.has('--no-tag');
  const allowDirty = flags.has('--allow-dirty');

  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));
  const currentVersion = pkg.version;
  const nextVersion = computeNextVersion(currentVersion, bump);
  const tagName = `v${nextVersion}`;

  if (!allowDirty && !dryRun) {
    const status = run('git', ['status', '--porcelain'], {
      capture: true,
    }).trim();
    if (status.length > 0) {
      throw new Error(
        'Working tree is not clean. Commit or stash changes first (or pass --allow-dirty).',
      );
    }
  }

  // Ensure tag does not already exist
  if (!noTag) {
    const existingTag = run('git', ['tag', '-l', tagName], {
      capture: true,
    }).trim();
    if (existingTag === tagName) {
      throw new Error(`Git tag "${tagName}" already exists.`);
    }
  }

  console.log(
    `VS Code Release Plan: ${currentVersion} -> ${nextVersion} (${tagName})`,
  );
  if (dryRun) {
    console.log('Dry-run mode enabled. Steps that would execute:');
    console.log(`  1. Bump package.json & package-lock.json to ${nextVersion}`);
    console.log(
      '  2. Run `npm run package:vscode` (build + 11-stage verify + lint + VSIX)',
    );
    if (!noCommit)
      console.log(
        `  3. Stage synced version files & commit "chore(release): ${tagName}"`,
      );
    if (!noTag) console.log(`  4. Create lightweight git tag "${tagName}"`);
    return;
  }

  // 1. Update package.json & package-lock.json
  updateJsonVersion(PKG_PATH, nextVersion, false);
  if (fs.existsSync(LOCK_PATH)) {
    updateJsonVersion(LOCK_PATH, nextVersion, true);
  }

  // 2. Full build, 11-stage verification, Biome lint, and VSIX packaging
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  run(npmCmd, ['run', 'package:vscode'], {
    shell: process.platform === 'win32',
  });

  const vsixPath = path.join(
    ROOT_DIR,
    'artifacts',
    `${pkg.name}-${nextVersion}.vsix`,
  );
  if (!fs.existsSync(vsixPath)) {
    throw new Error(`Expected VSIX artifact was not created: ${vsixPath}`);
  }

  // 3. Stage & commit tracked version-synced files
  if (!noCommit) {
    const trackedReleaseFiles = [
      'package.json',
      'package-lock.json',
      'zed/extension.toml',
      ...Object.values(ZED_THEME_FAMILIES).map(
        (family) => `zed/themes/${family.file}`,
      ),
      'obsidian/manifest.json',
      'obsidian/theme.css',
    ].filter((rel) => fs.existsSync(path.join(ROOT_DIR, rel)));

    run('git', ['add', ...trackedReleaseFiles]);
    run('git', ['commit', '-m', `chore(release): ${tagName}`]);
  }

  // 4. Create lightweight tag (Zed extension action resolves tag refs to commit SHAs)
  if (!noTag && !noCommit) {
    run('git', ['tag', tagName]);
  }

  console.log(`\n✓ Built & committed VS Code release ${tagName}`);
  console.log(`  VSIX: ${path.relative(ROOT_DIR, vsixPath)}`);
  console.log(
    '  Next: run `git push --follow-tags` to publish via GitHub Actions.',
  );
}

main();
