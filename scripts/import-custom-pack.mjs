#!/usr/bin/env node
/**
 * CLI helper to install a local custom VN pack folder into $DSH_HOME/customizations/nekojishi/custom-packs/.
 * Usage:
 *   node scripts/import-custom-pack.mjs --dir ./my-pack
 *
 * Folder must contain pack.json plus referenced PNG/JPG/WebP/SVG images.
 */

import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { customPacksRoot, isValidPackId, slugifyId, validateImageBuffer } from '../src/custom-pack.mjs';

const args = process.argv.slice(2);
const dirIdx = args.indexOf('--dir');
if (dirIdx < 0 || !args[dirIdx + 1]) {
  console.error('Usage: node scripts/import-custom-pack.mjs --dir <pack-folder>');
  process.exit(1);
}

const srcDir = resolve(args[dirIdx + 1]);
const manifest = JSON.parse(await readFile(join(srcDir, 'pack.json'), 'utf8'));
const packId = isValidPackId(manifest.id) ? manifest.id : slugifyId(manifest.name || 'custom-pack', 'pack');
const destDir = join(customPacksRoot(), packId);
await mkdir(destDir, { recursive: true });

const filesToCopy = new Set();
for (const ch of manifest.characters ?? []) {
  for (const field of ['normal', 'happy', 'concern', 'portrait']) {
    if (ch[field]) filesToCopy.add(ch[field]);
  }
}
for (const sc of manifest.scenes ?? []) {
  if (sc.file) filesToCopy.add(sc.file);
}

for (const filename of filesToCopy) {
  if (filename.includes('/') || filename.includes('\\') || filename === '..') {
    throw new Error(`Unsafe filename in pack.json: ${filename}`);
  }
  const srcFile = join(srcDir, filename);
  const buf = await readFile(srcFile);
  if (!validateImageBuffer(buf, extname(filename))) {
    throw new Error(`Invalid or unsafe image: ${filename}`);
  }
  await copyFile(srcFile, join(destDir, filename));
}

manifest.id = packId;
await (await import('node:fs/promises')).writeFile(join(destDir, 'pack.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log(`Installed custom VN pack "${packId}" (${filesToCopy.size} assets) -> ${destDir}`);
