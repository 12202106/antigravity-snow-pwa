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

function createMockDomSandbox() {
  const storage = new Map();
  const timers = new Set();
  const intervals = new Set();

  function makeClassList() {
    const set = new Set();
    return {
      add(...cs) {
        cs.forEach((c) => set.add(c));
      },
      remove(...cs) {
        cs.forEach((c) => set.delete(c));
      },
      toggle(c, force) {
        if (force === undefined) {
          if (set.has(c)) set.delete(c);
          else set.add(c);
        } else if (force) set.add(c);
        else set.delete(c);
      },
      contains(c) {
        return set.has(c);
      },
    };
  }

  function makeStyle() {
    const props = new Map();
    return new Proxy(
      {
        setProperty(k, v) {
          props.set(String(k), String(v));
        },
        removeProperty(k) {
          props.delete(String(k));
        },
        getPropertyValue(k) {
          return props.get(String(k)) || '';
        },
      },
      {
        get(target, prop) {
          if (prop in target) return target[prop];
          return props.get(String(prop)) || '';
        },
        set(target, prop, val) {
          props.set(String(prop), String(val));
          return true;
        },
      }
    );
  }

  function makeElement(tagName) {
    const attrs = new Map();
    const children = [];
    const el = {
      tagName: String(tagName || 'div').toUpperCase(),
      nodeType: 1,
      id: '',
      className: '',
      textContent: '',
      value: '',
      checked: false,
      disabled: false,
      style: makeStyle(),
      classList: makeClassList(),
      children,
      childNodes: children,
      parentNode: null,
      parentElement: null,
      dataset: {},
      get isConnected() {
        return Boolean(this.parentNode);
      },
      setAttribute(k, v) {
        attrs.set(String(k), String(v));
        if (k === 'id') this.id = String(v);
      },
      getAttribute(k) {
        return attrs.has(String(k)) ? attrs.get(String(k)) : null;
      },
      removeAttribute(k) {
        attrs.delete(String(k));
      },
      hasAttribute(k) {
        return attrs.has(String(k));
      },
      appendChild(child) {
        if (child && typeof child === 'object') {
          child.parentNode = this;
          child.parentElement = this;
        }
        children.push(child);
        return child;
      },
      append(...nodes) {
        for (const n of nodes) this.appendChild(n);
      },
      prepend(...nodes) {
        for (let i = nodes.length - 1; i >= 0; i--) {
          const n = nodes[i];
          if (n && typeof n === 'object') {
            n.parentNode = this;
            n.parentElement = this;
          }
          children.unshift(n);
        }
      },
      contains(target) {
        if (target === this) return true;
        for (const ch of children) {
          if (ch === target || (ch && typeof ch.contains === 'function' && ch.contains(target))) return true;
        }
        return false;
      },
      insertBefore(child, ref) {
        if (child && typeof child === 'object') {
          child.parentNode = this;
          child.parentElement = this;
        }
        const idx = children.indexOf(ref);
        if (idx === -1) children.push(child);
        else children.splice(idx, 0, child);
        return child;
      },
      remove() {
        if (this.parentNode && Array.isArray(this.parentNode.children)) {
          const i = this.parentNode.children.indexOf(this);
          if (i !== -1) this.parentNode.children.splice(i, 1);
        }
        this.parentNode = null;
        this.parentElement = null;
      },
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent() {
        return true;
      },
      querySelector() {
        return null;
      },
      querySelectorAll() {
        return [];
      },
      closest() {
        return null;
      },
      matches() {
        return false;
      },
      getBoundingClientRect() {
        return { left: 0, top: 0, right: 320, bottom: 240, width: 320, height: 240 };
      },
      getContext() {
        return {
          setTransform() {},
          clearRect() {},
          save() {},
          restore() {},
          beginPath() {},
          closePath() {},
          moveTo() {},
          lineTo() {},
          bezierCurveTo() {},
          quadraticCurveTo() {},
          arc() {},
          ellipse() {},
          rect() {},
          clip() {},
          fill() {},
          stroke() {},
          fillRect() {},
          strokeRect() {},
          setLineDash() {},
          createRadialGradient() {
            return { addColorStop() {} };
          },
          createLinearGradient() {
            return { addColorStop() {} };
          },
          translate() {},
          rotate() {},
          scale() {},
        };
      },
    };
    return el;
  }

  const head = makeElement('head');
  const body = makeElement('body');
  const documentElement = makeElement('html');
  documentElement.appendChild(head);
  documentElement.appendChild(body);

  const document = {
    readyState: 'complete',
    documentElement,
    head,
    body,
    visibilityState: 'visible',
    hidden: false,
    createElement: (tag) => makeElement(tag),
    createTextNode: (txt) => ({ nodeType: 3, textContent: String(txt) }),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
  };

  const localStorage = {
    getItem: (k) => (storage.has(String(k)) ? storage.get(String(k)) : null),
    setItem: (k, v) => storage.set(String(k), String(v)),
    removeItem: (k) => storage.delete(String(k)),
  };

  class MockMutationObserver {
    observe() {}
    disconnect() {}
  }

  class MockResizeObserver {
    observe() {}
    disconnect() {}
  }

  const win = {
    document,
    localStorage,
    location: { href: 'https://antigravity.google.com/', pathname: '/', search: '', hash: '' },
    navigator: { userAgent: 'Mozilla/5.0', clipboard: { writeText: async () => {} } },
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 1,
    visualViewport: { width: 1280, height: 800, offsetTop: 0, addEventListener() {}, removeEventListener() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    getComputedStyle: () => ({
      backgroundColor: 'rgb(20, 22, 28)',
      color: 'rgb(235, 240, 248)',
      borderTopLeftRadius: '16px',
    }),
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    setTimeout(fn) {
      const id = timers.size + 1;
      timers.add(id);
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    setInterval(fn) {
      const id = intervals.size + 1;
      intervals.add(id);
      return id;
    },
    clearInterval(id) {
      intervals.delete(id);
    },
    fetch: async () => ({ ok: false, status: 404, text: async () => '' }),
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL() {} },
    Blob: class MockBlob {},
    MutationObserver: MockMutationObserver,
    ResizeObserver: MockResizeObserver,
    CustomEvent: class MockCustomEvent {
      constructor(type, init) {
        this.type = type;
        this.detail = init ? init.detail : undefined;
      }
    },
    HTMLElement: function HTMLElement() {},
    HTMLCanvasElement: function HTMLCanvasElement() {},
    Element: function Element() {},
    Node: { ELEMENT_NODE: 1 },
    performance: { now: () => 0 },
    console,
  };
  win.window = win;
  win.self = win;
  win.globalThis = win;

  return { ctx: vm.createContext(win), win, storage };
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

console.log('Running antigravity-snow-pwa v4.1.0-beta.4 automated verification suite...\n');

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

// 2. Trusted Types, Security & Non-Destructive Host UI Audit
await test('Zero innerHTML/eval/new Function and zero destructive host CSS/DOM overrides', () => {
  for (const rel of ['userscript/gemini-chan-elements.user.js', 'userscript/antigravity-remote-snow.user.js']) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.equal(/\.\s*innerHTML\s*=/.test(src), false, `${rel} must not assign innerHTML`);
    assert.equal(/\beval\s*\(/.test(src), false, `${rel} must not call eval()`);
    assert.equal(/\bnew\s+Function\s*\(/.test(src), false, `${rel} must not call new Function()`);
    // Regression guards for v4.0.1 hotfix:
    assert.equal(/setAttribute\s*\(\s*['"]data-agy-theme['"]/.test(src), false, `${rel} must never clobber host body[data-agy-theme]`);
    assert.equal(/body\s*>\s*\*/.test(src), false, `${rel} must never override position on body > * (breaks sr-only skip links & overlays)`);
    assert.equal(/--background\s*:\s*var\(--agy-el-bg\)/.test(src), false, `${rel} must never overwrite generic host --background var`);
    assert.equal(/\[data-testid="user-message"\]\s*>\s*div/.test(src), false, `${rel} must never box the full-width user-message row wrapper`);
    assert.ok(src.includes('z-index: -1;'), `${rel} backdrop must use z-index: -1`);
    assert.ok(src.includes('isolation: isolate;'), `${rel} body must isolate stacking context for z-index: -1 backdrop`);
    assert.ok(src.includes('top: calc(64px + env(safe-area-inset-top, 0px));'), `${rel} mobile HUD must sit below top navbar`);
  }
});

// 3. Worker Health, Index & Studio v4.1 routes
await test('Worker /health, /, and /studio v4.1 Christmas + JSON Lab routes respond cleanly', async () => {
  const health = await (await get('/health')).json();
  assert.equal(health.ok, true);
  assert.equal(health.version, '4.1.0-beta.4');
  assert.ok(health.sizes.srLoaderBytes < 2200);
  assert.ok(health.sizes.srElementsLoaderBytes < 2200);

  const idxHtml = await (await get('/')).text();
  assert.ok(idxHtml.includes('/studio'));
  assert.ok(idxHtml.includes('gemini-elements.sgmodule'));
  assert.ok(idxHtml.includes('antigravity-snow.sgmodule'));
  assert.ok(idxHtml.includes('theme%3Dchristmas'));

  const studioRes = await get('/studio');
  assert.equal(studioRes.status, 200);
  assert.ok((studioRes.headers.get('Content-Type') || '').includes('text/html'));
  const studioHtml = await studioRes.text();
  assert.ok(studioHtml.includes('shadowrocket://install?module='));
  assert.ok(studioHtml.includes('/themes/home-'));
  assert.ok(studioHtml.includes('agentJsonInput'));
  assert.ok(studioHtml.includes('previewJsonBtn'));
  assert.ok(studioHtml.includes('optAutoApply'));
  assert.ok(studioHtml.includes('data-val="christmas"'));
  assert.ok(studioHtml.includes('id="langPills"'));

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

function assertUniversalHtmlRoutePattern(sgmoduleText) {
  const m = sgmoduleText.match(/pattern=([^,\r\n]+)/);
  assert.ok(m && m[1], 'Missing pattern= in sgmodule');
  const re = new RegExp(m[1]);
  const shouldMatch = [
    'https://antigravity.google.com/',
    'https://antigravity.google.com/?foo=1',
    'https://antigravity.google.com/c/abc-123',
    'https://antigravity.google.com/conversations/5b726c98',
    'https://antigravity.google.com/v1/default/xyz',
    'https://antigravity.google.com/u/0/chat/abc?tab=1',
    'https://antigravity.google.com/automations',
    'https://antigravity.google.com/plugins',
    'https://antigravity.google.com/remote',
    'https://antigravity.google.com/projects/1',
  ];
  for (const url of shouldMatch) {
    assert.equal(re.test(url), true, `sgmodule pattern must match SPA HTML route: ${url}`);
  }
  const shouldSkip = [
    'https://antigravity.google.com/_/rpc/stream',
    'https://antigravity.google.com/main.js',
    'https://antigravity.google.com/sw.js',
    'https://antigravity.google.com/manifest.json',
    'https://antigravity.google.com/assets/app.css',
    'https://antigravity.google.com/static/chunk.123.js?v=1',
  ];
  for (const url of shouldSkip) {
    assert.equal(re.test(url), false, `sgmodule pattern must skip RPC/static asset: ${url}`);
  }
}

// 5. Standalone Elements v2.1 MITM & Userscript routes + ?theme=christmas&lang=en + ETag 304
await test('Standalone Elements module, christmas/lang/autoApply edge params, universal HTML route regex, ETag 304, and userscript', async () => {
  const mod = await (await get('/gemini-elements.sgmodule?theme=christmas&pet=1&autoApply=0&lang=en&bad=drop')).text();
  assert.ok(mod.includes('sr-elements-loader.js?theme=christmas&pet=1&autoApply=0&lang=en'));
  assert.equal(mod.includes('bad=drop'), false);
  assert.ok(mod.includes('max-size=262144'));
  assertUniversalHtmlRoutePattern(mod);

  const minRes = await get('/elements.min.js?theme=christmas&pet=1&autoApply=0&lang=en');
  assert.equal(minRes.status, 200);
  const etag = minRes.headers.get('ETag');
  const minText = await minRes.text();
  assert.ok(minText.includes('__AGY_THEME_ASSET_BASE__'));
  assert.ok(minText.includes('"theme":"christmas"'));
  assert.ok(minText.includes('"showMiniPet":true'));
  assert.ok(minText.includes('"agentAutoApply":false'));
  assert.ok(minText.includes('"lang":"en"'));

  const notMod = await get('/elements.min.js?theme=christmas&pet=1&autoApply=0&lang=en', { 'If-None-Match': etag });
  assert.equal(notMod.status, 304);

  const us = await (await get('/gemini-chan-elements.user.js')).text();
  assert.ok(us.startsWith('// ==UserScript=='));
  assert.ok(us.includes('__AGY_THEME_ASSET_BASE__'));
});

// 6. All-in-One v4.1 Snow + Elemental/Christmas Particles + lang + Catgirl routes
await test('All-in-One v4.1 module, christmas/lang/particles edge params, universal HTML route regex, catgirl WebP & userscript', async () => {
  const mod = await (await get('/antigravity-snow.sgmodule?theme=christmas&particles=christmas&autoApply=0&lang=en')).text();
  assert.ok(mod.includes('sr-loader.js?particles=christmas&theme=christmas&autoApply=0&lang=en'));
  assert.ok(mod.includes('max-size=262144'));
  assertUniversalHtmlRoutePattern(mod);

  const snowRes = await get('/snow.min.js?theme=christmas&particles=christmas&autoApply=0&lang=en');
  assert.equal(snowRes.status, 200);
  const snowText = await snowRes.text();
  assert.ok(snowText.includes('"elementTheme":"christmas"'));
  assert.ok(snowText.includes('"particleStyle":"christmas"'));
  assert.ok(snowText.includes('"agentAutoApply":false'));
  assert.ok(snowText.includes('"lang":"en"'));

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

// 8. Shadowrocket MITM CSP nonce injection, ETag cache-busting, retry, duplicate guard, and non-HTML bypass
await test('Shadowrocket MITM loaders preserve CSP nonce, cache-bust via ETag, retry 3x, prevent duplicates, and skip gRPC/JSON', async () => {
  const elLoader = await (await get('/sr-elements-loader.js?theme=helium&autoApply=0&lang=en')).text();
  const snowLoader = await (await get('/sr-loader.js?theme=christmas&particles=christmas&autoApply=0&lang=en')).text();
  assert.ok(elLoader.includes('tries<3'), 'sr-elements-loader.js must include 3x retry');
  assert.ok(snowLoader.includes('tries<3'), 'sr-loader.js must include 3x retry');

  const htmlWithHeaderNonce = {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'self'; script-src 'nonce-HEADER_NONCE_42' 'strict-dynamic'",
    },
    body: '<!doctype html><html><body><main>App</main></body></html>',
  };

  const outEl = runSrLoader(elLoader, htmlWithHeaderNonce);
  assert.ok(outEl.body.includes('data-agy-sr-elements="1" nonce="HEADER_NONCE_42"'));
  assert.ok(/\/elements\.min\.js\?theme=helium&autoApply=0&lang=en&v=[a-f0-9]{16}/.test(outEl.body));
  assert.equal(JSON.stringify(runSrLoader(elLoader, { ...htmlWithHeaderNonce, body: outEl.body })), '{}');

  const htmlWithInlineNonce = {
    headers: { 'Content-Type': 'text/html' },
    body: '<html><body><script id="base-js" nonce="INLINE_NONCE_99"></script></body></html>',
  };
  const outSnow = runSrLoader(snowLoader, htmlWithInlineNonce);
  assert.ok(outSnow.body.includes('data-agy-sr-snow="1" nonce="INLINE_NONCE_99"'));
  assert.ok(/\/snow\.min\.js\?particles=christmas&theme=christmas&autoApply=0&lang=en&v=[a-f0-9]{16}/.test(outSnow.body));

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

// 9. v4.1 Agent /theme schema parser, Christmas theme, i18n, and Cross-Mode Surface Harmonizer in both userscripts
await test('v4.1 Agent /theme parser, XSS sanitization, Christmas theme, i18n, fade-bar removal, and Cross-Mode Harmonizer work in both userscripts', () => {
  const targets = [
    {
      rel: 'userscript/gemini-chan-elements.user.js',
      key: '__AGY_GEMINI_ELEMENTS_V1__',
      expectedVersion: '2.1.0-beta.4',
      setThemeMethod: 'setTheme',
    },
    {
      rel: 'userscript/antigravity-remote-snow.user.js',
      key: '__AGY_REMOTE_SNOW_FX_V1__',
      expectedVersion: '4.1.0-beta.4',
      setThemeMethod: 'setElementTheme',
    },
  ];

  const validJson = JSON.stringify({
    $agyTheme: 1,
    id: 'Kyoto Matcha!',
    label: 'Kyoto Matcha',
    mode: 'light',
    particles: 'sakura',
    seeds: {
      background: '#f3f7ee',
      foreground: '#1f2d22',
      primary: '#4d7c43',
      sidebar: '#e8f0e1',
      card: '#ffffff',
    },
    palette: {
      brand: '#4d7c43',
      accent: '#84a955',
      secondary: '#d97706',
      spectrum: ['#4d7c43', '#84a955', '#e5a93c'],
    },
    wallpaper: {
      preset: 'none',
      bgEffect: 'sakura',
      chatEffect: 'orbitals',
      opacity: 0.88,
    },
    elementCard: {
      num: '32',
      symbol: 'Mt',
      name: 'MATCHA',
    },
  });

  const fencedJson = '```json\n' + validJson + '\n```';

  const maliciousJson = JSON.stringify({
    $agyTheme: 1,
    id: 'xss-probe',
    label: 'XSS Probe\nLine2',
    mode: 'dark',
    particles: 'javascript:alert(1)',
    seeds: {
      background: 'red; background:url(javascript:alert(1))',
      foreground: 'expression(alert(1))',
      primary: 'url(https://evil.example/x.svg)',
      card: 'rgb(18, 22, 32)',
    },
    palette: {
      brand: '#22d3ee',
      accent: 'rgba(167, 139, 250, 0.9)',
      spectrum: ['red; --hack:1', '#22d3ee'],
    },
    wallpaper: {
      preset: '../../etc/passwd',
      bgEffect: 'exec_shell',
      chatEffect: 'invalid_fx',
      opacity: 99,
    },
  });

  for (const t of targets) {
    const { ctx, win, storage } = createMockDomSandbox();

    // Seed mock Light host nodes (white sidebar, dark text, white gradient fade bar, vibrant button)
    const mockSidebar = win.document.createElement('aside');
    mockSidebar.getBoundingClientRect = () => ({ left: 0, top: 0, right: 260, bottom: 800, width: 260, height: 800 });
    const mockHeading = win.document.createElement('h2');
    mockHeading.textContent = 'Automations';
    mockHeading.getBoundingClientRect = () => ({ left: 300, top: 80, right: 520, bottom: 112, width: 220, height: 32 });
    const mockVibrantBtn = win.document.createElement('button');
    mockVibrantBtn.getBoundingClientRect = () => ({ left: 300, top: 140, right: 420, bottom: 176, width: 120, height: 36 });
    const mockFadeOverlay = win.document.createElement('div');
    mockFadeOverlay.getBoundingClientRect = () => ({ left: 260, top: 640, right: 1280, bottom: 710, width: 1020, height: 70 });
    const mockStickyBar = win.document.createElement('div');
    mockStickyBar.className = 'sticky top-0 project-group-header';
    mockStickyBar.getBoundingClientRect = () => ({ left: 0, top: 200, right: 1280, bottom: 244, width: 1280, height: 44 });
    const mockNodes = [mockSidebar, mockHeading, mockVibrantBtn, mockFadeOverlay, mockStickyBar];
    win.document.body.querySelectorAll = () => mockNodes;
    win.getComputedStyle = (el) => {
      if (el === mockSidebar) {
        return { backgroundColor: 'rgb(255, 255, 255)', color: 'rgb(18, 20, 26)', borderTopWidth: '1px', borderTopColor: 'rgb(228, 232, 240)' };
      }
      if (el === mockHeading) {
        return { backgroundColor: 'rgba(0, 0, 0, 0)', color: 'rgb(15, 18, 24)', borderTopWidth: '0px' };
      }
      if (el === mockVibrantBtn) {
        return { backgroundColor: 'rgb(59, 113, 220)', color: 'rgb(255, 255, 255)', borderTopWidth: '0px' };
      }
      if (el === mockFadeOverlay) {
        return {
          backgroundColor: 'rgba(0, 0, 0, 0)',
          backgroundImage: 'linear-gradient(to top, rgb(255, 255, 255), rgba(255, 255, 255, 0))',
          pointerEvents: 'none',
          color: 'rgb(18, 20, 26)',
          borderTopWidth: '0px',
        };
      }
      if (el === mockStickyBar) {
        return {
          backgroundColor: 'rgb(10, 10, 14)',
          position: 'sticky',
          color: 'rgb(240, 242, 248)',
          borderTopWidth: '0px',
        };
      }
      return { backgroundColor: 'rgb(255, 255, 255)', color: 'rgb(18, 20, 26)', borderTopLeftRadius: '16px', borderTopWidth: '0px' };
    };

    const code = fs.readFileSync(path.join(rootDir, t.rel), 'utf8');
    assert.ok(code.includes('max-width: none !important;'), `${t.rel} must set max-width: none !important on backdrop img to defeat Tailwind img clamp`);
    vm.runInContext(code, ctx, { filename: t.rel });

    const api = win[t.key];
    assert.ok(api, `${t.rel} should expose window.${t.key}`);
    assert.equal(api.version, t.expectedVersion);

    // Non-theme JSON must be rejected
    assert.equal(api.parseAgentTheme('{"hello":"world","count":42}'), null);
    assert.equal(api.parseAgentTheme('not json at all'), null);

    // Valid & fenced JSON should normalize cleanly
    const parsed = api.parseAgentTheme(fencedJson);
    assert.ok(parsed, `${t.rel} should parse fenced $agyTheme JSON`);
    assert.equal(parsed.key, 'custom:kyoto-matcha');
    assert.equal(parsed.mode, 'light');
    assert.equal(parsed.particles, 'sakura');
    assert.equal(parsed.seeds.background, '#f3f7ee');
    assert.equal(parsed.wallpapers.bgEffect, 'sakura');
    assert.equal(parsed.wallpapers.chatEffect, 'orbitals');
    assert.ok(parsed.palette.cardGlass.startsWith('rgba('));

    // Malicious CSS/XSS payloads must be stripped and replaced with safe defaults
    const safe = api.parseAgentTheme(maliciousJson);
    assert.ok(safe, `${t.rel} should sanitize malicious $agyTheme JSON safely`);
    assert.equal(safe.seeds.background.includes('url('), false);
    assert.equal(safe.seeds.background.includes(';'), false);
    assert.equal(safe.seeds.foreground.includes('expression'), false);
    assert.equal(safe.seeds.primary.includes('http'), false);
    assert.equal(safe.seeds.card, 'rgb(18, 22, 32)');
    assert.equal(safe.palette.brand, '#22d3ee');
    assert.equal(safe.palette.spectrum.includes('--hack'), false);
    assert.equal(safe.wallpapers.preset, 'none');
    assert.equal(safe.wallpapers.bgEffect, 'aurora');
    assert.equal(safe.wallpapers.chatEffect, 'orbitals');
    assert.equal(safe.wallpapers.homeOpacity, 1);
    assert.equal(safe.particles, 'auto');
    assert.equal(safe.label.includes('\n'), false);

    // Built-in Christmas theme + bilingual switcher + Cross-Mode Harmonizer + Fade Gradient + Sticky Row Glass
    api[t.setThemeMethod]('christmas');
    assert.equal(win.document.documentElement.getAttribute('data-agy-element'), 'christmas');
    assert.equal(win.document.documentElement.getAttribute('data-agy-element-mode'), 'dark');
    assert.equal(mockSidebar.getAttribute('data-agy-el-surface'), 'sidebar', `${t.rel} should harmonize white sidebar under dark Christmas theme`);
    assert.equal(mockHeading.getAttribute('data-agy-el-ink'), 'primary', `${t.rel} should rescue dark text under dark Christmas theme`);
    assert.equal(mockVibrantBtn.getAttribute('data-agy-el-surface'), null, `${t.rel} must preserve vibrant accent button background`);
    assert.equal(mockFadeOverlay.getAttribute('data-agy-el-surface'), 'fade', `${t.rel} must neutralize opaque white scroll-edge gradient bars`);
    assert.equal(mockStickyBar.getAttribute('data-agy-el-surface'), 'row-glass', `${t.rel} must soften opaque sticky/project headers into translucent row-glass`);

    api.setLang('en');
    assert.equal(api.getLang(), 'en');
    api.setLang('zh');
    assert.equal(api.getLang(), 'zh');

    // Applying custom theme persists into shared localStorage library
    assert.equal(api.applyAgentThemeJson(validJson), true);
    assert.equal(api.listCustomThemes().length, 1);
    assert.ok(storage.get('agy_custom_agent_themes_v1'));

    // Cleanup on destroy removes all harmonized surface/ink/border tags
    api.destroy();
    assert.equal(mockSidebar.getAttribute('data-agy-el-surface'), null);
    assert.equal(mockHeading.getAttribute('data-agy-el-ink'), null);
    assert.equal(mockFadeOverlay.getAttribute('data-agy-el-surface'), null);
  }
});

// 10. Optional live upstream SVG proxy test (enabled unless OFFLINE=1)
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
