import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { minify } from 'terser';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const sourceScriptPath = path.join(rootDir, 'userscript', 'antigravity-remote-snow.user.js');
const elementsScriptPath = path.join(rootDir, 'userscript', 'gemini-chan-elements.user.js');
const publicDir = path.join(rootDir, 'public');
const srcDir = path.join(rootDir, 'src');

fs.mkdirSync(publicDir, { recursive: true });
fs.mkdirSync(srcDir, { recursive: true });

async function buildUserscriptBundle(filePath) {
  const fullSource = fs.readFileSync(filePath, 'utf8');
  const headerMatch = fullSource.match(/^(\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==)/);
  const header = headerMatch ? headerMatch[1] : '';
  const rawBody = fullSource.replace(/^\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==\s*/, '').trim();

  const minRes = await minify(rawBody, {
    compress: { ecma: 2020, passes: 2, drop_console: false },
    mangle: { toplevel: false },
    format: { comments: false, ascii_only: false },
  });

  if (!minRes.code) throw new Error(`Terser minification failed for ${path.basename(filePath)}`);

  const minJs = minRes.code.replace(/<\/script/gi, '<\\/script');
  const etag = '"' + crypto.createHash('sha256').update(minJs).digest('hex').slice(0, 16) + '"';
  return { fullSource, header, minJs, etag };
}

function makeSrLoaderTemplate(markerAttr, loadingFlag, policyName, urlToken) {
  return `(function(){if(typeof $response==="undefined"||!$response||typeof $response.body!=="string")return $done({});var h=$response.headers||{},ct="",csps=[];for(var k in h){if(!Object.prototype.hasOwnProperty.call(h,k))continue;var l=String(k).toLowerCase(),v=h[k];if(l==="content-type")ct=Array.isArray(v)?v.join(";"):String(v||"");else if(l==="content-security-policy"){if(Array.isArray(v))for(var i=0;i<v.length;i++)csps.push(String(v[i]));else if(v)csps.push(String(v))}}if(ct.toLowerCase().indexOf("text/html")===-1)return $done({});var b=$response.body;if(!b||b.indexOf(${JSON.stringify(markerAttr)})!==-1)return $done({});var n="";for(var j=0;j<csps.length;j++){var m=csps[j].match(/script-src[^;]*'nonce-([^'\\s]+)'/i);if(m&&m[1]){n=m[1];break}}if(!n){var m2=b.match(/<script[^>]*id=["']base-js["'][^>]*nonce=["']([^"']+)["']/i)||b.match(/<script[^>]*nonce=["']([^"']+)["']/i);if(m2&&m2[1])n=m2[1]}var sn=n.replace(/[^A-Za-z0-9+/=_-]/g,""),u=${JSON.stringify(urlToken)};var boot='(function(){if(window.${loadingFlag})return;window.${loadingFlag}=1;fetch('+JSON.stringify(u)+',{mode:"cors",credentials:"omit"}).then(function(r){return r.ok?r.text():""}).then(function(c){if(!c)return;var s=document.createElement("script");'+(sn?'s.setAttribute("nonce",'+JSON.stringify(sn)+');s.nonce='+JSON.stringify(sn)+';':'')+'var t=window.trustedTypes,p=null;if(t&&t.createPolicy){try{p=t.createPolicy(${JSON.stringify(policyName)},{createScript:function(x){return x}})}catch(e){}}s.text=p?p.createScript(c):c;(document.head||document.documentElement).appendChild(s)}).catch(function(){window.${loadingFlag}=0})})();';var tag='<script ${markerAttr}="1"'+(sn?' nonce="'+sn+'"':'')+'>'+boot+'<\\/script>';var out=/<\\/body>/i.test(b)?b.replace(/<\\/body>/i,function(x){return tag+x}):b+tag;$done({body:out})})();`;
}

function makeSrInlineWrapper(markerAttr) {
  const prefix = `(function(){if(typeof $response==="undefined"||!$response||typeof $response.body!=="string")return $done({});var h=$response.headers||{},ct="",csps=[];for(var k in h){if(!Object.prototype.hasOwnProperty.call(h,k))continue;var l=String(k).toLowerCase(),v=h[k];if(l==="content-type")ct=Array.isArray(v)?v.join(";"):String(v||"");else if(l==="content-security-policy"){if(Array.isArray(v))for(var i=0;i<v.length;i++)csps.push(String(v[i]));else if(v)csps.push(String(v))}}if(ct.toLowerCase().indexOf("text/html")===-1)return $done({});var b=$response.body;if(!b||b.indexOf(${JSON.stringify(markerAttr)})!==-1)return $done({});var n="";for(var j=0;j<csps.length;j++){var m=csps[j].match(/script-src[^;]*'nonce-([^'\\s]+)'/i);if(m&&m[1]){n=m[1];break}}if(!n){var m2=b.match(/<script[^>]*id=["']base-js["'][^>]*nonce=["']([^"']+)["']/i)||b.match(/<script[^>]*nonce=["']([^"']+)["']/i);if(m2&&m2[1])n=m2[1]}var sn=n.replace(/[^A-Za-z0-9+/=_-]/g,"");var payload=`;
  const suffix = `;var tag='<script ${markerAttr}="1"'+(sn?' nonce="'+sn+'"':'')+'>'+payload+'<\\/script>';var out=/<\\/body>/i.test(b)?b.replace(/<\\/body>/i,function(x){return tag+x}):b+tag;$done({body:out})})();`;
  return { prefix, suffix };
}

const snowBundle = await buildUserscriptBundle(sourceScriptPath);
const elementsBundle = await buildUserscriptBundle(elementsScriptPath);

const catgirlWebpPath = path.join(rootDir, 'assets', 'catgirl-sheet.webp');
const catgirlWebpBuf = fs.readFileSync(catgirlWebpPath);
const catgirlSheetB64 = catgirlWebpBuf.toString('base64');
const catgirlEtag = '"' + crypto.createHash('sha256').update(catgirlWebpBuf).digest('hex').slice(0, 16) + '"';

const srLoaderTemplate = makeSrLoaderTemplate('data-agy-sr-snow', '__AGY_SNOW_LOADING__', 'agySnowFx', '__SNOW_URL__');
const srElementsLoaderTemplate = makeSrLoaderTemplate(
  'data-agy-sr-elements',
  '__AGY_ELEMENTS_LOADING__',
  'agyElementsTheme',
  '__ELEMENTS_URL__'
);

const { prefix: srInlinePrefix, suffix: srInlineSuffix } = makeSrInlineWrapper('data-agy-sr-snow');
const { prefix: srElementsInlinePrefix, suffix: srElementsInlineSuffix } = makeSrInlineWrapper('data-agy-sr-elements');

const moduleLoaderTemplate = `#!name=Antigravity 4.1 Agent /theme, Elements, Christmas & Catgirl (iOS PWA · 极低内存版)
#!desc=v4.1 Pre-release：全站跨深浅色自适应（背景/侧边栏/右侧文件栏/工具栏/Automations/Plugins/Remote Control）+ 新增 🎄 Christmas 圣诞主题 + 中英双语 + 紧凑三标签菜单 + 模式联动粒子脊 + Agent /theme 自动投用 + 6 态猫娘；Shadowrocket 仅运行 ~1.8KB 引导脚本并限制 HTML 路由与 160KB 上限，防杀后台。
#!system=ios

[Script]
Antigravity-Snow-PWA = type=http-response,pattern=^https:\\/\\/antigravity\\.google\\.com\\/($|\\?|r\\/|remote\\b|c\\/|p\\/|projects?\\b|automations?\\b|plugins?\\b|settings?\\b),requires-body=1,max-size=163840,timeout=5,script-path=__SCRIPT_URL__

[MITM]
hostname = %APPEND% antigravity.google.com
`;

const moduleInlineTemplate = `#!name=Antigravity 4.1 Agent /theme, Elements, Christmas & Catgirl (iOS PWA · 内联压缩备用版)
#!desc=v4.1 Pre-release 内联注入备用版本（仅当 Safari 无法直连 Cloudflare 时使用）；仍限制仅匹配 HTML 导航路由与 160KB 缓冲。
#!system=ios

[Script]
Antigravity-Snow-PWA-Inline = type=http-response,pattern=^https:\\/\\/antigravity\\.google\\.com\\/($|\\?|r\\/|remote\\b|c\\/|p\\/|projects?\\b|automations?\\b|plugins?\\b|settings?\\b),requires-body=1,max-size=163840,timeout=8,script-path=__ORIGIN__/shadowrocket-inline.min.js

[MITM]
hostname = %APPEND% antigravity.google.com
`;

const elementsModuleLoaderTemplate = `#!name=Gemini-chan Elements 2.1 + Christmas & Agent /theme (iOS PWA 极低内存版)
#!desc=v4.1 Pre-release：Carbon/Neon/Helium + 🎄 Christmas 圣诞主题 + 全站跨深浅色自适应 + 中英双语紧凑双标签菜单 + Agent /theme 自动投用；Shadowrocket 仅运行 ~1.8KB 引导脚本，防杀后台。
#!system=ios

[Script]
Antigravity-Gemini-Elements = type=http-response,pattern=^https:\\/\\/antigravity\\.google\\.com\\/($|\\?|r\\/|remote\\b|c\\/|p\\/|projects?\\b|automations?\\b|plugins?\\b|settings?\\b),requires-body=1,max-size=163840,timeout=5,script-path=__SCRIPT_URL__

[MITM]
hostname = %APPEND% antigravity.google.com
`;

const elementsModuleInlineTemplate = `#!name=Gemini-chan Elements 2.1 + Christmas & Agent /theme (内联压缩备用版)
#!desc=Gemini-chan Elements 独立主题 + Christmas + Agent /theme 内联备用版（仅当 Safari 无法直连 Cloudflare 时使用），保留原站全部 CSP 与认证头。
#!system=ios

[Script]
Antigravity-Gemini-Elements-Inline = type=http-response,pattern=^https:\\/\\/antigravity\\.google\\.com\\/($|\\?|r\\/|remote\\b|c\\/|p\\/|projects?\\b|automations?\\b|plugins?\\b|settings?\\b),requires-body=1,max-size=163840,timeout=8,script-path=__ORIGIN__/shadowrocket-elements-inline.min.js

[MITM]
hostname = %APPEND% antigravity.google.com
`;

const srInlineMinJs = srInlinePrefix + JSON.stringify(snowBundle.minJs) + srInlineSuffix;
const srElementsInlineMinJs = srElementsInlinePrefix + JSON.stringify(elementsBundle.minJs) + srElementsInlineSuffix;

// Public artifacts (All-in-One v4.1.0-beta.1)
fs.writeFileSync(path.join(publicDir, 'antigravity-remote-snow.user.js'), snowBundle.fullSource, 'utf8');
fs.writeFileSync(path.join(publicDir, 'snow.min.js'), snowBundle.minJs, 'utf8');
fs.writeFileSync(path.join(publicDir, 'catgirl-sheet.webp'), catgirlWebpBuf);
fs.writeFileSync(
  path.join(publicDir, 'sr-loader.js'),
  srLoaderTemplate.replace('__SNOW_URL__', 'https://YOUR-WORKER.workers.dev/snow.min.js'),
  'utf8'
);
fs.writeFileSync(path.join(publicDir, 'shadowrocket-inline.min.js'), srInlineMinJs, 'utf8');
fs.writeFileSync(
  path.join(publicDir, 'antigravity-snow.sgmodule'),
  moduleLoaderTemplate.replace('__SCRIPT_URL__', 'https://YOUR-WORKER.workers.dev/sr-loader.js'),
  'utf8'
);

// Public artifacts (Standalone Gemini-chan Elements v2.1.0-beta.1)
fs.writeFileSync(path.join(publicDir, 'gemini-chan-elements.user.js'), elementsBundle.fullSource, 'utf8');
fs.writeFileSync(path.join(publicDir, 'elements.min.js'), elementsBundle.minJs, 'utf8');
fs.writeFileSync(
  path.join(publicDir, 'sr-elements-loader.js'),
  srElementsLoaderTemplate.replace('__ELEMENTS_URL__', 'https://YOUR-WORKER.workers.dev/elements.min.js'),
  'utf8'
);
fs.writeFileSync(path.join(publicDir, 'shadowrocket-elements-inline.min.js'), srElementsInlineMinJs, 'utf8');
fs.writeFileSync(
  path.join(publicDir, 'gemini-elements.sgmodule'),
  elementsModuleLoaderTemplate.replace('__SCRIPT_URL__', 'https://YOUR-WORKER.workers.dev/sr-elements-loader.js'),
  'utf8'
);

const generatedAssetsModule = `// Auto-generated by scripts/build.mjs — deduplicated Worker bundle
export const SNOW_ETAG = ${JSON.stringify(snowBundle.etag)};
export const SNOW_MIN_JS = ${JSON.stringify(snowBundle.minJs)};
export const USERSCRIPT_HEADER = ${JSON.stringify(snowBundle.header)};
export const ELEMENTS_ETAG = ${JSON.stringify(elementsBundle.etag)};
export const ELEMENTS_MIN_JS = ${JSON.stringify(elementsBundle.minJs)};
export const ELEMENTS_USERSCRIPT_HEADER = ${JSON.stringify(elementsBundle.header)};
export const CATGIRL_ETAG = ${JSON.stringify(catgirlEtag)};
export const CATGIRL_SHEET_B64 = ${JSON.stringify(catgirlSheetB64)};
export const SR_LOADER_TEMPLATE = ${JSON.stringify(srLoaderTemplate)};
export const SR_ELEMENTS_LOADER_TEMPLATE = ${JSON.stringify(srElementsLoaderTemplate)};
export const SR_INLINE_PREFIX = ${JSON.stringify(srInlinePrefix)};
export const SR_INLINE_SUFFIX = ${JSON.stringify(srInlineSuffix)};
export const SR_ELEMENTS_INLINE_PREFIX = ${JSON.stringify(srElementsInlinePrefix)};
export const SR_ELEMENTS_INLINE_SUFFIX = ${JSON.stringify(srElementsInlineSuffix)};
export const MODULE_LOADER_TEMPLATE = ${JSON.stringify(moduleLoaderTemplate)};
export const MODULE_INLINE_TEMPLATE = ${JSON.stringify(moduleInlineTemplate)};
export const ELEMENTS_MODULE_LOADER_TEMPLATE = ${JSON.stringify(elementsModuleLoaderTemplate)};
export const ELEMENTS_MODULE_INLINE_TEMPLATE = ${JSON.stringify(elementsModuleInlineTemplate)};
`;
fs.writeFileSync(path.join(srcDir, 'generated-assets.js'), generatedAssetsModule, 'utf8');

console.log('Deduplicated build complete:');
console.log(' - sr-loader.js (Shadowrocket RAM):', Buffer.byteLength(srLoaderTemplate), 'bytes');
console.log(' - sr-elements-loader.js (Shadowrocket RAM):', Buffer.byteLength(srElementsLoaderTemplate), 'bytes');
console.log(' - snow.min.js (All-in-One v4.1.0-beta.1):', Buffer.byteLength(snowBundle.minJs), 'bytes');
console.log(' - elements.min.js (Standalone Elements v2.1.0-beta.1):', Buffer.byteLength(elementsBundle.minJs), 'bytes');
console.log(' - catgirl-sheet.webp:', catgirlWebpBuf.length, 'bytes');
console.log(' - src/generated-assets.js:', Buffer.byteLength(generatedAssetsModule), 'bytes');
