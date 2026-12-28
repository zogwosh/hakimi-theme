import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ZED_THEME_FAMILIES } from '../src/zed/index.mjs';

const isWindows = process.platform === 'win32';
const zedThemesDir = isWindows
  ? path.join(
      process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'),
      'Zed',
      'themes',
    )
  : path.join(os.homedir(), '.config', 'zed', 'themes');

fs.mkdirSync(zedThemesDir, { recursive: true });

const installed = [];
for (const family of Object.values(ZED_THEME_FAMILIES)) {
  const src = path.resolve('zed/themes', family.file);
  const dest = path.join(zedThemesDir, family.file);
  fs.copyFileSync(src, dest);
  installed.push(dest);
}
console.log(
  `✓ Successfully installed Hakimi themes to Zed:\n${installed.map((file) => `  ${file}`).join('\n')}`,
);
