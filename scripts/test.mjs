import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import worker from '../src/worker.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const ORIGIN = 'https://snow.example.workers.dev';

async function get(urlPath, headers = {}, method = 'GET') {
  return worker.fetch(
    new Request(ORIGIN + urlPath, {
      method,
      headers: { Origin: 'https://antigravity.google.com', ...headers },
    })
  );
}

function runSrLoader(code, response) {
  let result = null;
  const ctx = vm.createContext({
    $response: response,
    $done: (v) => {
      result = v;
    },
  });
  vm.runInContext(code, ctx);
  return result;
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

console.log('Running antigravity-snow-pwa v3.4 automated verification suite...\n');

// 1. Build artifact & Shadowrocket RAM budget checks
await test('Build artifacts exist and Shadowrocket loaders stay under 2.2 KB', () => {
  const required = [
    'public/snow.min.js',
    'public/elements.min.js',
    'public/sr-loader.js',
    'public/sr-elements-loader.js',
    'public/antigravity-snow.sgmodule',
    'public/gemini-elements.sgmodule',
    'public/antigravity-remote-snow.user.js',
    'public/gemini-chan-elements.user.js',
    'public/catgirl-sheet.webp',
    'src/generated-assets.js',
  ];
  for (const rel of required) {
    const abs = path.join(rootDir, rel);
    assert.ok(fs.existsSync(abs), `Missing build artifact: ${rel}`);
    assert.ok(fs.statSync(abs).size > 0, `Empty build artifact: ${rel}`);
  }
  assert.ok(fs.statSync(path.join(rootDir, 'public/sr-loader.js')).size < 2200);
  assert.ok(fs.statSync(path.join(rootDir, 'public/sr-elements-loader.js')).size < 2200);
});

// 2. Trusted Types & Security Audit
await test('Zero innerHTML / eval / new Function in both userscripts', () => {
  for (const rel of ['userscript/gemini-chan-elements.user.js', 'userscript/antigravity-remote-snow.user.js']) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.equal(/\.\s*innerHTML\s*=/.test(src), false, `${rel} must not assign innerHTML`);
    assert.equal(/\beval\s*\(/.test(src), false, `${rel} must not call eval()`);
    assert.equal(/\bnew\s+Function\s*\(/.test(src), false, `${rel} must not call new Function()`);
  }
});

// 3. Worker Health, Index & Studio routes
await test('Worker /health, /, and /studio routes respond cleanly', async () => {
  const health = await (await get('/health')).json();
  assert.equal(health.ok, true);
  assert.equal(health.version, '3.4.0');
  assert.ok(health.sizes.srLoaderBytes < 2200);
  assert.ok(health.sizes.srElementsLoaderBytes < 2200);

  const idxHtml = await (await get('/')).text();
  assert.ok(idxHtml.includes('/studio'));
  assert.ok(idxHtml.includes('gemini-elements.sgmodule'));
  assert.ok(idxHtml.includes('antigravity-snow.sgmodule'));

  const studioRes = await get('/studio');
  assert.equal(studioRes.status, 200);
  assert.ok((studioRes.headers.get('Content-Type') || '').includes('text/html'));
  const studioHtml = await studioRes.text();
  assert.ok(studioHtml.includes('shadowrocket://install?module='));
  assert.ok(studioHtml.includes('/themes/home-'));

  // Validate inline script inside /studio compiles cleanly
  const scriptMatch = studioHtml.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch && scriptMatch[1], '/studio inline script missing');
  new vm.Script(scriptMatch[1]);
});

// 4. Method & CORS guards
await test('Worker CORS OPTIONS preflight and 405 Method Not Allowed', async () => {
  const optRes = await get('/snow.min.js', {}, 'OPTIONS');
  assert.equal(optRes.status, 204);
  assert.equal(optRes.headers.get('Access-Control-Allow-Origin'), 'https://antigravity.google.com');

  const postRes = await get('/snow.min.js', {}, 'POST');
  assert.equal(postRes.status, 405);
});

// 5. Standalone Elements MITM & Userscript routes + ETag 304
await test('Standalone Elements module, loader, minified bundle, ETag 304, and userscript', async () => {
  const mod = await (await get('/gemini-elements.sgmodule?theme=neon&pet=1&bad=drop')).text();
  assert.ok(mod.includes('sr-elements-loader.js?theme=neon&pet=1'));
  assert.equal(mod.includes('bad=drop'), false);
  assert.ok(mod.includes('max-size=163840'));

  const minRes = await get('/elements.min.js?theme=neon&pet=1');
  assert.equal(minRes.status, 200);
  const etag = minRes.headers.get('ETag');
  const minText = await minRes.text();
  assert.ok(minText.includes('__AGY_THEME_ASSET_BASE__'));
  assert.ok(minText.includes('"theme":"neon"'));
  assert.ok(minText.includes('"showMiniPet":true'));

  const notMod = await get('/elements.min.js?theme=neon&pet=1', { 'If-None-Match': etag });
  assert.equal(notMod.status, 304);

  const us = await (await get('/gemini-chan-elements.user.js')).text();
  assert.ok(us.startsWith('// ==UserScript=='));
  assert.ok(us.includes('__AGY_THEME_ASSET_BASE__'));
});

// 6. All-in-One v3.4 Snow + Elemental Particles + Catgirl routes
await test('All-in-One v3.4 module, particles edge param, catgirl WebP & userscript', async () => {
  const mod = await (await get('/antigravity-snow.sgmodule?theme=carbon&particles=sakura')).text();
  assert.ok(mod.includes('sr-loader.js?particles=sakura&theme=carbon'));

  const snowRes = await get('/snow.min.js?theme=carbon&particles=sakura');
  assert.equal(snowRes.status, 200);
  const snowText = await snowRes.text();
  assert.ok(snowText.includes('"elementTheme":"carbon"'));
  assert.ok(snowText.includes('"particleStyle":"sakura"'));

  const webpRes = await get('/catgirl-sheet.webp');
  assert.equal(webpRes.status, 200);
  const buf = new Uint8Array(await webpRes.arrayBuffer());
  assert.equal(String.fromCharCode(...buf.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...buf.slice(8, 12)), 'WEBP');
  const webp304 = await get('/catgirl-sheet.webp', { 'If-None-Match': webpRes.headers.get('ETag') });
  assert.equal(webp304.status, 304);
});

// 7. Theme asset allowlist security
await test('/themes/* rejects path traversal and non-allowlisted filenames with 404', async () => {
  assert.equal((await get('/themes/../../etc/passwd')).status, 404);
  assert.equal((await get('/themes/evil.svg')).status, 404);
  assert.equal((await get('/themes/')).status, 404);
});

// 8. Shadowrocket MITM CSP nonce injection, duplicate guard, and non-HTML bypass
await test('Shadowrocket MITM loaders preserve CSP nonce, prevent duplicates, and skip gRPC/JSON', async () => {
  const elLoader = await (await get('/sr-elements-loader.js?theme=helium')).text();
  const snowLoader = await (await get('/sr-loader.js?theme=neon&particles=neon')).text();

  const htmlWithHeaderNonce = {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'self'; script-src 'nonce-HEADER_NONCE_42' 'strict-dynamic'",
    },
    body: '<!doctype html><html><body><main>App</main></body></html>',
  };

  const outEl = runSrLoader(elLoader, htmlWithHeaderNonce);
  assert.ok(outEl.body.includes('data-agy-sr-elements="1" nonce="HEADER_NONCE_42"'));
  assert.ok(outEl.body.includes('/elements.min.js?theme=helium'));
  assert.equal(JSON.stringify(runSrLoader(elLoader, { ...htmlWithHeaderNonce, body: outEl.body })), '{}');

  const htmlWithInlineNonce = {
    headers: { 'Content-Type': 'text/html' },
    body: '<html><body><script id="base-js" nonce="INLINE_NONCE_99"></script></body></html>',
  };
  const outSnow = runSrLoader(snowLoader, htmlWithInlineNonce);
  assert.ok(outSnow.body.includes('data-agy-sr-snow="1" nonce="INLINE_NONCE_99"'));
  assert.ok(outSnow.body.includes('/snow.min.js?particles=neon&theme=neon'));

  // Non-HTML gRPC and JSON must pass through untouched
  assert.equal(
    JSON.stringify(runSrLoader(snowLoader, { headers: { 'Content-Type': 'application/grpc-web+proto' }, body: 'bin' })),
    '{}'
  );
  assert.equal(
    JSON.stringify(runSrLoader(elLoader, { headers: { 'Content-Type': 'application/json' }, body: '{}' })),
    '{}'
  );
});

// 9. Optional live upstream SVG proxy test (enabled unless OFFLINE=1)
if (process.env.OFFLINE !== '1') {
  await test('All 9 upstream /themes/*.svg assets proxy with CORS and valid SVG', async () => {
    const names = [
      'home-carbon.svg',
      'chat-carbon.svg',
      'chatcol-carbon.svg',
      'home-neon.svg',
      'chat-neon.svg',
      'chatcol-neon.svg',
      'home-helium.svg',
      'chat-helium.svg',
      'chatcol-helium.svg',
    ];
    for (const name of names) {
      const r = await get('/themes/' + name);
      assert.equal(r.status, 200, `${name} should return 200`);
      assert.equal(r.headers.get('Content-Type'), 'image/svg+xml; charset=utf-8');
      assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'https://antigravity.google.com');
      const txt = await r.text();
      assert.ok(txt.includes('<svg'), `${name} should contain <svg`);
    }
  });
}

console.log(`\nAll ${passed} test suites passed!`);
