import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { mkdir, mkdtemp } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { MESSAGES, SUPPORTED_LOCALES, moodLabel, resolveLocale, translate } from '../src/i18n.mjs';
import { deleteCustomPack, installCustomPacks, loadCustomPacks, saveUploadedCustomPack, validateImageBuffer } from '../src/custom-pack.mjs';
import { buildCharacterRegistry, buildSceneList, geometry, normalizePreferences, roleForSelection } from '../src/state.mjs';
import { installPersona } from '../src/host-persona.mjs';

const TINY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="24" fill="#ffb746"/></svg>';
const TINY_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

test('i18n dictionaries are complete across all 4 languages and resolve browser locales accurately', () => {
  assert.equal(resolveLocale('auto', 'zh-TW'), 'zh-TW');
  assert.equal(resolveLocale('auto', 'zh-HK'), 'zh-TW');
  assert.equal(resolveLocale('auto', 'zh-CN'), 'zh-CN');
  assert.equal(resolveLocale('auto', 'ja-JP'), 'ja');
  assert.equal(resolveLocale('auto', 'en-US'), 'en');
  assert.equal(resolveLocale('en', 'zh-CN'), 'en');
  assert.equal(SUPPORTED_LOCALES.includes('en'), true);

  const baseKeys = Object.keys(MESSAGES['zh-CN']).sort();
  const baseMoods = Object.keys(MESSAGES['zh-CN'].moods).sort();
  for (const loc of ['zh-TW', 'ja', 'en']) {
    assert.deepEqual(Object.keys(MESSAGES[loc]).sort(), baseKeys, `Missing keys in ${loc}`);
    assert.deepEqual(Object.keys(MESSAGES[loc].moods).sort(), baseMoods, `Missing moods in ${loc}`);
  }
  assert.equal(translate('en', 'customSavedOk', { name: 'Aria' }), 'Saved custom pack "Aria". Select it above.');
  assert.equal(moodLabel('ja', 'working'), '作業中');
});

test('image validation accepts clean PNG/SVG and rejects script-injected SVG or spoofed binaries', () => {
  assert.equal(validateImageBuffer(TINY_PNG, '.png'), true);
  assert.equal(validateImageBuffer(Buffer.from(TINY_SVG, 'utf8'), '.svg'), true);
  assert.equal(validateImageBuffer(Buffer.from('<svg><script>alert(1)</script></svg>', 'utf8'), '.svg'), false);
  assert.equal(validateImageBuffer(Buffer.from('<svg onload="x()"></svg>', 'utf8'), '.svg'), false);
  assert.equal(validateImageBuffer(Buffer.from('not-a-png', 'utf8'), '.png'), false);
});

test('custom VN pack upload, registry, geometry, persona injection, asset serving, and deletion work end-to-end', async () => {
  const verRoot = resolve('.verification');
  await mkdir(verRoot, { recursive: true });
  const home = await mkdtemp(join(verRoot, 'custom-pack-test-'));
  const prevHome = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  try {
    const saved = await saveUploadedCustomPack({
      id: 'studio-aria',
      name: 'Studio Aria',
      characterName: 'Aria',
      prompt: 'Speak concisely like a studio audio engineer.',
      normal: { filename: 'aria.svg', data: `data:image/svg+xml;base64,${Buffer.from(TINY_SVG).toString('base64')}` },
      background: { filename: 'desk.png', data: TINY_PNG.toString('base64') },
    });
    assert.equal(saved.id, 'studio-aria');
    assert.equal(saved.characters.length, 1);
    assert.equal(saved.scenes.length, 1);

    const packs = await loadCustomPacks();
    assert.equal(packs.length, 1);

    const registry = buildCharacterRegistry(packs);
    const allScenes = buildSceneList(packs);
    const charKey = saved.characters[0].key;
    const sceneId = saved.scenes[0].id;

    // Even in demo mode, valid custom characters and scenes are preserved by normalizePreferences.
    const prefs = normalizePreferences(
      { left: charKey, right: 'none', scene: sceneId, persona: true, locale: 'en' },
      { characters: registry, extraScenes: allScenes },
    );
    assert.equal(prefs.left, charKey);
    assert.equal(prefs.right, 'none');
    assert.equal(prefs.scene, sceneId);
    assert.equal(prefs.persona, true);
    assert.equal(prefs.locale, 'en');
    assert.equal(roleForSelection(charKey, 'none', true, registry), charKey);

    // Geometry computes valid non-zero sprite height & safe readable flow for custom characters.
    const g = geometry(1280, {}, { left: charKey, right: 'none', characters: registry });
    assert.ok(g.character > 0);
    assert.ok(g.flowWidth >= 280);
    assert.ok(g.flowOffset > 0);

    // Host persona + custom pack asset route test
    const routes = new Map();
    let promptCtx;
    const ctx = {
      skills: { register: () => () => {} },
      systemPrompt: { context: (entry) => { promptCtx = entry; } },
      webServer: { register: (r) => { routes.set(r.path, r); return () => {}; } },
      effect: (fn) => fn(),
      emit: () => {},
      logger: { warn: () => {} },
    };
    const persona = await installPersona(ctx);
    await installCustomPacks(ctx, persona.refreshCustom);

    // Bind custom character persona via /nekojishi-ui/persona
    const personaRoute = routes.get('/nekojishi-ui/persona');
    let pStatus, pBody;
    const pReq = Readable.from([Buffer.from(JSON.stringify({ sessionId: 's1', left: charKey, right: 'none', enabled: true }))]);
    pReq.method = 'POST';
    await personaRoute.handler(pReq, {
      writeHead: (c) => { pStatus = c; },
      end: (v) => { pBody = JSON.parse(v); },
    });
    assert.equal(pStatus, 200);
    assert.equal(pBody.role, charKey);
    const injected = promptCtx.text({ agent: { id: 's1' } });
    assert.ok(injected.includes('custom="true"'));
    assert.ok(injected.includes('studio audio engineer'));

    // Reject path traversal on /nekojishi-custom
    const assetRoute = routes.get('/nekojishi-custom');
    let badStatus;
    await assetRoute.handler(
      { method: 'GET', url: '/nekojishi-custom/studio-aria/..%2Fpack.json', headers: {} },
      { writeHead: (c) => { badStatus = c; }, end: () => {} },
    );
    assert.equal(badStatus, 404);

    // Cleanly delete custom pack
    await deleteCustomPack('studio-aria');
    assert.equal((await loadCustomPacks()).length, 0);
  } finally {
    if (prevHome === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = prevHome;
  }
});
