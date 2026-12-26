import {
  CATGIRL_ETAG,
  CATGIRL_SHEET_B64,
  ELEMENTS_ETAG,
  ELEMENTS_MIN_JS,
  ELEMENTS_MODULE_INLINE_TEMPLATE,
  ELEMENTS_MODULE_LOADER_TEMPLATE,
  ELEMENTS_USERSCRIPT_HEADER,
  MODULE_INLINE_TEMPLATE,
  MODULE_LOADER_TEMPLATE,
  SNOW_ETAG,
  SNOW_MIN_JS,
  SR_ELEMENTS_INLINE_PREFIX,
  SR_ELEMENTS_INLINE_SUFFIX,
  SR_ELEMENTS_LOADER_TEMPLATE,
  SR_INLINE_PREFIX,
  SR_INLINE_SUFFIX,
  SR_LOADER_TEMPLATE,
  USERSCRIPT_HEADER,
} from './generated-assets.js';
import { buildStudioHtml } from './studio-html.js';

let cachedCatgirlBytes = null;
function getCatgirlBytes() {
  if (!cachedCatgirlBytes) {
    const bin = atob(CATGIRL_SHEET_B64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    cachedCatgirlBytes = out;
  }
  return cachedCatgirlBytes;
}

const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/12202106/antigravity-snow-pwa';
const UPSTREAM_REF = '0039286';
const THEME_UPSTREAM_SHA = 'fad15d41dc73d6e315b0587d6baaf5e14ee1464c';
const THEME_UPSTREAM_BASE = `https://raw.githubusercontent.com/OrangeOrcaDraws/gemini-chan-theme/${THEME_UPSTREAM_SHA}/assets`;

const ALLOWED_THEME_ASSETS = new Set([
  'home-carbon.svg',
  'chat-carbon.svg',
  'chatcol-carbon.svg',
  'home-neon.svg',
  'chat-neon.svg',
  'chatcol-neon.svg',
  'home-helium.svg',
  'chat-helium.svg',
  'chatcol-helium.svg',
]);

let cachedSnowMinJs = '';
let cachedElementsMinJs = '';

async function getSnowMinJs(origin) {
  if (SNOW_MIN_JS) return SNOW_MIN_JS;
  if (cachedSnowMinJs) return cachedSnowMinJs;
  const cache = typeof caches !== 'undefined' && caches.default ? caches.default : null;
  const cacheKey = new Request(origin + '/__upstream/snow.min.js?v=' + SNOW_ETAG.slice(1, -1));
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) {
      cachedSnowMinJs = await hit.text();
      return cachedSnowMinJs;
    }
  }
  const upstream = await fetch(`${GITHUB_RAW_BASE}/${UPSTREAM_REF}/public/snow.min.js`, {
    cf: { cacheEverything: true, cacheTtl: 604800 },
  });
  if (!upstream.ok) return '';
  const text = await upstream.text();
  cachedSnowMinJs = text;
  if (cache) {
    try {
      await cache.put(
        cacheKey,
        new Response(text, {
          headers: {
            'Content-Type': 'application/javascript; charset=utf-8',
            'Cache-Control': 'public, max-age=604800, immutable',
          },
        })
      );
    } catch (_) {}
  }
  return text;
}

async function getElementsMinJs(origin) {
  if (ELEMENTS_MIN_JS) return ELEMENTS_MIN_JS;
  if (cachedElementsMinJs) return cachedElementsMinJs;
  const cache = typeof caches !== 'undefined' && caches.default ? caches.default : null;
  const cacheKey = new Request(origin + '/__upstream/elements.min.js?v=' + ELEMENTS_ETAG.slice(1, -1));
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) {
      cachedElementsMinJs = await hit.text();
      return cachedElementsMinJs;
    }
  }
  const upstream = await fetch(`${GITHUB_RAW_BASE}/${UPSTREAM_REF}/public/elements.min.js`, {
    cf: { cacheEverything: true, cacheTtl: 604800 },
  });
  if (!upstream.ok) return '';
  const text = await upstream.text();
  cachedElementsMinJs = text;
  if (cache) {
    try {
      await cache.put(
        cacheKey,
        new Response(text, {
          headers: {
            'Content-Type': 'application/javascript; charset=utf-8',
            'Cache-Control': 'public, max-age=604800, immutable',
          },
        })
      );
    } catch (_) {}
  }
  return text;
}

const ALLOWED_ORIGINS = new Set(['https://antigravity.google.com']);

function corsHeaders(request) {
  const reqOrigin = request.headers.get('Origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.has(reqOrigin) ? reqOrigin : 'https://antigravity.google.com';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function parseEdgeDefaults(searchParams) {
  const out = {};
  const depth = Number.parseFloat(searchParams.get('depth') || '');
  if (Number.isFinite(depth) && depth >= 0.6 && depth <= 2.6) out.depthScale = depth;

  const fps = searchParams.get('fps');
  if (fps === '60' || fps === '1' || fps === 'true') out.smooth60fps = true;
  else if (fps === '14' || fps === '0' || fps === 'false') out.smooth60fps = false;

  const frost = searchParams.get('frost');
  if (frost === '0' || frost === 'false') out.frostEnabled = false;
  else if (frost === '1' || frost === 'true') out.frostEnabled = true;

  const snow = searchParams.get('snow');
  if (snow === '0' || snow === 'false') out.snowEnabled = false;
  else if (snow === '1' || snow === 'true') out.snowEnabled = true;

  const puffs = searchParams.get('puffs');
  if (puffs === '0' || puffs === 'false') out.puffsEnabled = false;
  else if (puffs === '1' || puffs === 'true') out.puffsEnabled = true;

  const cat = searchParams.get('cat');
  if (cat === '0' || cat === 'false') out.catEnabled = false;
  else if (cat === '1' || cat === 'true') out.catEnabled = true;

  const catStyle = searchParams.get('catStyle');
  if (catStyle === 'chibi' || catStyle === 'pixel') out.catStyle = catStyle;

  const catSize = searchParams.get('catSize');
  if (catSize === 'sm' || catSize === 'md' || catSize === 'lg') out.catSize = catSize;

  const catRoll = searchParams.get('catRoll');
  if (catRoll === '0' || catRoll === 'false') out.catScrollRoll = false;
  else if (catRoll === '1' || catRoll === 'true') out.catScrollRoll = true;

  const catBubbles = searchParams.get('catBubbles');
  if (catBubbles === '0' || catBubbles === 'false') out.catBubbles = false;
  else if (catBubbles === '1' || catBubbles === 'true') out.catBubbles = true;

  const theme = searchParams.get('theme');
  if (theme === 'carbon' || theme === 'neon' || theme === 'helium' || theme === 'christmas' || theme === 'off') {
    out.elementTheme = theme;
  }

  const wallpaper = searchParams.get('wallpaper');
  if (wallpaper === 'auto' || wallpaper === 'home' || wallpaper === 'chat' || wallpaper === 'off') {
    out.elementWallpaperMode = wallpaper;
  }

  const particles = searchParams.get('particles');
  if (
    particles === 'auto' ||
    particles === 'snow' ||
    particles === 'carbon' ||
    particles === 'neon' ||
    particles === 'helium' ||
    particles === 'sakura' ||
    particles === 'christmas'
  ) {
    out.particleStyle = particles;
  }

  const lang = searchParams.get('lang');
  if (lang === 'auto' || lang === 'zh' || lang === 'en') {
    out.lang = lang;
  }

  const autoApply = searchParams.get('autoApply');
  if (autoApply === '0' || autoApply === 'false') out.agentAutoApply = false;
  else if (autoApply === '1' || autoApply === 'true') out.agentAutoApply = true;

  const cap = Number.parseInt(searchParams.get('cap') || '', 10);
  if (Number.isFinite(cap) && cap >= 16000 && cap <= 2000000) out.fallbackMaxTokens = cap;

  return Object.keys(out).length > 0 ? out : null;
}

function parseElementsEdgeDefaults(searchParams) {
  const out = {};
  const theme = searchParams.get('theme');
  if (theme === 'carbon' || theme === 'neon' || theme === 'helium' || theme === 'christmas' || theme === 'off') {
    out.theme = theme;
  }
  const wallpaper = searchParams.get('wallpaper');
  if (wallpaper === 'auto' || wallpaper === 'home' || wallpaper === 'chat' || wallpaper === 'off') {
    out.wallpaperMode = wallpaper;
  }
  const opacity = Number.parseFloat(searchParams.get('opacity') || '');
  if (Number.isFinite(opacity) && opacity >= 0.35 && opacity <= 1.0) {
    out.wallpaperOpacity = opacity;
  }
  const pet = searchParams.get('pet');
  if (pet === '1' || pet === 'true') out.showMiniPet = true;
  else if (pet === '0' || pet === 'false') out.showMiniPet = false;

  const emblem = searchParams.get('emblem');
  if (emblem === '0' || emblem === 'false') out.showChatColumnEmblem = false;
  else if (emblem === '1' || emblem === 'true') out.showChatColumnEmblem = true;

  const ui = searchParams.get('ui');
  if (ui === '0' || ui === 'false') out.syncUiPalette = false;
  else if (ui === '1' || ui === 'true') out.syncUiPalette = true;

  const autoApply = searchParams.get('autoApply');
  if (autoApply === '0' || autoApply === 'false') out.agentAutoApply = false;
  else if (autoApply === '1' || autoApply === 'true') out.agentAutoApply = true;

  const lang = searchParams.get('lang');
  if (lang === 'auto' || lang === 'zh' || lang === 'en') out.lang = lang;

  return Object.keys(out).length > 0 ? out : null;
}

function sanitizePassthroughQuery(searchParams, allowedKeys) {
  const kept = new URLSearchParams();
  for (const k of allowedKeys) {
    const v = searchParams.get(k);
    if (v !== null && v !== '') kept.set(k, v);
  }
  const s = kept.toString();
  return s ? `?${s}` : '';
}

const SNOW_QUERY_KEYS = [
  'depth',
  'fps',
  'frost',
  'snow',
  'particles',
  'puffs',
  'cat',
  'catStyle',
  'catSize',
  'catRoll',
  'catBubbles',
  'theme',
  'wallpaper',
  'autoApply',
  'lang',
  'cap',
];

const ELEMENTS_QUERY_KEYS = ['theme', 'wallpaper', 'opacity', 'pet', 'emblem', 'ui', 'autoApply', 'lang'];

function buildIndexHtml(origin) {
  const elementsModuleUrl = `${origin}/gemini-elements.sgmodule`;
  const elementsCarbonUrl = `${origin}/gemini-elements.sgmodule?theme=carbon`;
  const elementsNeonUrl = `${origin}/gemini-elements.sgmodule?theme=neon`;
  const elementsHeliumUrl = `${origin}/gemini-elements.sgmodule?theme=helium`;
  const elementsChristmasUrl = `${origin}/gemini-elements.sgmodule?theme=christmas`;
  const elementsInlineUrl = `${origin}/gemini-elements-inline.sgmodule`;
  const elementsUserScriptUrl = `${origin}/gemini-chan-elements.user.js`;
  const srElementsInstallUrl = `shadowrocket://install?module=${encodeURIComponent(elementsModuleUrl)}`;

  const moduleUrl = `${origin}/antigravity-snow.sgmodule`;
  const inlineModuleUrl = `${origin}/antigravity-snow-inline.sgmodule`;
  const loaderUrl = `${origin}/sr-loader.js`;
  const snowUrl = `${origin}/snow.min.js`;
  const userScriptUrl = `${origin}/antigravity-remote-snow.user.js`;
  const srInstallUrl = `shadowrocket://install?module=${encodeURIComponent(moduleUrl)}`;
  const srInlineInstallUrl = `shadowrocket://install?module=${encodeURIComponent(inlineModuleUrl)}`;

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>Antigravity 4.1 Pre-release · Elements + Christmas + Agent /theme</title>
  <style>
    :root { color-scheme: dark light; }
    body {
      margin: 0;
      padding: 24px 16px calc(28px + env(safe-area-inset-bottom, 0px));
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Google Sans Text", system-ui, sans-serif;
      background: #14161d;
      color: #e2e6f0;
      line-height: 1.6;
    }
    @media (prefers-color-scheme: light) {
      body { background: #eef2f7; color: #1d2534; }
      .card { background: #ffffff !important; border-color: #d6dfec !important; }
      code { background: #f1f5f9 !important; color: #0f172a !important; }
      .badge { background: #dbeafe !important; color: #1d4ed8 !important; }
    }
    .wrap { max-width: 720px; margin: 0 auto; }
    h1 { font-size: 21px; margin: 0 0 8px; }
    .sub { opacity: 0.82; font-size: 13.5px; margin-bottom: 18px; }
    .badge {
      display: inline-block;
      font-size: 11.5px;
      padding: 2px 9px;
      border-radius: 999px;
      background: rgba(226, 183, 103, 0.16);
      color: #f2d599;
      margin-right: 6px;
      margin-bottom: 6px;
    }
    .card {
      background: #1b1d26;
      border: 1px solid rgba(226, 192, 125, 0.22);
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 14px;
    }
    .tiles {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin: 12px 0;
    }
    @media (min-width: 560px) {
      .tiles { grid-template-columns: repeat(4, 1fr); }
    }
    .tile {
      display: block;
      text-decoration: none;
      color: inherit;
      padding: 10px 10px 8px;
      border-radius: 10px;
      border: 1px solid rgba(148, 163, 184, 0.24);
      background: rgba(148, 163, 184, 0.08);
    }
    .tile-sym { font-family: ui-monospace, monospace; font-size: 17px; font-weight: 700; display: block; }
    .tile-sub { font-size: 11px; opacity: 0.78; display: block; }
    .tile-bar { height: 3px; border-radius: 99px; margin-top: 6px; }
    .btn {
      display: inline-block;
      padding: 10px 14px;
      border-radius: 10px;
      background: #3d6cd4;
      color: #fff;
      text-decoration: none;
      font-weight: 600;
      font-size: 13.5px;
      margin-right: 8px;
      margin-bottom: 8px;
    }
    .btn-neon { background: #b84967; }
    .btn-sec { background: rgba(148, 163, 184, 0.18); color: inherit; }
    code {
      display: block;
      padding: 9px 11px;
      border-radius: 8px;
      background: #101219;
      color: #93c5fd;
      font-size: 12px;
      word-break: break-all;
      margin-top: 6px;
    }
    ul { padding-left: 20px; margin: 8px 0 0; font-size: 13.5px; }
    li { margin-bottom: 6px; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>✦ Antigravity 4.1 (Pre-release) · 全站跨深浅色 + 🎄 圣诞 + 双语紧凑菜单</h1>
    <div style="margin-bottom: 10px;">
      <span class="badge">v4.1.0-beta.2 Pre-release</span>
      <span class="badge">全站跨深浅色自适应</span>
      <span class="badge">🎄 25 Xm 圣诞主题</span>
      <span class="badge">EN / 中文 双语</span>
      <span class="badge">紧凑标签菜单</span>
      <span class="badge">Shadowrocket ~1.8KB</span>
    </div>
    <div class="sub">全面适配白底黑字 / 黑底白字跨模式切换，覆盖背景、左侧边栏、右侧文件栏、顶部工具栏及 Automations / Plugins / Remote Control 子页；粒子脊与霜花随元素主题切换（非雪模式不再出现白色积雪）；新增北欧松林暖金 🎄 Christmas 圣诞主题与中英双语紧凑分组菜单。</div>
    <div style="margin-bottom: 14px;">
      <a class="btn" href="${origin}/studio" style="background:linear-gradient(105deg,#2d8a5e,#c9383e,#f4c44e);">🎨 打开可视化主题工坊 (/studio) · 试玩 🎄 圣诞主题与 Agent JSON 实验室</a>
    </div>

    <div class="card">
      <strong>1. Gemini-chan Elements + 🎄 Christmas 独立版（轻量无粒子 · 推荐纯主题用户）</strong>
      <div class="tiles">
        <a class="tile" href="shadowrocket://install?module=${encodeURIComponent(elementsCarbonUrl)}">
          <span class="tile-sym">06 C</span>
          <span class="tile-sub">Carbon · 暗色晶钻</span>
          <div class="tile-bar" style="background:linear-gradient(105deg,#5a8dee,#e2b767,#f2d599)"></div>
        </a>
        <a class="tile" href="shadowrocket://install?module=${encodeURIComponent(elementsNeonUrl)}">
          <span class="tile-sym">10 Ne</span>
          <span class="tile-sub">Neon · 640nm 霓虹</span>
          <div class="tile-bar" style="background:linear-gradient(105deg,#9b8aff,#ff626e,#ffa86b)"></div>
        </a>
        <a class="tile" href="shadowrocket://install?module=${encodeURIComponent(elementsHeliumUrl)}">
          <span class="tile-sym">02 He</span>
          <span class="tile-sub">Helium · 浅色冰蓝</span>
          <div class="tile-bar" style="background:linear-gradient(105deg,#42b4e6,#3b71dc,#e4b457)"></div>
        </a>
        <a class="tile" href="shadowrocket://install?module=${encodeURIComponent(elementsChristmasUrl)}">
          <span class="tile-sym">🎄 25 Xm</span>
          <span class="tile-sub">Christmas · 松林暖金</span>
          <div class="tile-bar" style="background:linear-gradient(105deg,#2d8a5e,#f4c44e,#d94348)"></div>
        </a>
      </div>
      <div>
        <a class="btn btn-neon" href="${srElementsInstallUrl}">Shadowrocket 一键安装 Elements</a>
        <a class="btn btn-sec" href="${elementsUserScriptUrl}">安装油猴脚本 (.user.js)</a>
        <a class="btn btn-sec" href="${elementsModuleUrl}">查看 .sgmodule</a>
      </div>
      <code>${elementsModuleUrl}</code>
      <div style="font-size: 12px; opacity: 0.76; margin-top: 8px;">
        支持边缘参数预设：<code>?theme=christmas&amp;lang=en&amp;pet=1&amp;autoApply=1</code> · 内联备用：<a href="${elementsInlineUrl}" style="color:#93c5fd;">gemini-elements-inline.sgmodule</a>
      </div>
    </div>

    <div class="card">
      <strong>2. All-in-One v4.1 旗舰版（全站跨深浅色 + 圣诞/元素主题 + 模式联动粒子 + 6 态猫娘）</strong>
      <div style="margin-top: 10px;">
        <a class="btn" href="${srInstallUrl}">Shadowrocket 一键安装旗舰版</a>
        <a class="btn btn-sec" href="${userScriptUrl}">安装油猴脚本 (.user.js)</a>
        <a class="btn btn-sec" href="${moduleUrl}">查看 .sgmodule</a>
      </div>
      <code>${moduleUrl}</code>
      <div style="font-size: 12.5px; opacity: 0.78; margin-top: 8px;">
        支持全参数预设（例：<code>?theme=christmas&amp;particles=christmas&amp;lang=en&amp;autoApply=1</code>）。已安装旧版模块的用户刷新 PWA 即可自动热更新至 v4.1.0-beta.2！
      </div>
    </div>

    <div class="card">
      <strong>3. 防 Jetsam 杀后台与边缘加速架构</strong>
      <ul>
        <li><strong>Shadowrocket 仅 ~1.8KB</strong>：仅在 HTML 导航路由（含 Automations / Plugins / Remote / Projects）注入极简 nonce 引导脚本，限制 <code>max-size=163840</code>，跳过全部 <code>/_/</code> RPC 流。</li>
        <li><strong>Agent 主题严格白名单沙箱</strong>：只解析合法十六进制/RGBA 色值、透明度与枚举动效名，零原始 CSS/JS/HTML 注入。</li>
        <li><strong>Cloudflare 边缘缓存 2K 动态 SVG</strong>：<code>/themes/*.svg</code> 边缘代理并缓存 7 天（带 CORS + ETag），由 WebKit 独立进程按需拉取，不占代理内存。</li>
      </ul>
      <div style="margin-top: 10px; font-size: 12.5px; opacity: 0.8;">
        <div>极简引导脚本：<code>${loaderUrl}</code></div>
        <div style="margin-top: 6px;">压缩引擎：<code>${snowUrl}</code></div>
        <div style="margin-top: 6px;">内联备用模块：<a href="${srInlineInstallUrl}" style="color:#93c5fd;">一键安装</a><code>${inlineModuleUrl}</code></div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    if (pathname === '/health') {
      const [snowJs, elementsJs] = await Promise.all([getSnowMinJs(url.origin), getElementsMinJs(url.origin)]);
      return Response.json(
        {
          ok: true,
          service: 'antigravity-snow-pwa',
          version: '4.1.0-beta.2',
          themesUpstreamSha: THEME_UPSTREAM_SHA,
          sizes: {
            srLoaderBytes: SR_LOADER_TEMPLATE.length,
            srElementsLoaderBytes: SR_ELEMENTS_LOADER_TEMPLATE.length,
            snowMinBytes: snowJs.length,
            elementsMinBytes: elementsJs.length,
            catgirlSheetBytes: CATGIRL_SHEET_B64 ? Math.floor((CATGIRL_SHEET_B64.length * 3) / 4) : 52728,
            inlineFallbackBytes: SR_INLINE_PREFIX.length + snowJs.length + SR_INLINE_SUFFIX.length,
          },
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // 0A. Edge-cached Gemini-chan Elements animated SVG wallpapers (strict 9-file allowlist)
    if (pathname.startsWith('/themes/')) {
      const assetName = pathname.slice('/themes/'.length);
      if (!ALLOWED_THEME_ASSETS.has(assetName)) {
        return new Response('Theme Asset Not Found', { status: 404 });
      }
      const etag = `"${THEME_UPSTREAM_SHA.slice(0, 12)}-${assetName}"`;
      const headers = {
        ...corsHeaders(request),
        'Content-Type': 'image/svg+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=604800, immutable',
        ETag: etag,
        'X-Content-Type-Options': 'nosniff',
      };
      const inm = (request.headers.get('If-None-Match') || '').replace(/^W\//, '');
      if (inm === etag) {
        return new Response(null, { status: 304, headers });
      }
      const cache = typeof caches !== 'undefined' && caches.default ? caches.default : null;
      const cacheKey = new Request(`${url.origin}/themes/${assetName}?sha=${THEME_UPSTREAM_SHA.slice(0, 12)}`);
      if (cache) {
        const hit = await cache.match(cacheKey);
        if (hit) {
          return new Response(hit.body, { headers });
        }
      }
      const upstream = await fetch(`${THEME_UPSTREAM_BASE}/${assetName}`, {
        cf: { cacheEverything: true, cacheTtl: 604800 },
      });
      if (!upstream.ok) {
        return new Response('Upstream Theme Asset Unavailable', { status: 502 });
      }
      const svgText = await upstream.text();
      const resp = new Response(svgText, { headers });
      if (cache) {
        try {
          await cache.put(cacheKey, resp.clone());
        } catch (_) {}
      }
      return resp;
    }

    // 0B. High-res 6-pose transparent WebP Gemini Catgirl sprite sheet (CORS + immutable ETag)
    if (pathname === '/catgirl-sheet.webp') {
      const headers = {
        ...corsHeaders(request),
        'Content-Type': 'image/webp',
        'Cache-Control': 'public, max-age=604800, immutable',
        ETag: CATGIRL_ETAG,
        'X-Content-Type-Options': 'nosniff',
      };
      const inm = (request.headers.get('If-None-Match') || '').replace(/^W\//, '');
      if (inm === CATGIRL_ETAG) {
        return new Response(null, { status: 304, headers });
      }
      if (CATGIRL_SHEET_B64) {
        return new Response(getCatgirlBytes(), { headers });
      }
      const cache = typeof caches !== 'undefined' && caches.default ? caches.default : null;
      const cacheKey = new Request(url.origin + '/catgirl-sheet.webp?v=' + CATGIRL_ETAG.slice(1, -1));
      if (cache) {
        const hit = await cache.match(cacheKey);
        if (hit) {
          return new Response(hit.body, { headers });
        }
      }
      const upstream = await fetch(`${GITHUB_RAW_BASE}/${UPSTREAM_REF}/assets/catgirl-sheet.webp`, {
        cf: { cacheEverything: true, cacheTtl: 604800 },
      });
      if (!upstream.ok) {
        return new Response('Sprite Not Found', { status: 502 });
      }
      const buf = await upstream.arrayBuffer();
      const resp = new Response(buf, { headers });
      if (cache) {
        try {
          await cache.put(cacheKey, resp.clone());
        } catch (_) {}
      }
      return resp;
    }

    // 1A. Standalone Gemini-chan Elements engine (CORS + ETag + Edge query defaults)
    if (pathname === '/elements.min.js') {
      const edgeDefaults = parseElementsEdgeDefaults(url.searchParams);
      const rawHash = ELEMENTS_ETAG.slice(1, -1);
      const etag = edgeDefaults
        ? `"${rawHash}-${url.searchParams.toString().length}"`
        : ELEMENTS_ETAG;
      const isVersioned = url.searchParams.get('v') === rawHash;

      const baseHeaders = {
        ...corsHeaders(request),
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': isVersioned ? 'public, max-age=86400, immutable' : 'public, max-age=300',
        ETag: etag,
        'X-Content-Type-Options': 'nosniff',
      };

      const inm = (request.headers.get('If-None-Match') || '').replace(/^W\//, '');
      if (inm === etag) {
        return new Response(null, { status: 304, headers: baseHeaders });
      }

      const elementsJs = await getElementsMinJs(url.origin);
      if (!elementsJs) {
        return new Response('Elements Engine Unavailable', { status: 502 });
      }

      const themeBase = `${url.origin}/themes`;
      const sheetUrl = `${url.origin}/catgirl-sheet.webp?v=${CATGIRL_ETAG.slice(1, -1)}`;
      const prefix =
        `window.__AGY_THEME_ASSET_BASE__=${JSON.stringify(themeBase)};` +
        `window.__AGY_CATGIRL_SHEET_URL__=${JSON.stringify(sheetUrl)};` +
        (edgeDefaults ? `window.__AGY_ELEMENTS_EDGE_DEFAULTS__=${JSON.stringify(edgeDefaults)};` : '');
      return new Response(prefix + elementsJs, { headers: baseHeaders });
    }

    // 1B. Standalone Shadowrocket ~1.8KB loader for Gemini-chan Elements
    if (pathname === '/sr-elements-loader.js') {
      const qs = sanitizePassthroughQuery(url.searchParams, ELEMENTS_QUERY_KEYS);
      const ver = `v=${ELEMENTS_ETAG.slice(1, -1)}`;
      const elementsUrl = `${url.origin}/elements.min.js${qs ? `${qs}&${ver}` : `?${ver}`}`;
      const body = SR_ELEMENTS_LOADER_TEMPLATE.replace('__ELEMENTS_URL__', elementsUrl);
      return new Response(body, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=120',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // 1C. Standalone Shadowrocket low-memory module for Gemini-chan Elements
    if (pathname === '/gemini-elements.sgmodule') {
      const qs = sanitizePassthroughQuery(url.searchParams, ELEMENTS_QUERY_KEYS);
      const scriptUrl = `${url.origin}/sr-elements-loader.js${qs}`;
      const body = ELEMENTS_MODULE_LOADER_TEMPLATE.replace('__SCRIPT_URL__', scriptUrl);
      return new Response(body, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // 1D. Standalone inline fallback module & script for Gemini-chan Elements
    if (pathname === '/gemini-elements-inline.sgmodule') {
      const body = ELEMENTS_MODULE_INLINE_TEMPLATE.replace('__ORIGIN__', url.origin);
      return new Response(body, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    if (pathname === '/shadowrocket-elements-inline.min.js') {
      const elementsJs = await getElementsMinJs(url.origin);
      if (!elementsJs) return new Response('Elements Engine Unavailable', { status: 502 });
      const themeBase = `${url.origin}/themes`;
      const sheetUrl = `${url.origin}/catgirl-sheet.webp?v=${CATGIRL_ETAG.slice(1, -1)}`;
      const payload =
        `window.__AGY_THEME_ASSET_BASE__=${JSON.stringify(themeBase)};` +
        `window.__AGY_CATGIRL_SHEET_URL__=${JSON.stringify(sheetUrl)};` +
        elementsJs;
      const inlineJs = SR_ELEMENTS_INLINE_PREFIX + JSON.stringify(payload) + SR_ELEMENTS_INLINE_SUFFIX;
      return new Response(inlineJs, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // 1E. Standalone Safari Userscripts / Tampermonkey userscript for Gemini-chan Elements
    if (pathname === '/gemini-chan-elements.user.js' || pathname === '/gemini-elements.user.js') {
      const elementsJs = await getElementsMinJs(url.origin);
      if (!elementsJs) return new Response('Elements Engine Unavailable', { status: 502 });
      const themeBase = `${url.origin}/themes`;
      const sheetUrl = `${url.origin}/catgirl-sheet.webp?v=${CATGIRL_ETAG.slice(1, -1)}`;
      const prefix =
        `window.__AGY_THEME_ASSET_BASE__=${JSON.stringify(themeBase)};` +
        `window.__AGY_CATGIRL_SHEET_URL__=${JSON.stringify(sheetUrl)};`;
      return new Response(`${ELEMENTS_USERSCRIPT_HEADER}\n${prefix}\n${elementsJs}`, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // 2. Minified All-in-One v4.0 (Elements + Snow + Catgirl) engine with CORS + ETag + Edge query defaults
    if (pathname === '/snow.min.js') {
      const edgeDefaults = parseEdgeDefaults(url.searchParams);
      const rawHash = SNOW_ETAG.slice(1, -1);
      const etag = edgeDefaults
        ? `"${rawHash}-${url.searchParams.toString().length}"`
        : SNOW_ETAG;
      const isVersioned = url.searchParams.get('v') === rawHash;

      const baseHeaders = {
        ...corsHeaders(request),
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': isVersioned ? 'public, max-age=86400, immutable' : 'public, max-age=300',
        ETag: etag,
        'X-Content-Type-Options': 'nosniff',
      };

      const inm = (request.headers.get('If-None-Match') || '').replace(/^W\//, '');
      if (inm === etag) {
        return new Response(null, { status: 304, headers: baseHeaders });
      }

      const snowJs = await getSnowMinJs(url.origin);
      if (!snowJs) {
        return new Response('Engine Unavailable', { status: 502 });
      }

      const themeBase = `${url.origin}/themes`;
      const sheetUrl = `${url.origin}/catgirl-sheet.webp?v=${CATGIRL_ETAG.slice(1, -1)}`;
      const prefix =
        `window.__AGY_THEME_ASSET_BASE__=${JSON.stringify(themeBase)};` +
        `window.__AGY_CATGIRL_SHEET_URL__=${JSON.stringify(sheetUrl)};` +
        (edgeDefaults ? `window.__AGY_SNOW_EDGE_DEFAULTS__=${JSON.stringify(edgeDefaults)};` : '');
      return new Response(prefix + snowJs, { headers: baseHeaders });
    }

    // 3. Ultra-light ~1.8KB Shadowrocket loader (All-in-One v4.0)
    if (pathname === '/sr-loader.js' || pathname === '/shadowrocket-inject.js') {
      const qs = sanitizePassthroughQuery(url.searchParams, SNOW_QUERY_KEYS);
      const ver = `v=${SNOW_ETAG.slice(1, -1)}`;
      const snowUrl = `${url.origin}/snow.min.js${qs ? `${qs}&${ver}` : `?${ver}`}`;
      const body = SR_LOADER_TEMPLATE.replace('__SNOW_URL__', snowUrl);
      return new Response(body, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=120',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // 4. One-click Shadowrocket low-memory module (All-in-One v3.0)
    if (pathname === '/antigravity-snow.sgmodule') {
      const qs = sanitizePassthroughQuery(url.searchParams, SNOW_QUERY_KEYS);
      const scriptUrl = `${url.origin}/sr-loader.js${qs}`;
      const body = MODULE_LOADER_TEMPLATE.replace('__SCRIPT_URL__', scriptUrl);
      return new Response(body, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // 5. Minified inline fallback module & script (All-in-One v3.0)
    if (pathname === '/antigravity-snow-inline.sgmodule') {
      const body = MODULE_INLINE_TEMPLATE.replace('__ORIGIN__', url.origin);
      return new Response(body, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    if (pathname === '/shadowrocket-inline.min.js') {
      const snowJs = await getSnowMinJs(url.origin);
      if (!snowJs) return new Response('Engine Unavailable', { status: 502 });
      const themeBase = `${url.origin}/themes`;
      const sheetUrl = `${url.origin}/catgirl-sheet.webp?v=${CATGIRL_ETAG.slice(1, -1)}`;
      const payload =
        `window.__AGY_THEME_ASSET_BASE__=${JSON.stringify(themeBase)};` +
        `window.__AGY_CATGIRL_SHEET_URL__=${JSON.stringify(sheetUrl)};` +
        snowJs;
      const inlineJs = SR_INLINE_PREFIX + JSON.stringify(payload) + SR_INLINE_SUFFIX;
      return new Response(inlineJs, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // 6. Safari Userscripts / Tampermonkey userscript (All-in-One v3.0)
    if (pathname === '/antigravity-remote-snow.user.js') {
      const snowJs = await getSnowMinJs(url.origin);
      if (!snowJs) return new Response('Engine Unavailable', { status: 502 });
      const themeBase = `${url.origin}/themes`;
      const sheetUrl = `${url.origin}/catgirl-sheet.webp?v=${CATGIRL_ETAG.slice(1, -1)}`;
      const prefix =
        `window.__AGY_THEME_ASSET_BASE__=${JSON.stringify(themeBase)};` +
        `window.__AGY_CATGIRL_SHEET_URL__=${JSON.stringify(sheetUrl)};`;
      return new Response(`${USERSCRIPT_HEADER}\n${prefix}\n${snowJs}`, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    if (pathname === '/studio' || pathname === '/studio/') {
      return new Response(buildStudioHtml(url.origin), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    if (pathname === '/' || pathname === '/index.html') {
      return new Response(buildIndexHtml(url.origin), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    return new Response('Not Found', { status: 404 });
  },
};
