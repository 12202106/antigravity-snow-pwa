import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { minify } from 'terser';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const sourceScriptPath = path.join(rootDir, 'userscript', 'antigravity-remote-snow.user.js');
const publicDir = path.join(rootDir, 'public');
const srcDir = path.join(rootDir, 'src');

fs.mkdirSync(publicDir, { recursive: true });
fs.mkdirSync(srcDir, { recursive: true });

const userScript = fs.readFileSync(sourceScriptPath, 'utf8');
const headerMatch = userScript.match(/^(\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==)/);
const userScriptHeader = headerMatch ? headerMatch[1] : '';
const rawBody = userScript.replace(/^\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==\s*/, '').trim();

const minRes = await minify(rawBody, {
  compress: { ecma: 2020, passes: 2, drop_console: false },
  mangle: { toplevel: false },
  format: { comments: false, ascii_only: false },
});

if (!minRes.code) throw new Error('Terser minification failed');

const snowMinJs = minRes.code.replace(/<\/script/gi, '<\\/script');
const snowEtag = '"' + crypto.createHash('sha256').update(snowMinJs).digest('hex').slice(0, 16) + '"';

const catgirlWebpPath = path.join(rootDir, 'assets', 'catgirl-sheet.webp');
const catgirlWebpBuf = fs.readFileSync(catgirlWebpPath);
const catgirlSheetB64 = catgirlWebpBuf.toString('base64');
const catgirlEtag = '"' + crypto.createHash('sha256').update(catgirlWebpBuf).digest('hex').slice(0, 16) + '"';

const srLoaderTemplate = `(function(){if(typeof $response==="undefined"||!$response||typeof $response.body!=="string")return $done({});var h=$response.headers||{},ct="",csps=[];for(var k in h){if(!Object.prototype.hasOwnProperty.call(h,k))continue;var l=String(k).toLowerCase(),v=h[k];if(l==="content-type")ct=Array.isArray(v)?v.join(";"):String(v||"");else if(l==="content-security-policy"){if(Array.isArray(v))for(var i=0;i<v.length;i++)csps.push(String(v[i]));else if(v)csps.push(String(v))}}if(ct.toLowerCase().indexOf("text/html")===-1)return $done({});var b=$response.body;if(!b||b.indexOf("data-agy-sr-snow")!==-1)return $done({});var n="";for(var j=0;j<csps.length;j++){var m=csps[j].match(/script-src[^;]*'nonce-([^'\\s]+)'/i);if(m&&m[1]){n=m[1];break}}if(!n){var m2=b.match(/<script[^>]*id=["']base-js["'][^>]*nonce=["']([^"']+)["']/i)||b.match(/<script[^>]*nonce=["']([^"']+)["']/i);if(m2&&m2[1])n=m2[1]}var sn=n.replace(/[^A-Za-z0-9+/=_-]/g,""),u="__SNOW_URL__";var boot='(function(){if(window.__AGY_SNOW_LOADING__)return;window.__AGY_SNOW_LOADING__=1;fetch('+JSON.stringify(u)+',{mode:"cors",credentials:"omit"}).then(function(r){return r.ok?r.text():""}).then(function(c){if(!c)return;var s=document.createElement("script");'+(sn?'s.setAttribute("nonce",'+JSON.stringify(sn)+');s.nonce='+JSON.stringify(sn)+';':'')+'var t=window.trustedTypes,p=null;if(t&&t.createPolicy){try{p=t.createPolicy("agySnowFx",{createScript:function(x){return x}})}catch(e){}}s.text=p?p.createScript(c):c;(document.head||document.documentElement).appendChild(s)}).catch(function(){window.__AGY_SNOW_LOADING__=0})})();';var tag='<script data-agy-sr-snow="1"'+(sn?' nonce="'+sn+'"':'')+'>'+boot+'<\\/script>';var out=/<\\/body>/i.test(b)?b.replace(/<\\/body>/i,function(x){return tag+x}):b+tag;$done({body:out})})();`;

const srInlinePrefix = `(function(){if(typeof $response==="undefined"||!$response||typeof $response.body!=="string")return $done({});var h=$response.headers||{},ct="",csps=[];for(var k in h){if(!Object.prototype.hasOwnProperty.call(h,k))continue;var l=String(k).toLowerCase(),v=h[k];if(l==="content-type")ct=Array.isArray(v)?v.join(";"):String(v||"");else if(l==="content-security-policy"){if(Array.isArray(v))for(var i=0;i<v.length;i++)csps.push(String(v[i]));else if(v)csps.push(String(v))}}if(ct.toLowerCase().indexOf("text/html")===-1)return $done({});var b=$response.body;if(!b||b.indexOf("data-agy-sr-snow")!==-1)return $done({});var n="";for(var j=0;j<csps.length;j++){var m=csps[j].match(/script-src[^;]*'nonce-([^'\\s]+)'/i);if(m&&m[1]){n=m[1];break}}if(!n){var m2=b.match(/<script[^>]*id=["']base-js["'][^>]*nonce=["']([^"']+)["']/i)||b.match(/<script[^>]*nonce=["']([^"']+)["']/i);if(m2&&m2[1])n=m2[1]}var sn=n.replace(/[^A-Za-z0-9+/=_-]/g,"");var payload=`;
const srInlineSuffix = `;var tag='<script data-agy-sr-snow="1"'+(sn?' nonce="'+sn+'"':'')+'>'+payload+'<\\/script>';var out=/<\\/body>/i.test(b)?b.replace(/<\\/body>/i,function(x){return tag+x}):b+tag;$done({body:out})})();`;

const moduleLoaderTemplate = `#!name=Antigravity 2.0 Snow & Gemini Catgirl (iOS PWA · 极低内存版)
#!desc=通过 Cloudflare Workers 下发压缩引擎（飘雪积雪 + 高清 6 态粉金异瞳 Gemini 猫娘桌宠，随滑屏与对话实时翻滚），Shadowrocket 仅运行 ~1.8KB 引导脚本并限制 HTML 路由与 160KB 上限，防杀后台；保留原站全部 CSP 与认证头。
#!system=ios

[Script]
Antigravity-Snow-PWA = type=http-response,pattern=^https:\\/\\/antigravity\\.google\\.com\\/($|\\?|r\\/|remote\\b|c\\/|p\\/),requires-body=1,max-size=163840,timeout=5,script-path=__SCRIPT_URL__

[MITM]
hostname = %APPEND% antigravity.google.com
`;

const moduleInlineTemplate = `#!name=Antigravity 2.0 Snow & Gemini Catgirl (iOS PWA · 内联压缩备用版)
#!desc=压缩后的内联注入备用版本（雪花 + 高清 Gemini 猫娘，仅当 Safari 无法直连 Cloudflare 时使用）；仍限制仅匹配 HTML 导航路由与 160KB 缓冲。
#!system=ios

[Script]
Antigravity-Snow-PWA-Inline = type=http-response,pattern=^https:\\/\\/antigravity\\.google\\.com\\/($|\\?|r\\/|remote\\b|c\\/|p\\/),requires-body=1,max-size=163840,timeout=8,script-path=__ORIGIN__/shadowrocket-inline.min.js

[MITM]
hostname = %APPEND% antigravity.google.com
`;

const srInlineMinJs = srInlinePrefix + JSON.stringify(snowMinJs) + srInlineSuffix;

fs.writeFileSync(path.join(publicDir, 'antigravity-remote-snow.user.js'), userScript, 'utf8');
fs.writeFileSync(path.join(publicDir, 'snow.min.js'), snowMinJs, 'utf8');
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

const generatedAssetsModule = `// Auto-generated by scripts/build.mjs — deduplicated Worker bundle
export const SNOW_ETAG = ${JSON.stringify(snowEtag)};
export const SNOW_MIN_JS = ${JSON.stringify(snowMinJs)};
export const CATGIRL_ETAG = ${JSON.stringify(catgirlEtag)};
export const CATGIRL_SHEET_B64 = ${JSON.stringify(catgirlSheetB64)};
export const USERSCRIPT_HEADER = ${JSON.stringify(userScriptHeader)};
export const SR_LOADER_TEMPLATE = ${JSON.stringify(srLoaderTemplate)};
export const SR_INLINE_PREFIX = ${JSON.stringify(srInlinePrefix)};
export const SR_INLINE_SUFFIX = ${JSON.stringify(srInlineSuffix)};
export const MODULE_LOADER_TEMPLATE = ${JSON.stringify(moduleLoaderTemplate)};
export const MODULE_INLINE_TEMPLATE = ${JSON.stringify(moduleInlineTemplate)};
`;
fs.writeFileSync(path.join(srcDir, 'generated-assets.js'), generatedAssetsModule, 'utf8');

console.log('Deduplicated build complete:');
console.log(' - sr-loader.js (Shadowrocket RAM):', Buffer.byteLength(srLoaderTemplate), 'bytes');
console.log(' - snow.min.js:', Buffer.byteLength(snowMinJs), 'bytes');
console.log(' - catgirl-sheet.webp:', catgirlWebpBuf.length, 'bytes');
console.log(' - src/generated-assets.js:', Buffer.byteLength(generatedAssetsModule), 'bytes');
