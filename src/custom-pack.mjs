/**
 * Universal Custom VN Pack manager (Host-side).
 * Stores user-provided character sprites & stage backgrounds under:
 *   $DSH_HOME/customizations/nekojishi/custom-packs/<packId>/
 * Enforces strict ID/filename validation, file size caps, image signature checks,
 * and manifest allowlists so arbitrary filesystem paths can never be read or served.
 */

import { createReadStream } from 'node:fs';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PACK_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;
const ITEM_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;
const SAFE_FILE_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}\.(png|jpg|jpeg|webp|svg)$/i;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB per image
const MAX_REQUEST_BYTES = 16 * 1024 * 1024; // 16 MB JSON payload (base64 overhead)

const MIME_BY_EXT = Object.freeze({
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
});

export function customPacksRoot() {
  const base = process.env.DSH_HOME ?? fileURLToPath(new URL('../.local-state/', import.meta.url));
  return resolve(join(base, 'customizations', 'nekojishi', 'custom-packs'));
}

export function slugifyId(raw, fallback = 'pack') {
  const clean = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^[^a-z0-9]+|[-_]+$/g, '')
    .slice(0, 40);
  return clean || `${fallback}-${Date.now().toString(36)}`;
}

export function isValidPackId(id) {
  return typeof id === 'string' && PACK_ID_RE.test(id);
}

export function isValidCustomCharKey(key) {
  if (typeof key !== 'string' || !key.startsWith('custom:')) return false;
  const parts = key.split(':');
  return parts.length === 3 && PACK_ID_RE.test(parts[1]) && ITEM_ID_RE.test(parts[2]);
}

export function isValidCustomSceneKey(key) {
  if (typeof key !== 'string' || !key.startsWith('custom:')) return false;
  const parts = key.split(':');
  return parts.length === 3 && PACK_ID_RE.test(parts[1]) && ITEM_ID_RE.test(parts[2]);
}

export function validateImageBuffer(buf, ext) {
  if (!Buffer.isBuffer(buf) || buf.length === 0 || buf.length > MAX_FILE_BYTES) return false;
  const lower = ext.toLowerCase();
  if (lower === '.png') {
    return buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (lower === '.jpg' || lower === '.jpeg') {
    return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (lower === '.webp') {
    return buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  if (lower === '.svg') {
    const text = buf.toString('utf8');
    // Reject embedded <script> or event handlers in SVG uploads.
    if (!/<svg[\s>]/i.test(text)) return false;
    if (/<script[\s>]|on[a-z]+\s*=|javascript:/i.test(text)) return false;
    return true;
  }
  return false;
}

function decodeDataUrlOrBase64(input) {
  if (!input || typeof input !== 'object') return null;
  const filename = String(input.filename || '');
  const rawExt = extname(filename).toLowerCase();
  if (!Object.hasOwn(MIME_BY_EXT, rawExt)) {
    throw new Error(`Unsupported image extension: ${rawExt || '(none)'}`);
  }
  let b64 = String(input.data || '');
  const comma = b64.indexOf(',');
  if (b64.startsWith('data:') && comma >= 0) b64 = b64.slice(comma + 1);
  const buf = Buffer.from(b64, 'base64');
  if (!validateImageBuffer(buf, rawExt)) {
    throw new Error(`Invalid or unsafe image file: ${filename}`);
  }
  return { ext: rawExt, buf };
}

function sanitizeManifest(packId, raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = String(raw.name || packId).trim().slice(0, 80) || packId;
  const author = String(raw.author || 'Local User').trim().slice(0, 60);
  const allowedFiles = new Set();
  const characters = [];
  const scenes = [];

  for (const ch of Array.isArray(raw.characters) ? raw.characters : []) {
    if (!ch || typeof ch !== 'object' || !ITEM_ID_RE.test(String(ch.id || ''))) continue;
    const normal = String(ch.normal || '');
    if (!SAFE_FILE_RE.test(normal)) continue;
    const happy = SAFE_FILE_RE.test(String(ch.happy || '')) ? String(ch.happy) : normal;
    const concern = SAFE_FILE_RE.test(String(ch.concern || '')) ? String(ch.concern) : normal;
    const portrait = SAFE_FILE_RE.test(String(ch.portrait || '')) ? String(ch.portrait) : normal;
    for (const f of [normal, happy, concern, portrait]) allowedFiles.add(f);
    characters.push({
      key: `custom:${packId}:${ch.id}`,
      id: ch.id,
      packId,
      name: String(ch.name || ch.id).trim().slice(0, 40) || ch.id,
      normalUrl: `/nekojishi-custom/${encodeURIComponent(packId)}/${encodeURIComponent(normal)}`,
      happyUrl: `/nekojishi-custom/${encodeURIComponent(packId)}/${encodeURIComponent(happy)}`,
      concernUrl: `/nekojishi-custom/${encodeURIComponent(packId)}/${encodeURIComponent(concern)}`,
      portraitUrl: `/nekojishi-custom/${encodeURIComponent(packId)}/${encodeURIComponent(portrait)}`,
      prompt: typeof ch.prompt === 'string' ? ch.prompt.trim().slice(0, 2000) : '',
    });
  }

  for (const sc of Array.isArray(raw.scenes) ? raw.scenes : []) {
    if (!sc || typeof sc !== 'object' || !ITEM_ID_RE.test(String(sc.id || ''))) continue;
    const file = String(sc.file || '');
    if (!SAFE_FILE_RE.test(file)) continue;
    allowedFiles.add(file);
    scenes.push({
      id: `custom:${packId}:${sc.id}`,
      packId,
      label: String(sc.label || sc.id).trim().slice(0, 60) || sc.id,
      file,
      url: `/nekojishi-custom/${encodeURIComponent(packId)}/${encodeURIComponent(file)}`,
      source: `custom/${packId}/${file}`,
      group: '自定义',
    });
  }

  return { id: packId, name, author, characters, scenes, allowedFiles: [...allowedFiles] };
}

export async function loadCustomPacks(root = customPacksRoot()) {
  const packs = [];
  let entries;
  try {
    entries = await readdir(root, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return packs;
    throw error;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || !isValidPackId(entry.name)) continue;
    try {
      const raw = JSON.parse(await readFile(join(root, entry.name, 'pack.json'), 'utf8'));
      const clean = sanitizeManifest(entry.name, raw);
      if (clean && (clean.characters.length || clean.scenes.length)) packs.push(clean);
    } catch {
      // Ignore malformed individual packs so one bad pack never breaks the host.
    }
  }
  return packs.sort((a, b) => a.id.localeCompare(b.id));
}

export async function saveUploadedCustomPack(payload, root = customPacksRoot()) {
  if (!payload || typeof payload !== 'object') throw new Error('Invalid JSON payload.');
  const name = String(payload.name || '').trim().slice(0, 80);
  if (!name) throw new Error('Pack name is required.');
  const packId = isValidPackId(payload.id) ? payload.id : slugifyId(name, 'pack');
  const normalDecoded = payload.normal ? decodeDataUrlOrBase64(payload.normal) : null;
  const happyDecoded = payload.happy ? decodeDataUrlOrBase64(payload.happy) : null;
  const concernDecoded = payload.concern ? decodeDataUrlOrBase64(payload.concern) : null;
  const bgDecoded = payload.background ? decodeDataUrlOrBase64(payload.background) : null;
  if (!normalDecoded && !bgDecoded) {
    throw new Error('Provide at least a default character sprite or a background image.');
  }

  const packDir = resolve(join(root, packId));
  if (!packDir.startsWith(resolve(root))) throw new Error('Invalid pack path.');
  await mkdir(packDir, { recursive: true });

  const characters = [];
  const scenes = [];

  if (normalDecoded) {
    const charName = String(payload.characterName || name).trim().slice(0, 40) || name;
    const charId = slugifyId(charName, 'char');
    const normalFile = `${charId}-normal${normalDecoded.ext}`;
    await writeFile(join(packDir, normalFile), normalDecoded.buf);
    let happyFile = normalFile;
    let concernFile = normalFile;
    if (happyDecoded) {
      happyFile = `${charId}-happy${happyDecoded.ext}`;
      await writeFile(join(packDir, happyFile), happyDecoded.buf);
    }
    if (concernDecoded) {
      concernFile = `${charId}-concern${concernDecoded.ext}`;
      await writeFile(join(packDir, concernFile), concernDecoded.buf);
    }
    characters.push({
      id: charId,
      name: charName,
      normal: normalFile,
      happy: happyFile,
      concern: concernFile,
      portrait: normalFile,
      prompt: typeof payload.prompt === 'string' ? payload.prompt.trim().slice(0, 2000) : '',
    });
  }

  if (bgDecoded) {
    const bgId = slugifyId(payload.backgroundLabel || `${packId}-bg`, 'bg');
    const bgFile = `bg-${bgId}${bgDecoded.ext}`;
    await writeFile(join(packDir, bgFile), bgDecoded.buf);
    scenes.push({
      id: bgId,
      label: String(payload.backgroundLabel || name).trim().slice(0, 60) || name,
      file: bgFile,
    });
  }

  const manifest = {
    id: packId,
    name,
    author: String(payload.author || 'Local User').trim().slice(0, 60),
    createdAt: new Date().toISOString(),
    characters,
    scenes,
  };
  await writeFile(join(packDir, 'pack.json'), JSON.stringify(manifest, null, 2), 'utf8');
  return sanitizeManifest(packId, manifest);
}

export async function deleteCustomPack(packId, root = customPacksRoot()) {
  if (!isValidPackId(packId)) throw new Error('Invalid pack id.');
  const packDir = resolve(join(root, packId));
  if (!packDir.startsWith(resolve(root))) throw new Error('Invalid pack path.');
  await rm(packDir, { recursive: true, force: true });
}

export async function installCustomPacks(ctx, onChanged = () => {}) {
  const sendJson = (res, status, value) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(value));
  };

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/nekojishi-ui/custom-packs',
        handler: async (req, res) => {
          if (req.method === 'GET') {
            const packs = await loadCustomPacks();
            sendJson(res, 200, { packs });
            return;
          }
          if (req.method === 'POST') {
            let size = 0;
            const chunks = [];
            for await (const chunk of req) {
              size += chunk.length;
              if (size > MAX_REQUEST_BYTES) {
                sendJson(res, 413, { error: 'Payload too large (max 16 MB).' });
                return;
              }
              chunks.push(chunk);
            }
            let body;
            try {
              body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            } catch {
              sendJson(res, 400, { error: 'Invalid JSON payload.' });
              return;
            }
            try {
              const saved = await saveUploadedCustomPack(body);
              await onChanged();
              sendJson(res, 201, { pack: saved, packs: await loadCustomPacks() });
            } catch (error) {
              sendJson(res, 400, { error: error.message });
            }
            return;
          }
          sendJson(res, 405, { error: 'Method not allowed.' });
        },
      }),
    'nekojishi: custom-packs api',
  );

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'prefix',
        path: '/nekojishi-ui/custom-packs/',
        handler: async (req, res) => {
          if (req.method !== 'DELETE') {
            sendJson(res, 405, { error: 'DELETE required.' });
            return;
          }
          let packId;
          try {
            packId = decodeURIComponent(
              new URL(req.url, 'http://localhost').pathname.slice('/nekojishi-ui/custom-packs/'.length),
            );
          } catch {
            sendJson(res, 400, { error: 'Malformed pack id.' });
            return;
          }
          if (!isValidPackId(packId)) {
            sendJson(res, 400, { error: 'Invalid pack id.' });
            return;
          }
          await deleteCustomPack(packId);
          await onChanged();
          sendJson(res, 200, { deleted: packId, packs: await loadCustomPacks() });
        },
      }),
    'nekojishi: custom-packs delete',
  );

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'prefix',
        path: '/nekojishi-custom',
        handler: async (req, res) => {
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            res.writeHead(405);
            res.end();
            return;
          }
          let rel;
          try {
            rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice('/nekojishi-custom/'.length));
          } catch {
            res.writeHead(400);
            res.end();
            return;
          }
          const parts = rel.split('/');
          if (parts.length !== 2) {
            res.writeHead(404);
            res.end();
            return;
          }
          const [packId, filename] = parts;
          if (!isValidPackId(packId) || !SAFE_FILE_RE.test(filename)) {
            res.writeHead(404);
            res.end();
            return;
          }
          const packs = await loadCustomPacks();
          const pack = packs.find((p) => p.id === packId);
          if (!pack || !pack.allowedFiles.includes(filename)) {
            res.writeHead(404);
            res.end();
            return;
          }
          const root = customPacksRoot();
          const filePath = resolve(join(root, packId, filename));
          if (!filePath.startsWith(resolve(join(root, packId)))) {
            res.writeHead(404);
            res.end();
            return;
          }
          let info;
          try {
            info = await stat(filePath);
          } catch {
            res.writeHead(404);
            res.end();
            return;
          }
          const etag = `"${info.size}-${Math.floor(info.mtimeMs)}"`;
          if (req.headers['if-none-match'] === etag) {
            res.writeHead(304);
            res.end();
            return;
          }
          const type = MIME_BY_EXT[extname(filename).toLowerCase()] ?? 'application/octet-stream';
          res.writeHead(200, {
            'Content-Type': type,
            'Content-Length': info.size,
            'Cache-Control': 'private, max-age=86400',
            ETag: etag,
            'X-Content-Type-Options': 'nosniff',
          });
          if (req.method === 'HEAD') {
            res.end();
            return;
          }
          const stream = createReadStream(filePath);
          stream.on('error', () => res.destroy());
          stream.pipe(res);
        },
      }),
    'nekojishi: custom-packs assets',
  );
}
