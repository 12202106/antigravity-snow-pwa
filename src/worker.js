import {
  CATGIRL_ETAG,
  CATGIRL_SHEET_B64,
  MODULE_INLINE_TEMPLATE,
  MODULE_LOADER_TEMPLATE,
  SNOW_ETAG,
  SNOW_MIN_JS,
  SR_INLINE_PREFIX,
  SR_INLINE_SUFFIX,
  SR_LOADER_TEMPLATE,
  USERSCRIPT_HEADER,
} from './generated-assets.js';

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
const UPSTREAM_REF = '8eabd1d';
let cachedSnowMinJs = '';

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

  const cap = Number.parseInt(searchParams.get('cap') || '', 10);
  if (Number.isFinite(cap) && cap >= 16000 && cap <= 2000000) out.fallbackMaxTokens = cap;

  return Object.keys(out).length > 0 ? out : null;
}

function sanitizePassthroughQuery(searchParams) {
  const allowed = ['depth', 'fps', 'frost', 'snow', 'puffs', 'cat', 'catStyle', 'catSize', 'catRoll', 'catBubbles', 'cap'];
  const kept = new URLSearchParams();
  for (const k of allowed) {
    const v = searchParams.get(k);
    if (v !== null && v !== '') kept.set(k, v);
  }
  const s = kept.toString();
  return s ? `?${s}` : '';
}

function buildIndexHtml(origin) {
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
  <title>Antigravity 2.0 Snow &amp; Gemini Catgirl · Shadowrocket 极低内存版</title>
  <style>
    :root { color-scheme: dark light; }
    body {
      margin: 0;
      padding: 24px 16px calc(28px + env(safe-area-inset-bottom, 0px));
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Google Sans Text", system-ui, sans-serif;
      background: #0f1117;
      color: #e5e7eb;
      line-height: 1.6;
    }
    @media (prefers-color-scheme: light) {
      body { background: #f8fafc; color: #0f172a; }
      .card { background: #ffffff !important; border-color: #e2e8f0 !important; }
      code { background: #f1f5f9 !important; color: #0f172a !important; }
      .badge { background: #dbeafe !important; color: #1d4ed8 !important; }
    }
    .wrap { max-width: 680px; margin: 0 auto; }
    h1 { font-size: 21px; margin: 0 0 8px; }
    .sub { opacity: 0.8; font-size: 13.5px; margin-bottom: 18px; }
    .badge {
      display: inline-block;
      font-size: 11.5px;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(96, 165, 250, 0.2);
      color: #93c5fd;
      margin-right: 6px;
      margin-bottom: 6px;
    }
    .card {
      background: #171a23;
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 14px;
    }
    .btn {
      display: inline-block;
      padding: 10px 14px;
      border-radius: 10px;
      background: #3b82f6;
      color: #fff;
      text-decoration: none;
      font-weight: 600;
      font-size: 14px;
      margin-right: 8px;
      margin-bottom: 8px;
    }
    .btn-sec { background: rgba(148, 163, 184, 0.18); color: inherit; }
    code {
      display: block;
      padding: 9px 11px;
      border-radius: 8px;
      background: #0b0d12;
      color: #93c5fd;
      font-size: 12px;
      word-break: break-all;
      margin-top: 6px;
    }
    ul, ol { padding-left: 20px; margin: 8px 0 0; font-size: 13.5px; }
    li { margin-bottom: 6px; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>❄️ Antigravity 2.0 Snow &amp; Gemini Catgirl (iOS PWA)</h1>
    <div style="margin-bottom: 10px;">
      <span class="badge">v2.1 高清 6 态立绘猫娘</span>
      <span class="badge">滑屏/对话实时翻滚</span>
      <span class="badge">Shadowrocket 仅 ~1.8KB</span>
      <span class="badge">防 Jetsam 杀后台</span>
      <span class="badge">零 CSP 剥离</span>
    </div>
    <div class="sub">Cloudflare Workers 负责托管与边缘处理压缩引擎与高清 WebP 猫娘立绘；Shadowrocket 仅在 HTML 导航时注入极简 nonce 引导标签，不缓冲 RPC 流、不反代 Google 流量。</div>

    <div class="card">
      <strong>1. 推荐：一键安装 Shadowrocket 极低内存模块</strong>
      <div style="margin-top: 10px;">
        <a class="btn" href="${srInstallUrl}">在 Shadowrocket 中安装模块</a>
        <a class="btn btn-sec" href="${moduleUrl}">查看 .sgmodule</a>
      </div>
      <code>${moduleUrl}</code>
      <div style="font-size: 12.5px; opacity: 0.78; margin-top: 8px;">
        支持边缘参数预设（例：<code>?depth=1.6&amp;catSize=lg&amp;fps=60</code>）。已安装旧版模块的用户直接刷新 PWA 即可自动热更新至 v2.1！
      </div>
    </div>

    <div class="card">
      <strong>2. 为什么不会撑爆 Shadowrocket 50MB 后台内存</strong>
      <ul>
        <li><strong>仅 ~1.8KB 引导脚本</strong>：Shadowrocket 不加载、不缓存完整引擎，只拼接 ~480 字节引导代码。</li>
        <li><strong>精准路由正则</strong>：仅匹配 <code>/</code>、<code>/r/*</code>、<code>/remote*</code> 等 HTML 导航路径，跳过所有 <code>/_/</code> gRPC 流与静态资源，JS 引擎平时零唤醒。</li>
        <li><strong>160KB 缓冲封顶</strong>：<code>max-size=163840</code>（线上 HTML 约 90KB），杜绝大响应体吃光 NEPacketTunnelProvider 内存。</li>
        <li><strong>WebKit 独立进程拉取</strong>：PWA 进程直连 Cloudflare 拉取 <code>snow.min.js</code> 与 <code>catgirl-sheet.webp</code>（支持 ETag + 磁盘缓存），内存算在 WebKit 而非代理进程。</li>
      </ul>
    </div>

    <div class="card">
      <strong>3. 备用与浏览器端点</strong>
      <div style="margin-top: 8px; font-size: 13px;">
        <div>极简引导脚本（~1.8KB）：<code>${loaderUrl}</code></div>
        <div style="margin-top: 8px;">压缩引擎（雪花 + Gemini 猫娘，带 CORS &amp; ETag）：<code>${snowUrl}</code></div>
        <div style="margin-top: 8px;">内联压缩备用模块（仅 Safari 无法直连 CF 时用）：<a href="${srInlineInstallUrl}" style="color:#60a5fa;">一键安装备用版</a><code>${inlineModuleUrl}</code></div>
        <div style="margin-top: 8px;">Safari Userscripts / 油猴版：<code>${userScriptUrl}</code></div>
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
      const snowJs = await getSnowMinJs(url.origin);
      return Response.json(
        {
          ok: true,
          service: 'antigravity-snow-pwa',
          version: '2.3.0',
          sizes: {
            srLoaderBytes: SR_LOADER_TEMPLATE.length,
            snowMinBytes: snowJs.length,
            catgirlSheetBytes: CATGIRL_SHEET_B64 ? Math.floor((CATGIRL_SHEET_B64.length * 3) / 4) : 52728,
            inlineFallbackBytes: SR_INLINE_PREFIX.length + snowJs.length + SR_INLINE_SUFFIX.length,
          },
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // 0. High-res 6-pose transparent WebP Gemini Catgirl sprite sheet (CORS + immutable ETag)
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

    // 1. Minified snow + catgirl engine with CORS + ETag + Edge query defaults
    if (pathname === '/snow.min.js') {
      const edgeDefaults = parseEdgeDefaults(url.searchParams);
      const etag = edgeDefaults
        ? `"${SNOW_ETAG.slice(1, -1)}-${url.searchParams.toString().length}"`
        : SNOW_ETAG;

      const baseHeaders = {
        ...corsHeaders(request),
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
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

      const sheetUrl = `${url.origin}/catgirl-sheet.webp?v=${CATGIRL_ETAG.slice(1, -1)}`;
      const prefix =
        `window.__AGY_CATGIRL_SHEET_URL__=${JSON.stringify(sheetUrl)};` +
        (edgeDefaults ? `window.__AGY_SNOW_EDGE_DEFAULTS__=${JSON.stringify(edgeDefaults)};` : '');
      return new Response(prefix + snowJs, { headers: baseHeaders });
    }

    // 2. Ultra-light ~1.7KB Shadowrocket loader (dynamically bound to this Worker's /snow.min.js)
    if (pathname === '/sr-loader.js' || pathname === '/shadowrocket-inject.js') {
      const qs = sanitizePassthroughQuery(url.searchParams);
      const snowUrl = `${url.origin}/snow.min.js${qs}`;
      const body = SR_LOADER_TEMPLATE.replace('__SNOW_URL__', snowUrl);
      return new Response(body, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // 3. One-click Shadowrocket low-memory module
    if (pathname === '/antigravity-snow.sgmodule') {
      const qs = sanitizePassthroughQuery(url.searchParams);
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

    // 4. Minified inline fallback module & script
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
      const inlineJs = SR_INLINE_PREFIX + JSON.stringify(snowJs) + SR_INLINE_SUFFIX;
      return new Response(inlineJs, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // 5. Safari Userscripts / Tampermonkey userscript
    if (pathname === '/antigravity-remote-snow.user.js') {
      const snowJs = await getSnowMinJs(url.origin);
      if (!snowJs) return new Response('Engine Unavailable', { status: 502 });
      return new Response(`${USERSCRIPT_HEADER}\n${snowJs}`, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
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
