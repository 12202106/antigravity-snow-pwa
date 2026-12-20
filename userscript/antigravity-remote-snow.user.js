// ==UserScript==
// @name         Antigravity Remote Control 2.0 Snow & Frost FX (iOS / iPad / Web)
// @namespace    https://antigravity.google.com/
// @version      1.1.0
// @description  在 iPhone / iPad 竖屏与横屏网页版 Antigravity Remote Control 上还原本地 AGY 2.0 的飘雪、边角霜花与打字抖雪粒子特效；自动识别对话框宽度与圆角，适配竖屏紧凑布局与软键盘，实时读取上下文长度驱动积雪及 /compact 融雪。
// @author       Antigravity
// @match        https://antigravity.google.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // Prevent duplicate injection
  const INSTANCE_KEY = '__AGY_REMOTE_SNOW_FX_V1__';
  if (window[INSTANCE_KEY]) return;

  // ============================================================================
  // 1. Constants & Authentic AGY 2.0 Palettes (from Mc2QKe Holiday Frost/Snow)
  // ============================================================================
  const STORAGE_KEY = 'agy_remote_snow_fx_settings_v1';

  const DEFAULT_SETTINGS = {
    enabled: true,
    snowEnabled: true,
    frostEnabled: true,
    puffsEnabled: true,
    smooth60fps: false, // false = authentic AGY 2.0 battery-friendly cadence (~14fps idle, 60fps during puffs)
    depthScale: 1.0, // 1.0 (authentic), 1.6 (deep), 2.2 (blizzard)
    fallbackMaxTokens: 128000, // effective compaction threshold for CLI/hidden-indicator fallback
    showControlButton: true,
    respectReducedMotion: true,
    overrideNative: false,
  };

  const FROST_SPAN_BASE = 175 * (1 + 0.36); // authentic oze constant

  const FROST_DARK = Object.freeze({
    hazeRgb: '196,224,255',
    hazeAlpha0: 0.13,
    hazeAlpha1: 0.05,
    speckRgb: '230,242,255',
    speckAlphaScale: 1,
    fernRgb: '226,240,255',
    fernAlphaScale: 1,
    rimRgb: '235,246,255',
    rimAlpha: 0.42,
  });

  const FROST_LIGHT = Object.freeze({
    hazeRgb: '110,162,218',
    hazeAlpha0: 0.14,
    hazeAlpha1: 0.055,
    speckRgb: '74,128,188',
    speckAlphaScale: 0.85,
    fernRgb: '62,118,182',
    fernAlphaScale: 1.05,
    rimRgb: '92,152,216',
    rimAlpha: 0.42,
  });

  const SNOW_DARK = Object.freeze({
    flakeRgb: '255,255,255',
    flakeAlphaScale: 1,
    puffRgb: '255,255,255',
    puffAlphaScale: 0.85,
    driftTopRgba: 'rgba(255,255,255,0.98)',
    driftBottomRgba: 'rgba(206,224,246,0.95)',
    driftStrokeRgba: null,
    mistRgb: '220,236,255',
    mistAlpha: 0.14,
  });

  const SNOW_LIGHT = Object.freeze({
    flakeRgb: '110,162,218',
    flakeAlphaScale: 0.85,
    puffRgb: '92,152,216',
    puffAlphaScale: 0.78,
    driftTopRgba: 'rgba(235,245,255,0.98)',
    driftBottomRgba: 'rgba(168,204,240,0.92)',
    driftStrokeRgba: 'rgba(92,152,216,0.38)',
    mistRgb: '128,176,226',
    mistAlpha: 0.12,
  });

  // ============================================================================
  // 2. Utilities (Trusted Types safe: zero innerHTML, zero Object.prototype edits)
  // ============================================================================
  function clamp01(v) {
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
  }

  function getDpr() {
    return Math.min(2, Math.max(1, Number(window.devicePixelRatio) || 1));
  }

  function mulberry32(seed) {
    let a = seed | 0;
    return function () {
      a = (a + 1831565813) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function parseRadius(style, prop, fallback) {
    if (!style) return fallback;
    const val = Number.parseFloat(style[prop]);
    return Number.isFinite(val) && val > 0 ? val : fallback;
  }

  function calcFrostGrowForTextLen(len) {
    return 1 - Math.min(1, Math.max(0, len) / 24) * 0.94;
  }

  function createEl(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const key of Object.keys(attrs)) {
        const val = attrs[key];
        if (val === null || val === undefined) continue;
        if (key === 'className') {
          node.className = String(val);
        } else if (key === 'textContent') {
          node.textContent = String(val);
        } else if (key === 'style' && typeof val === 'object') {
          for (const sk of Object.keys(val)) {
            node.style[sk] = val[sk];
          }
        } else if (key.startsWith('on') && typeof val === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), val);
        } else {
          node.setAttribute(key, String(val));
        }
      }
    }
    if (Array.isArray(children)) {
      for (let i = 0; i < children.length; i++) {
        const ch = children[i];
        if (ch === null || ch === undefined) continue;
        node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
      }
    }
    return node;
  }

  function loadSettings() {
    const edgeDefaults =
      window.__AGY_SNOW_EDGE_DEFAULTS__ && typeof window.__AGY_SNOW_EDGE_DEFAULTS__ === 'object'
        ? window.__AGY_SNOW_EDGE_DEFAULTS__
        : null;
    const base = Object.assign({}, DEFAULT_SETTINGS, edgeDefaults || {});
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return Object.assign(base, parsed && typeof parsed === 'object' ? parsed : {});
    } catch (_) {
      return base;
    }
  }

  function saveSettings(settings) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (_) {
      // Ignore Safari Private Browsing / quota errors
    }
  }

  function setupCanvas2d(canvas, width, height, dpr) {
    const w = Math.max(0, width);
    const h = Math.max(0, height);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function resetCanvasTransform(ctx, dpr) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function detectIsLightTheme(cardEl) {
    const body = document.body;
    const html = document.documentElement;
    if (body) {
      if (body.classList.contains('theme-light')) return true;
      if (
        body.classList.contains('theme-dark') ||
        body.classList.contains('dark') ||
        body.classList.contains('dark-theme')
      ) {
        return false;
      }
    }
    if (html && html.classList.contains('dark')) return false;

    // Fallback: measure computed background luminance of card or body
    const probe = cardEl || body || html;
    if (probe) {
      try {
        const bg = window.getComputedStyle(probe).backgroundColor;
        const m = bg && bg.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i);
        if (m) {
          const alpha = m[4] !== undefined ? Number.parseFloat(m[4]) : 1;
          if (alpha > 0.1) {
            const r = Number.parseFloat(m[1]);
            const g = Number.parseFloat(m[2]);
            const b = Number.parseFloat(m[3]);
            const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            return luma > 140;
          }
        }
      } catch (_) {
        // ignore
      }
    }

    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    } catch (_) {
      return false;
    }
  }

  function isReducedMotionPreferred(settings) {
    if (!settings.respectReducedMotion) return false;
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  // ============================================================================
  // 3. Authentic AGY 2.0 Corner Frost Renderer (kze / lze / mze / pze)
  // ============================================================================
  const speckCache = new Map();
  const fernCache = new Map();

  function lruGet(map, key) {
    const val = map.get(key);
    if (val !== undefined) {
      map.delete(key);
      map.set(key, val);
    }
    return val;
  }

  function lruSet(map, key, val) {
    if (map.size >= 16) {
      const oldest = map.keys().next().value;
      if (oldest !== undefined) map.delete(oldest);
    }
    map.set(key, val);
  }

  function getCornerFrostGeometry(seed, scale, cornerRadius) {
    const baseKey = seed + ':' + scale.toFixed(3);
    let specks = lruGet(speckCache, baseKey);
    if (!specks) {
      const span = 175 * scale;
      const rng = mulberry32(seed);
      const count = Math.round(1300 * scale);
      specks = [];
      for (let i = 0; i < count; i++) {
        const dist = Math.pow(rng(), 1.7) * span;
        const angle = (rng() * Math.PI) / 2;
        const p = rng();
        const big = rng() < 0.08;
        specks.push({
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          d: dist,
          baseAlpha: 0.05 + p * 0.3,
          size: big ? 1.4 : 0.8,
        });
      }
      lruSet(speckCache, baseKey, specks);
    }

    const fernKey = baseKey + ':' + cornerRadius.toFixed(1);
    let ferns = lruGet(fernCache, fernKey);
    if (!ferns) {
      const rng = mulberry32(seed + 99);
      const raw = [];
      for (let pos = cornerRadius - 2; pos < 150 * scale; pos += 9 + rng() * 7) {
        raw.push({ x: pos, y: 0, a: Math.PI / 2 + (rng() - 0.5) * 0.9, d: pos });
      }
      for (let pos = cornerRadius - 2; pos < 84 * scale + 12; pos += 9 + rng() * 7) {
        raw.push({ x: 0, y: pos, a: (rng() - 0.5) * 0.9, d: pos * 1.7 });
      }
      for (let i = 0; i < 2; i++) {
        const ang = Math.PI + ((i + 0.5) / 2) * (Math.PI / 2);
        raw.push({
          x: cornerRadius + Math.cos(ang) * cornerRadius,
          y: cornerRadius + Math.sin(ang) * cornerRadius,
          a: ang + Math.PI + (rng() - 0.5) * 0.4,
          d: 30 * scale,
        });
      }
      ferns = raw.map((item, idx) => {
        const near = 1 - clamp01(item.d / (150 * scale));
        const len = (5 + 24 * Math.pow(near, 1.3)) * Math.pow(scale, 0.5) * (0.6 + rng() * 0.7);
        return {
          seed: seed * 13 + idx * 101,
          x: item.x,
          y: item.y,
          a: item.a,
          len,
          near,
          baseAlpha: 0.1 + 0.3 * near,
        };
      });
      lruSet(fernCache, fernKey, ferns);
    }
    return { specks, ferns };
  }

  function drawFrostFern(ctx, seed, startX, startY, angle, len, depth, alpha, growth) {
    if (growth <= 0 || len < 2.5) return;
    const rng = mulberry32(seed);
    const segs = Math.max(3, Math.round(len / 4.5));
    const step = len / segs;
    let cx = startX;
    let cy = startY;
    let curA = angle;

    for (let i = 1; i <= segs; i++) {
      curA += (rng() - 0.5) * 0.16;
      const t = i / segs;
      const tPrev = (i - 1) / segs;
      const r1 = rng();
      const r2 = rng();
      const nx = cx + Math.cos(curA) * step;
      const ny = cy + Math.sin(curA) * step;

      if (tPrev < growth) {
        const frac = clamp01((growth - tPrev) * segs);
        ctx.globalAlpha = clamp01(alpha * (1 - t * 0.7));
        ctx.lineWidth = Math.max(0.45, (1.05 - depth * 0.28) * (1 - t * 0.45));
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + (nx - cx) * frac, cy + (ny - cy) * frac);
        ctx.stroke();

        if ((depth < 1 || (depth < 2 && len > 13)) && i < segs && frac >= 1) {
          const subLen = len * 0.36 * (1 - t * 0.8) * (0.7 + r1 * 0.6);
          const subGrowth = clamp01(((growth - t) / (1 - t + 0.001)) * 1.15);
          const nextSeed = (seed * 31 + i * 7) % 2147483000;
          drawFrostFern(ctx, nextSeed + 1, nx, ny, curA + 0.95, subLen, depth + 1, alpha * 0.8, subGrowth);
          drawFrostFern(
            ctx,
            nextSeed + 2,
            nx,
            ny,
            curA - 0.95,
            subLen * (0.6 + r2 * 0.6),
            depth + 1,
            alpha * 0.8,
            subGrowth
          );
        }
      }
      cx = nx;
      cy = ny;
    }
  }

  function drawCornerFrost(ctx, originX, originY, scaleX, scaleY, scale, seed, grow, radius, palette) {
    const reach = 175 * scale * (0.25 + 0.75 * grow);
    if (reach <= 1) return;
    const rad = Math.max(1, Math.min(radius, reach));
    const geom = getCornerFrostGeometry(seed, scale, rad);

    ctx.save();
    ctx.translate(originX, originY);
    ctx.scale(scaleX, scaleY);

    // 1. Soft radial frost haze
    const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
    haze.addColorStop(0, 'rgba(' + palette.hazeRgb + ',' + palette.hazeAlpha0 * grow + ')');
    haze.addColorStop(0.45, 'rgba(' + palette.hazeRgb + ',' + palette.hazeAlpha1 * grow + ')');
    haze.addColorStop(1, 'rgba(' + palette.hazeRgb + ',0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, reach, reach);

    // 2. Bucketed frost crystal specks
    const maxSpeckAlpha = 0.35 * palette.speckAlphaScale * grow;
    if (maxSpeckAlpha > 0.002) {
      const buckets = [[], [], [], [], [], [], [], []];
      for (let i = 0; i < geom.specks.length; i++) {
        const sp = geom.specks[i];
        if (sp.d > reach) continue;
        const a = (1 - sp.d / reach) * sp.baseAlpha * palette.speckAlphaScale * grow;
        const idx = Math.min(7, Math.max(0, Math.floor((a / maxSpeckAlpha) * 8)));
        buckets[idx].push(sp);
      }
      ctx.fillStyle = 'rgb(' + palette.speckRgb + ')';
      for (let b = 0; b < 8; b++) {
        const list = buckets[b];
        if (list.length === 0) continue;
        ctx.globalAlpha = clamp01(((b + 0.5) / 8) * maxSpeckAlpha);
        for (let i = 0; i < list.length; i++) {
          const sp = list[i];
          ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
        }
      }
    }

    // 3. Fractal ice ferns
    ctx.strokeStyle = 'rgb(' + palette.fernRgb + ')';
    for (let i = 0; i < geom.ferns.length; i++) {
      const fn = geom.ferns[i];
      drawFrostFern(
        ctx,
        fn.seed,
        fn.x,
        fn.y,
        fn.a,
        fn.len,
        0,
        fn.baseAlpha * palette.fernAlphaScale,
        clamp01(grow * 1.7 - (1 - fn.near) * 0.7)
      );
    }

    // 4. Frosted corner rim highlight
    ctx.globalAlpha = 1;
    const rimGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, reach * 0.9);
    rimGrad.addColorStop(0, 'rgba(' + palette.rimRgb + ',' + palette.rimAlpha * grow + ')');
    rimGrad.addColorStop(1, 'rgba(' + palette.rimRgb + ',0)');
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(reach, 0.5);
    ctx.lineTo(rad, 0.5);
    ctx.arc(rad, rad, Math.max(0.5, rad - 0.5), -Math.PI / 2, Math.PI, true);
    ctx.lineTo(0.5, reach);
    ctx.stroke();

    ctx.restore();
  }

  function renderFrostOverlay(ctx, width, height, grow, topRightRadius, bottomLeftRadius, palette) {
    ctx.clearRect(0, 0, width, height);
    if (grow < 0.01 || width <= 0 || height <= 0) return;
    const scale = Math.min(1, (width * 0.92) / FROST_SPAN_BASE);
    if (scale <= 0) return;
    drawCornerFrost(ctx, width, 0, -1, 1, scale, 7, grow, topRightRadius, palette);
    drawCornerFrost(ctx, 0, height, 1, -1, 0.36 * scale, 23, grow, bottomLeftRadius, palette);
  }

  // ============================================================================
  // 4. Authentic AGY 2.0 Snowfall + Context-Driven Snowdrift + Puff Engine (sze)
  // ============================================================================
  function createSnowEngine() {
    const rng = mulberry32(5);
    const flakes = [];
    const puffs = [];
    const mistPuffs = [];

    let canvasW = 0;
    let canvasH = 0;
    let ridge = { x: 0, y: 0, w: 0 };
    let contextFraction = 0;
    let depthScale = 1.0;
    let compactMode = false;
    let cornerRadius = 26;
    let edgeInset = 16;

    let drift = new Float32Array(0);
    let baseDrift = new Float32Array(0);
    let cornerDrop = new Float32Array(0);

    let pathDirty = true;
    let cachedPath = null;
    let cachedGrad = null;
    let cachedGradCtx = null;
    let cachedGradPalette = null;
    let cachedGradY = -1;
    let cachedGradScale = -1;

    function computeBaseDrift(len) {
      const z = (3.2 + 8.8 * Math.pow(clamp01(contextFraction), 1.8)) * depthScale;
      for (let i = 0; i < len; i++) {
        const wave =
          0.72 +
          0.16 * Math.sin(i * 0.045 + 1) +
          0.08 * Math.sin(i * 0.13 + 4) +
          0.04 * Math.sin(i * 0.31);
        const taper = clamp01((Math.min(i, len - 1 - i) - edgeInset) / 22);
        baseDrift[i] = Math.max(0.3, z * wave) * taper;
      }
    }

    function resetFlake(flake, fromTop) {
      flake.x = rng() * Math.max(1, canvasW);
      flake.y = fromTop ? -4 : rng() * Math.max(1, ridge.y);
      flake.vy = 13 + rng() * 16;
      flake.r = 0.6 + rng();
      flake.a = 0.35 + rng() * 0.5;
      flake.sw = 0.6 + rng() * 1.2;
      flake.ph = rng() * 6.283185;
      return flake;
    }

    function ensureFlakePool(targetCount) {
      while (flakes.length < targetCount) {
        flakes.push(resetFlake({ x: 0, y: 0, vy: 0, r: 0, a: 0, sw: 0, ph: 0 }, false));
      }
    }

    function emitPuffs(count, retainRatio, hardReset, focalRatio) {
      const len = drift.length;
      if (len <= 24) return;
      const hasFocus = Number.isFinite(focalRatio);
      const focusX = hasFocus ? Math.round(clamp01(focalRatio) * (len - 1)) : -1;

      for (let i = 0; i < len; i++) {
        if (hardReset) {
          drift[i] *= retainRatio;
        } else if (hasFocus) {
          const dist = Math.abs(i - focusX);
          if (dist < 44) {
            const weight = Math.exp(-(dist * dist) / (2 * 22 * 22));
            const target = baseDrift[i] * 0.7;
            if (drift[i] > target) {
              drift[i] = drift[i] - (drift[i] - target) * (1 - retainRatio) * weight;
            }
          }
        } else {
          const base = baseDrift[i];
          if (drift[i] > base) {
            drift[i] = base + (drift[i] - base) * retainRatio;
          }
        }
      }
      pathDirty = true;

      for (let i = 0; i < count; i++) {
        let px;
        if (hasFocus) {
          const jitter = (rng() - 0.5) * 68;
          px = Math.max(12, Math.min(len - 13, Math.round(focusX + jitter)));
        } else {
          px = 12 + Math.floor(rng() * (len - 24));
        }
        puffs.push({
          x: ridge.x + px,
          y: ridge.y + cornerDrop[px] - drift[px] - 1,
          vx: (rng() - 0.5) * 46,
          vy: -(8 + rng() * 30),
          life: 0,
          max: 0.7 + rng() * 0.6,
          r: 0.7 + rng() * 0.9,
        });
      }

      // Soft snow-mist particles for rich tactile feedback (lightweight cap)
      const mistCount = Math.min(8, Math.max(2, Math.round(count * 0.28)));
      for (let i = 0; i < mistCount; i++) {
        if (mistPuffs.length >= 28) mistPuffs.shift();
        const px = hasFocus
          ? Math.max(12, Math.min(len - 13, Math.round(focusX + (rng() - 0.5) * 54)))
          : 12 + Math.floor(rng() * (len - 24));
        mistPuffs.push({
          x: ridge.x + px,
          y: ridge.y + cornerDrop[px] - drift[px] - 2,
          vx: (rng() - 0.5) * 28,
          vy: -(4 + rng() * 14),
          life: 0,
          max: 0.55 + rng() * 0.3,
          r: 7 + rng() * 8,
        });
      }
    }

    return {
      resize(w, h, nextRidge) {
        canvasW = w;
        canvasH = h;
        ridge = nextRidge;
        const nextRadius = nextRidge.cornerRadiusPx !== undefined ? nextRidge.cornerRadiusPx : 26;
        const radiusChanged = nextRadius !== cornerRadius;
        cornerRadius = nextRadius;
        edgeInset = Math.min(16, Math.max(8, Math.round(cornerRadius * 0.62)));

        const ridgeLen = Math.max(2, Math.round(ridge.w));
        if (ridgeLen !== drift.length || radiusChanged) {
          drift = new Float32Array(ridgeLen);
          baseDrift = new Float32Array(ridgeLen);
          cornerDrop = new Float32Array(ridgeLen);
          computeBaseDrift(ridgeLen);
          for (let i = 0; i < ridgeLen; i++) {
            drift[i] = baseDrift[i];
            const distFromEdge = Math.min(i, ridgeLen - 1 - i);
            if (distFromEdge >= cornerRadius) {
              cornerDrop[i] = 0;
            } else {
              const dx = cornerRadius - distFromEdge;
              cornerDrop[i] = cornerRadius - Math.sqrt(Math.max(0, cornerRadius * cornerRadius - dx * dx));
            }
          }
        }
        pathDirty = true;
        if (flakes.length === 0 && canvasW > 0 && canvasH > 0) {
          ensureFlakePool(44);
        }
      },

      setDepthScale(scale) {
        const next = Math.max(0.6, Math.min(2.6, Number(scale) || 1.0));
        if (Math.abs(next - depthScale) < 0.01) return;
        depthScale = next;
        if (drift.length > 0) {
          computeBaseDrift(drift.length);
          pathDirty = true;
        }
      },

      setCompactMode(isCompact) {
        compactMode = Boolean(isCompact);
      },

      setContextFraction(nextFrac, opts) {
        const frac = clamp01(nextFrac);
        const prev = contextFraction;
        const didCompact = Boolean(opts && opts.compacted) || prev - frac >= 0.15;
        contextFraction = frac;
        const len = drift.length;
        if (len > 0) {
          computeBaseDrift(len);
          if (opts && opts.snap) {
            for (let i = 0; i < len; i++) drift[i] = baseDrift[i];
            pathDirty = true;
          } else if (didCompact) {
            emitPuffs(28, 0.15, true, NaN);
          }
        }
      },

      puff(count, retainRatio, hardReset, focalRatio) {
        emitPuffs(count, retainRatio, Boolean(hardReset), focalRatio);
      },

      clearPuffs() {
        puffs.length = 0;
        mistPuffs.length = 0;
      },

      hasActivePuffs() {
        return puffs.length > 0 || mistPuffs.length > 0;
      },

      stepAndDraw(ctx, timeSec, dt, palette, drawFlakes) {
        const len = drift.length;
        ctx.clearRect(0, 0, canvasW, canvasH);
        if (canvasW <= 0 || canvasH <= 0 || len <= edgeInset * 2) return;

        const bumpCap = 2.4 * depthScale;

        if (dt > 0) {
          const relax = Math.min(1, dt * 4);
          let changed = false;
          for (let i = edgeInset; i < len - edgeInset; i++) {
            const minH = baseDrift[i];
            const maxH = minH + bumpCap * clamp01((Math.min(i, len - 1 - i) - edgeInset) / 22);
            if (drift[i] < minH - 0.02) {
              drift[i] += (minH - drift[i]) * relax;
              changed = true;
            } else if (drift[i] > maxH + 0.02) {
              drift[i] += (maxH - drift[i]) * relax;
              changed = true;
            }
          }
          if (changed) pathDirty = true;

          if (drawFlakes) {
            const flakeScale = depthScale > 1.8 ? 1.55 : depthScale > 1.3 ? 1.25 : 1.0;
            const widthFactor = compactMode ? Math.max(0.55, Math.min(0.82, canvasW / 520)) : 1.0;
            const activeCount = Math.max(
              10,
              Math.round((20 + 24 * Math.pow(clamp01(contextFraction), 1.5)) * flakeScale * widthFactor)
            );
            ensureFlakePool(activeCount);
            ctx.fillStyle = 'rgb(' + palette.flakeRgb + ')';

            for (let i = 0; i < activeCount; i++) {
              const f = flakes[i];
              const prevY = f.y;
              f.y += f.vy * dt;
              f.x += Math.sin(timeSec * f.sw + f.ph) * 7 * dt;

              const col = Math.round(f.x - ridge.x);
              if (col > 8 && col < len - 8) {
                const surfaceY = ridge.y + cornerDrop[col] - drift[col];
                if (prevY < surfaceY && f.y >= surfaceY) {
                  let deposited = false;
                  for (let dx = -5; dx <= 5; dx++) {
                    const pIdx = col + dx;
                    if (pIdx >= 0 && pIdx < len) {
                      const localMax =
                        baseDrift[pIdx] + bumpCap * clamp01((Math.min(pIdx, len - 1 - pIdx) - edgeInset) / 22);
                      const nextH = Math.min(localMax, drift[pIdx] + 0.3 * f.r * Math.exp(-(dx * dx) / 8));
                      if (nextH > drift[pIdx]) {
                        drift[pIdx] = nextH;
                        deposited = true;
                      }
                    }
                  }
                  if (deposited) pathDirty = true;
                  resetFlake(f, true);
                  continue;
                }
              }

              if (f.y > canvasH + 4) {
                resetFlake(f, true);
              }

              const fadeTop = clamp01(f.y / 22);
              const fadeBottom = f.y > ridge.y + 4 ? clamp01(1 - (f.y - (ridge.y + 4)) / 18) : 1;
              const alpha = f.a * palette.flakeAlphaScale * fadeTop * fadeBottom;
              if (alpha > 0.01) {
                ctx.globalAlpha = clamp01(alpha);
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }

          // Mist clouds
          if (mistPuffs.length > 0) {
            for (let i = mistPuffs.length - 1; i >= 0; i--) {
              const mp = mistPuffs[i];
              mp.life += dt;
              if (mp.life > mp.max) {
                mistPuffs.splice(i, 1);
                continue;
              }
              mp.vx *= Math.exp(-2.1 * dt);
              mp.vy = mp.vy * Math.exp(-1.9 * dt) + 18 * dt;
              mp.x += mp.vx * dt;
              mp.y += mp.vy * dt;
              const prog = mp.life / mp.max;
              const a = palette.mistAlpha * (1 - prog) * (1 - prog);
              if (a > 0.004) {
                const rad = mp.r * (0.65 + 0.85 * prog);
                const mg = ctx.createRadialGradient(mp.x, mp.y, 0, mp.x, mp.y, rad);
                mg.addColorStop(0, 'rgba(' + palette.mistRgb + ',' + a.toFixed(4) + ')');
                mg.addColorStop(1, 'rgba(' + palette.mistRgb + ',0)');
                ctx.globalAlpha = 1;
                ctx.fillStyle = mg;
                ctx.beginPath();
                ctx.arc(mp.x, mp.y, rad, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }

          // Crisp snow puffs
          if (puffs.length > 0) {
            ctx.fillStyle = 'rgb(' + palette.puffRgb + ')';
            for (let i = puffs.length - 1; i >= 0; i--) {
              const pf = puffs[i];
              pf.life += dt;
              if (pf.life > pf.max) {
                puffs.splice(i, 1);
                continue;
              }
              pf.vy += 70 * dt;
              pf.x += pf.vx * dt;
              pf.y += pf.vy * dt;
              ctx.globalAlpha = clamp01(palette.puffAlphaScale * (1 - pf.life / pf.max));
              ctx.beginPath();
              ctx.arc(pf.x, pf.y, pf.r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Draw accumulated snowdrift ridge
        ctx.globalAlpha = 1;
        if (pathDirty || !cachedPath) {
          const p = new Path2D();
          p.moveTo(ridge.x + edgeInset, ridge.y + cornerDrop[edgeInset] + 0.6);
          for (let i = edgeInset; i < len - edgeInset; i++) {
            p.lineTo(ridge.x + i, ridge.y + cornerDrop[i] - drift[i]);
          }
          for (let i = len - edgeInset - 1; i >= edgeInset; i--) {
            p.lineTo(ridge.x + i, ridge.y + cornerDrop[i] + 0.6);
          }
          p.closePath();
          cachedPath = p;
          pathDirty = false;
        }

        if (
          !cachedGrad ||
          cachedGradCtx !== ctx ||
          cachedGradPalette !== palette ||
          cachedGradY !== ridge.y ||
          cachedGradScale !== depthScale
        ) {
          const grad = ctx.createLinearGradient(0, ridge.y - (12 + 2.4) * depthScale, 0, ridge.y + 3);
          grad.addColorStop(0, palette.driftTopRgba);
          grad.addColorStop(1, palette.driftBottomRgba);
          cachedGrad = grad;
          cachedGradCtx = ctx;
          cachedGradPalette = palette;
          cachedGradY = ridge.y;
          cachedGradScale = depthScale;
        }

        ctx.fillStyle = cachedGrad;
        ctx.fill(cachedPath);
        if (palette.driftStrokeRgba) {
          ctx.strokeStyle = palette.driftStrokeRgba;
          ctx.lineWidth = 0.75;
          ctx.stroke(cachedPath);
        }
      },
    };
  }

  // ============================================================================
  // 5. Multi-Source Context Length Reader
  // ============================================================================
  function getConversationKey(composerOuter) {
    const scope = composerOuter && composerOuter.closest ? composerOuter.closest('[data-cascade-id]') : null;
    const cascadeEl = scope || document.querySelector('[data-cascade-id]');
    const cid = cascadeEl ? cascadeEl.getAttribute('data-cascade-id') || '' : '';
    return cid + '|' + window.location.pathname + window.location.search;
  }

  function readNativeContextRing(composerOuter) {
    // Prefer ring inside this composer, otherwise global visible ring
    const btn =
      (composerOuter && composerOuter.querySelector('[data-testid="context-usage-indicator"]')) ||
      document.querySelector('[data-testid="context-usage-indicator"]');
    if (!btn) return null;

    const aria = btn.getAttribute('aria-label') || '';
    const compacted = /compact|压缩|壓縮/i.test(aria);
    let ariaFrac = null;
    const pctMatch = aria.match(/(\d+(?:\.\d+)?)\s*%/);
    if (pctMatch) {
      ariaFrac = clamp01(Number.parseFloat(pctMatch[1]) / 100);
    }

    // Exact float fraction from the 2nd SVG progress circle (gve component)
    let svgFrac = null;
    const circles = btn.querySelectorAll('svg circle');
    if (circles.length >= 2) {
      const prog = circles[1];
      const dashArray = Number.parseFloat(
        prog.getAttribute('stroke-dasharray') || window.getComputedStyle(prog).strokeDasharray
      );
      const dashOffset = Number.parseFloat(
        prog.getAttribute('stroke-dashoffset') || window.getComputedStyle(prog).strokeDashoffset
      );
      if (Number.isFinite(dashArray) && dashArray > 0 && Number.isFinite(dashOffset)) {
        svgFrac = clamp01(1 - dashOffset / dashArray);
      }
    }

    const fraction = svgFrac !== null ? svgFrac : ariaFrac;
    if (fraction === null) return null;

    return {
      fraction: compacted ? 0 : fraction,
      rawFraction: fraction,
      compacted,
      source: 'native-ring',
      sourceLabel: '原生上下文环',
      percent: Math.round(fraction * 100),
      detail: aria || Math.round(fraction * 100) + '%',
    };
  }

  function readOpenContextPanel() {
    const panel = document.querySelector('[data-testid="context-usage-panel"]');
    if (!panel) return null;
    const txt = panel.textContent || '';
    const m = txt.match(/(\d+(?:\.\d+)?)\s*%\s*(?:used|of the context|已用|已使用)/i);
    if (!m) return null;
    const fraction = clamp01(Number.parseFloat(m[1]) / 100);
    const compacted = /compact|压缩|壓縮/i.test(txt);
    return {
      fraction: compacted ? 0 : fraction,
      rawFraction: fraction,
      compacted,
      source: 'native-panel',
      sourceLabel: '原生详情面板',
      percent: Math.round(fraction * 100),
      detail: m[0],
    };
  }

  function probeReactFiberContext(node) {
    if (!node) return null;
    let fiberKey = null;
    try {
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) {
        if (keys[i].startsWith('__reactFiber$') || keys[i].startsWith('__reactInternalInstance$')) {
          fiberKey = keys[i];
          break;
        }
      }
    } catch (_) {
      return null;
    }
    if (!fiberKey) return null;

    let cur = node[fiberKey];
    let hops = 0;
    while (cur && hops < 42) {
      hops++;
      try {
        const props = cur.memoizedProps;
        if (props && typeof props === 'object') {
          if (typeof props.fraction === 'number' && Number.isFinite(props.fraction)) {
            return {
              fraction: clamp01(props.fraction),
              rawFraction: clamp01(props.fraction),
              compacted: Boolean(props.compactedSinceLastCall),
              source: 'react-fiber',
              sourceLabel: 'React 状态',
              percent: Math.round(clamp01(props.fraction) * 100),
              detail: 'fiber.fraction',
            };
          }
          if (props.summary && typeof props.summary.usedFraction === 'number') {
            const uf = clamp01(props.summary.usedFraction);
            const comp = Boolean(props.summary.compactedSinceLastCall);
            return {
              fraction: comp ? 0 : uf,
              rawFraction: uf,
              compacted: comp,
              source: 'react-fiber',
              sourceLabel: 'React 状态',
              percent: Math.round(uf * 100),
              detail:
                props.summary.usedTokens && props.summary.maxTokens
                  ? Math.round(props.summary.usedTokens / 1000) + 'K / ' + Math.round(props.summary.maxTokens / 1000) + 'K'
                  : Math.round(uf * 100) + '%',
            };
          }
        }
      } catch (_) {
        // ignore read errors
      }
      cur = cur.return;
    }
    return null;
  }

  function estimateTokensFromText(text) {
    if (!text) return 0;
    let cjk = 0;
    let other = 0;
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (
        (code >= 0x4e00 && code <= 0x9fff) ||
        (code >= 0x3040 && code <= 0x30ff) ||
        (code >= 0xac00 && code <= 0xd7af)
      ) {
        cjk++;
      } else {
        other++;
      }
    }
    return Math.round(cjk / 1.5 + other / 3.8);
  }

  function estimateContextFromDom(composerOuter, fallbackMaxTokens) {
    const root =
      (composerOuter &&
        composerOuter.closest &&
        composerOuter.closest('[data-testid="conversation-view"], [data-cascade-id], main')) ||
      document.querySelector('[data-testid="conversation-view"], [data-cascade-id]') ||
      document.querySelector('main');

    if (!root) {
      return {
        fraction: 0.02,
        rawFraction: 0.02,
        compacted: false,
        source: 'dom-estimate',
        sourceLabel: '对话估算',
        percent: 2,
        detail: '空对话',
      };
    }

    const msgNodes = root.querySelectorAll(
      '[data-testid="user-message"], [data-testid="agent-response"], [data-testid="planner-response-text"], [data-testid="user-message-content"]'
    );
    const toolNodes = root.querySelectorAll(
      '[data-testid="tool-group-collapsible"], [data-testid="thinking-collapsible-trigger"], [data-testid="worked-for-collapsible"], [data-testid="step-plan-chip"]'
    );

    let textLen = 0;
    let estTokens = 0;
    if (msgNodes.length > 0) {
      const seen = new Set();
      for (let i = 0; i < msgNodes.length; i++) {
        const n = msgNodes[i];
        // Avoid double-counting nested message nodes
        let nested = false;
        for (let p = n.parentElement; p && p !== root; p = p.parentElement) {
          if (seen.has(p)) {
            nested = true;
            break;
          }
        }
        if (nested) continue;
        seen.add(n);
        const t = n.textContent || '';
        textLen += t.length;
        estTokens += estimateTokensFromText(t);
      }
      // Collapsed tool/thought blocks carry significant hidden context (file reads, command outputs)
      estTokens += toolNodes.length * 900;
      if (seen.size > 0) estTokens += 4500; // base system & tool schema overhead
    } else {
      // Fallback: measure text inside scroll viewport excluding composer
      const viewport =
        root.querySelector('[data-testid="autoscroll-viewport"], [data-ag-autoscroll="true"], .overflow-y-auto') ||
        root;
      const cloneText = viewport.textContent || '';
      const composerText = composerOuter ? composerOuter.textContent || '' : '';
      textLen = Math.max(0, cloneText.length - composerText.length);
      estTokens = textLen > 0 ? Math.round(textLen / 3.2) + 3000 : 0;
    }

    const cap = Math.max(16000, Number(fallbackMaxTokens) || 128000);
    const fraction = clamp01(estTokens / cap);
    return {
      fraction,
      rawFraction: fraction,
      compacted: false,
      source: 'dom-estimate',
      sourceLabel: '对话估算',
      percent: Math.round(fraction * 100),
      detail: '~' + (estTokens >= 1000 ? (estTokens / 1000).toFixed(1) + 'K' : String(estTokens)) + ' / ' + Math.round(cap / 1000) + 'K',
    };
  }

  function readContextState(composerOuter, settings) {
    // 1. Native context usage ring (exact float from SVG + compacted flag from aria-label)
    const ring = readNativeContextRing(composerOuter);
    if (ring) return ring;

    // 2. Open context usage popover panel
    const panel = readOpenContextPanel();
    if (panel) return panel;

    // 3. Safe read-only React Fiber probe (when ring is hidden or not yet painted)
    const fiberHit = probeReactFiberContext(composerOuter);
    if (fiberHit) return fiberHit;

    // 4. Fallback DOM conversation token estimator (CLI Remote Control / hidden ring)
    return estimateContextFromDom(composerOuter, settings.fallbackMaxTokens);
  }

  // ============================================================================
  // 6. Styles (Trusted Types safe: style.textContent)
  // ============================================================================
  function injectGlobalStyles() {
    if (document.getElementById('agy-us-snow-styles')) return;
    const css = [
      '.agy-us-snow-host {',
      '  position: absolute;',
      '  inset: 0;',
      '  pointer-events: none;',
      '  z-index: 2;',
      '  contain: layout;',
      '}',
      '.agy-us-snow-canvas {',
      '  position: absolute;',
      '  display: block;',
      '  pointer-events: none;',
      '}',
      '.agy-us-snow-ridge-hit {',
      '  position: absolute;',
      '  left: 12px;',
      '  right: 12px;',
      '  height: 14px;',
      '  pointer-events: auto;',
      '  cursor: pointer;',
      '  touch-action: pan-y;',
      '  -webkit-tap-highlight-color: transparent;',
      '}',
      '.agy-us-frost-host {',
      '  position: absolute;',
      '  inset: 0;',
      '  z-index: -1;',
      '  pointer-events: none;',
      '  overflow: hidden;',
      '  border-radius: inherit;',
      '}',
      '.agy-us-frost-canvas {',
      '  position: absolute;',
      '  left: 0;',
      '  top: 0;',
      '  display: block;',
      '  pointer-events: none;',
      '}',
      '.agy-us-ctrl-btn {',
      '  position: absolute;',
      '  top: -26px;',
      '  right: 6px;',
      '  z-index: 5;',
      '  width: 24px;',
      '  height: 24px;',
      '  border-radius: 9999px;',
      '  border: 1px solid rgba(148, 163, 184, 0.35);',
      '  background: rgba(24, 24, 28, 0.62);',
      '  color: #dbeafe;',
      '  font-size: 12px;',
      '  line-height: 1;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  pointer-events: auto;',
      '  cursor: pointer;',
      '  opacity: 0.48;',
      '  backdrop-filter: blur(8px);',
      '  -webkit-backdrop-filter: blur(8px);',
      '  transition: opacity 160ms ease, transform 160ms ease, background-color 160ms ease;',
      '  -webkit-tap-highlight-color: transparent;',
      '  padding: 0;',
      '}',
      '.agy-us-ctrl-btn::before {',
      '  content: "";',
      '  position: absolute;',
      '  inset: -8px;',
      '}',
      '.agy-us-ctrl-btn:hover, .agy-us-ctrl-btn[data-open="true"] {',
      '  opacity: 1;',
      '  transform: scale(1.06);',
      '}',
      '.agy-us-ctrl-btn[data-light="true"] {',
      '  background: rgba(255, 255, 255, 0.78);',
      '  color: #3b82f6;',
      '  border-color: rgba(92, 152, 216, 0.42);',
      '}',
      '.agy-us-ctrl-btn[data-compact="true"] {',
      '  top: -28px;',
      '  right: 4px;',
      '  width: 26px;',
      '  height: 26px;',
      '}',
      '.agy-us-popover {',
      '  position: fixed;',
      '  z-index: 2147483000;',
      '  width: 272px;',
      '  max-width: calc(100vw - 24px);',
      '  border-radius: 14px;',
      '  padding: 12px 14px;',
      '  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Google Sans Text", system-ui, sans-serif;',
      '  font-size: 12.5px;',
      '  line-height: 1.4;',
      '  color: #e5e7eb;',
      '  background: rgba(22, 24, 30, 0.92);',
      '  border: 1px solid rgba(148, 163, 184, 0.25);',
      '  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);',
      '  backdrop-filter: blur(18px);',
      '  -webkit-backdrop-filter: blur(18px);',
      '  pointer-events: auto;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '}',
      '.agy-us-popover[data-sheet="true"] {',
      '  left: 10px !important;',
      '  right: 10px !important;',
      '  top: auto !important;',
      '  bottom: calc(12px + env(safe-area-inset-bottom, 0px)) !important;',
      '  width: auto !important;',
      '  max-width: none !important;',
      '  border-radius: 18px;',
      '  padding: 14px 16px;',
      '}',
      '.agy-us-popover[data-light="true"] {',
      '  color: #1f2937;',
      '  background: rgba(255, 255, 255, 0.94);',
      '  border-color: rgba(92, 152, 216, 0.32);',
      '  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.14);',
      '}',
      '.agy-us-pop-header {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  margin-bottom: 8px;',
      '  font-weight: 600;',
      '  font-size: 13px;',
      '}',
      '.agy-us-pop-stat {',
      '  font-size: 11.5px;',
      '  opacity: 0.82;',
      '  background: rgba(148, 163, 184, 0.12);',
      '  border-radius: 8px;',
      '  padding: 6px 8px;',
      '  margin-bottom: 10px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 2px;',
      '}',
      '.agy-us-pop-row {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  padding: 5px 0;',
      '}',
      '.agy-us-pop-switch {',
      '  appearance: none;',
      '  -webkit-appearance: none;',
      '  width: 34px;',
      '  height: 20px;',
      '  border-radius: 999px;',
      '  background: rgba(148, 163, 184, 0.35);',
      '  position: relative;',
      '  cursor: pointer;',
      '  transition: background-color 150ms ease;',
      '  border: none;',
      '  flex-shrink: 0;',
      '}',
      '.agy-us-pop-switch::after {',
      '  content: "";',
      '  position: absolute;',
      '  top: 2px;',
      '  left: 2px;',
      '  width: 16px;',
      '  height: 16px;',
      '  border-radius: 50%;',
      '  background: #fff;',
      '  transition: transform 150ms ease;',
      '  box-shadow: 0 1px 3px rgba(0,0,0,0.3);',
      '}',
      '.agy-us-pop-switch:checked {',
      '  background: #60a5fa;',
      '}',
      '.agy-us-pop-switch:checked::after {',
      '  transform: translateX(14px);',
      '}',
      '.agy-us-pop-pills {',
      '  display: flex;',
      '  gap: 5px;',
      '  margin-top: 4px;',
      '  margin-bottom: 8px;',
      '}',
      '.agy-us-pill {',
      '  flex: 1;',
      '  padding: 4px 6px;',
      '  font-size: 11px;',
      '  border-radius: 7px;',
      '  border: 1px solid rgba(148, 163, 184, 0.28);',
      '  background: transparent;',
      '  color: inherit;',
      '  cursor: pointer;',
      '  text-align: center;',
      '  transition: background-color 120ms ease, border-color 120ms ease;',
      '}',
      '.agy-us-pill[data-active="true"] {',
      '  background: rgba(96, 165, 250, 0.22);',
      '  border-color: #60a5fa;',
      '  font-weight: 600;',
      '}',
      '.agy-us-pop-actions {',
      '  display: flex;',
      '  gap: 6px;',
      '  margin-top: 8px;',
      '  padding-top: 8px;',
      '  border-top: 1px solid rgba(148, 163, 184, 0.2);',
      '}',
      '.agy-us-action-btn {',
      '  flex: 1;',
      '  padding: 6px 8px;',
      '  font-size: 11.5px;',
      '  border-radius: 8px;',
      '  border: 1px solid rgba(148, 163, 184, 0.28);',
      '  background: rgba(148, 163, 184, 0.14);',
      '  color: inherit;',
      '  cursor: pointer;',
      '}',
      '.agy-us-action-btn:active {',
      '  transform: scale(0.97);',
      '}',
    ].join('\n');

    const styleEl = document.createElement('style');
    styleEl.id = 'agy-us-snow-styles';
    styleEl.textContent = css;
    (document.head || document.documentElement).appendChild(styleEl);
  }

  // ============================================================================
  // 7. Per-Composer Snow & Frost Attachment Controller
  // ============================================================================
  class ComposerSnowAttachment {
    constructor(outerEl, cardEl, settings, onOpenPopover) {
      this.outerEl = outerEl;
      this.cardEl = cardEl;
      this.settings = settings;
      this.onOpenPopover = onOpenPopover;

      this.destroyed = false;
      this.isVisible = true;
      this.isLight = detectIsLightTheme(cardEl);

      this.snowEngine = createSnowEngine();
      this.snowEngine.setDepthScale(settings.depthScale);

      this.snowCtx = null;
      this.frostCtx = null;
      this.dpr = getDpr();
      this.lastOuterW = -1;
      this.lastThemeOffset = -1;
      this.lastRadius = -1;
      this.lastBleedL = -1;
      this.lastBleedR = -1;
      this.lastCompact = null;
      this.lastCardW = -1;
      this.lastCardH = -1;
      this.topRightRadius = 20;
      this.bottomLeftRadius = 20;

      // Snow loop state
      this.snowRaf = 0;
      this.snowTimer = null;
      this.lastFrameTs = 0;

      // Frost state
      this.frostRaf = 0;
      this.frostLastTs = 0;
      this.frostTargetGrow = 1;
      this.frostCurGrow = 1;

      // Text & context tracking
      this.lastTextLen = 0;
      this.lastTypePuffAt = 0;
      this.lastConvKey = '';
      this.lastContext = {
        fraction: 0,
        rawFraction: 0,
        compacted: false,
        source: 'dom-estimate',
        sourceLabel: '初始化',
        percent: 0,
        detail: '--',
      };
      this.prevCompacted = false;
      this.lastTapAt = 0;

      this.mountDom();
      this.bindEvents();
      this.syncContext(true);
      this.syncGeometry(true);
      this.syncVisibilityAndRun();
    }

    getEditorEl() {
      return (
        this.cardEl.querySelector('[data-testid="agent-input-box"]') ||
        this.cardEl.querySelector('[contenteditable="true"][role="textbox"]') ||
        this.cardEl.querySelector('[contenteditable="true"]') ||
        this.cardEl.querySelector('textarea')
      );
    }

    getInputTextLength() {
      const ed = this.getEditorEl();
      if (!ed) return 0;
      if (ed.tagName === 'TEXTAREA' || ed.tagName === 'INPUT') {
        return (ed.value || '').trim().length;
      }
      // Lexical empty editor often has a single zero-width or '\n'
      const raw = (ed.textContent || '').replace(/[\u200B\uFEFF\n\r]/g, '');
      return raw.trim().length;
    }

    mountDom() {
      // Ensure outer container is positioned & won't clip the -96px snowfall zone
      const outerStyle = window.getComputedStyle(this.outerEl);
      if (outerStyle.position === 'static') {
        this.outerEl.style.position = 'relative';
      }
      if (outerStyle.overflowY === 'hidden' || outerStyle.overflow === 'hidden') {
        this.outerEl.style.overflow = 'visible';
      }

      // Ensure card creates its own stacking context so frost z-index: -1 sits above card bg and below text
      const cardStyle = window.getComputedStyle(this.cardEl);
      if (cardStyle.position === 'static') {
        this.cardEl.style.position = 'relative';
      }
      if (cardStyle.zIndex === 'auto') {
        this.cardEl.style.isolation = 'isolate';
      }

      // 1. Snow overlay host (placed before cardEl, matching AGY 2.0 beforeCard slot)
      this.snowCanvas = createEl('canvas', {
        className: 'agy-us-snow-canvas',
        'aria-hidden': 'true',
      });

      this.ridgeHit = createEl('div', {
        className: 'agy-us-snow-ridge-hit',
        title: '轻触扫雪 / 双击打开雪花设置',
      });

      this.ctrlBtn = createEl('button', {
        type: 'button',
        className: 'agy-us-ctrl-btn',
        'aria-label': 'Antigravity Snow Settings',
        textContent: '❄',
        onClick: (ev) => {
          ev.stopPropagation();
          this.onOpenPopover(this, this.ctrlBtn);
        },
      });

      this.snowHost = createEl(
        'div',
        {
          className: 'agy-us-snow-host',
          'data-agy-us-snow': '1',
          'data-context-fraction': '0.00',
        },
        [this.snowCanvas, this.ridgeHit, this.ctrlBtn]
      );

      if (this.cardEl && this.cardEl.parentNode === this.outerEl) {
        this.outerEl.insertBefore(this.snowHost, this.cardEl);
      } else {
        this.outerEl.insertBefore(this.snowHost, this.outerEl.firstChild);
      }

      // 2. Corner frost overlay host (placed inside cardEl as first child)
      this.frostCanvas = createEl('canvas', {
        className: 'agy-us-frost-canvas',
        'aria-hidden': 'true',
      });

      this.frostHost = createEl(
        'div',
        {
          className: 'agy-us-frost-host',
          'data-agy-us-frost': '1',
          'aria-hidden': 'true',
        },
        [this.frostCanvas]
      );

      this.cardEl.insertBefore(this.frostHost, this.cardEl.firstChild);

      this.applySettingsVisuals();
    }

    bindEvents() {
      // ResizeObserver for automatic composer width & height tracking (iPad rotation / Split View / sidebar)
      this.ro = new ResizeObserver(() => {
        if (!this.destroyed) this.syncGeometry(false);
      });
      this.ro.observe(this.outerEl);
      if (this.cardEl !== this.outerEl) this.ro.observe(this.cardEl);

      // IntersectionObserver to pause off-screen composers
      this.io = new IntersectionObserver(
        (entries) => {
          const last = entries[entries.length - 1];
          this.isVisible = last ? Boolean(last.isIntersecting) : true;
          this.syncVisibilityAndRun();
        },
        { rootMargin: '120px' }
      );
      this.io.observe(this.snowHost);

      // Typing, iPad QuickType/dictation, and Send-button puff detection
      this._onInput = () => this.handleTextChange();
      this._onKeyDown = (ev) => {
        if (ev.key === 'Enter' && !ev.shiftKey) {
          window.setTimeout(() => this.handleTextChange(), 40);
        } else {
          this.handleTextChange();
        }
      };
      this._onCardClick = () => {
        // Catches iPad touch taps on the Send button when Lexical clears the editor
        window.setTimeout(() => this.handleTextChange(), 55);
      };
      this.cardEl.addEventListener('input', this._onInput, true);
      this.cardEl.addEventListener('compositionend', this._onInput, true);
      this.cardEl.addEventListener('keydown', this._onKeyDown, true);
      this.cardEl.addEventListener('click', this._onCardClick, true);

      // Lightweight MutationObserver on editor for dictation / programmatic clears
      const editorEl = this.getEditorEl();
      this.editorMo = null;
      if (editorEl) {
        this.editorMo = new MutationObserver(() => {
          if (!this.destroyed) this.handleTextChange();
        });
        this.editorMo.observe(editorEl, {
          characterData: true,
          childList: true,
          subtree: true,
        });
      }

      // Interactive ridge tap/swipe to brush off snow on iPad touchscreens!
      this._onRidgePointerDown = (ev) => {
        const now = performance.now();
        if (now - this.lastTapAt < 320) {
          // Double tap opens settings popover
          this.lastTapAt = 0;
          this.onOpenPopover(this, this.ridgeHit);
          return;
        }
        this.lastTapAt = now;
        this.brushSnowAtClientX(ev.clientX, 10);
      };
      this._onRidgePointerMove = (ev) => {
        if (ev.buttons > 0 || ev.pointerType === 'touch') {
          const now = performance.now();
          if (now - this.lastTypePuffAt > 65) {
            this.lastTypePuffAt = now;
            this.brushSnowAtClientX(ev.clientX, 6);
          }
        }
      };
      this.ridgeHit.addEventListener('pointerdown', this._onRidgePointerDown, { passive: true });
      this.ridgeHit.addEventListener('pointermove', this._onRidgePointerMove, { passive: true });

      // Theme & body attribute observer
      this.themeMo = new MutationObserver(() => {
        const nextLight = detectIsLightTheme(this.cardEl);
        if (nextLight !== this.isLight) {
          this.isLight = nextLight;
          this.applySettingsVisuals();
          this.drawFrostOnce();
          this.drawSnowStatic();
        }
        this.syncGeometry(false);
      });
      if (document.body) {
        this.themeMo.observe(document.body, {
          attributes: true,
          attributeFilter: ['class', 'data-agy-theme', 'style'],
        });
      }

      // Context polling (lightweight: checks native ring / DOM every 1200ms)
      this.contextTimer = window.setInterval(() => {
        if (!this.destroyed && !document.hidden && this.isVisible) {
          this.syncContext(false);
        }
      }, 1200);

      // Window / visualViewport resize (iPad virtual keyboard & rotation)
      this._onViewportResize = () => {
        if (!this.destroyed) this.syncGeometry(false);
      };
      window.addEventListener('resize', this._onViewportResize, { passive: true });
      window.addEventListener('orientationchange', this._onViewportResize, { passive: true });
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', this._onViewportResize, { passive: true });
        window.visualViewport.addEventListener('scroll', this._onViewportResize, { passive: true });
      }

      // Visibility & context restore
      this._onVisChange = () => {
        if (document.hidden) {
          this.stopLoops();
        } else {
          this.syncGeometry(true);
          this.syncContext(false);
          this.syncVisibilityAndRun();
        }
      };
      this._onPageShow = () => {
        if (!this.destroyed) {
          this.syncGeometry(true);
          this.syncContext(false);
          this.syncVisibilityAndRun();
        }
      };
      document.addEventListener('visibilitychange', this._onVisChange);
      window.addEventListener('pageshow', this._onPageShow, { passive: true });

      this._onContextRestored = () => this.syncGeometry(true);
      this.snowCanvas.addEventListener('contextrestored', this._onContextRestored);
      this.frostCanvas.addEventListener('contextrestored', this._onContextRestored);

      // Initial text length state
      this.lastTextLen = this.getInputTextLength();
      this.frostTargetGrow = calcFrostGrowForTextLen(this.lastTextLen);
      this.frostCurGrow = this.frostTargetGrow;
    }

    brushSnowAtClientX(clientX, count) {
      if (!this.settings.enabled || !this.settings.snowEnabled || !this.settings.puffsEnabled) return;
      const rect = this.outerEl.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = clamp01((clientX - rect.left) / rect.width);
      this.snowEngine.puff(count, 0.55, false, ratio);
      this.scheduleSnowStep();
    }

    handleTextChange() {
      if (this.destroyed || !this.settings.enabled) return;
      const len = this.getInputTextLength();
      const prevLen = this.lastTextLen;
      this.lastTextLen = len;

      // 1. Update corner frost melt/regrow
      const nextGrow = calcFrostGrowForTextLen(len);
      if (nextGrow !== this.frostTargetGrow) {
        this.frostTargetGrow = nextGrow;
        if (isReducedMotionPreferred(this.settings)) {
          this.frostCurGrow = nextGrow;
          this.drawFrostOnce();
        } else {
          this.scheduleFrostStep();
        }
      }

      // 2. Trigger authentic AGY 2.0 snow puffs on typing or send/clear
      if (
        this.settings.snowEnabled &&
        this.settings.puffsEnabled &&
        !isReducedMotionPreferred(this.settings) &&
        this.isVisible &&
        !document.hidden
      ) {
        const now = performance.now();
        let triggered = false;
        if (len === 0 && prevLen >= 2) {
          this.snowEngine.puff(22, 0.04, false, NaN);
          triggered = true;
        } else if (len > 0 && now - this.lastTypePuffAt > 90) {
          this.lastTypePuffAt = now;
          this.snowEngine.puff(5, 0.74, false, NaN);
          triggered = true;
        }
        if (triggered) this.scheduleSnowStep();
      }
    }

    syncContext(forceSnap) {
      const convKey = getConversationKey(this.outerEl);
      const switchedConv = this.lastConvKey !== '' && convKey !== this.lastConvKey;
      this.lastConvKey = convKey;

      const info = readContextState(this.outerEl, this.settings);
      this.lastContext = info;

      const justCompacted = info.compacted && !this.prevCompacted;
      this.prevCompacted = info.compacted;

      this.snowHost.setAttribute('data-context-fraction', info.fraction.toFixed(2));
      this.snowEngine.setContextFraction(info.fraction, {
        compacted: justCompacted,
        snap: Boolean(forceSnap || switchedConv || isReducedMotionPreferred(this.settings) || document.hidden || !this.isVisible),
      });

      if (justCompacted) {
        this.scheduleSnowStep();
      } else if (isReducedMotionPreferred(this.settings)) {
        this.drawSnowStatic();
      }
    }

    syncGeometry(force) {
      if (this.destroyed || !this.outerEl.isConnected) return false;
      const dpr = getDpr();
      const outerRect = this.outerEl.getBoundingClientRect();
      const outerW = Math.round(this.outerEl.clientWidth || outerRect.width);
      const cardW = Math.round(this.cardEl.clientWidth);
      const cardH = Math.round(this.cardEl.clientHeight);
      if (outerW <= 0) return false;

      const hasAgyTheme = Boolean(document.body && document.body.hasAttribute('data-agy-theme'));
      const themeOffset = hasAgyTheme ? 5 : 0;
      const outerCs = window.getComputedStyle(this.outerEl);
      const cardCs = window.getComputedStyle(this.cardEl);

      const topLeftR = parseRadius(outerCs, 'borderTopLeftRadius', hasAgyTheme ? 21 : 16) + themeOffset;
      this.topRightRadius = parseRadius(cardCs, 'borderTopRightRadius', 16);
      this.bottomLeftRadius = parseRadius(cardCs, 'borderBottomLeftRadius', 16);

      // Detect iOS portrait / narrow mobile-layout viewport
      const vpW = (window.visualViewport && window.visualViewport.width) || window.innerWidth;
      const vpH = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
      const isCompact = Boolean(
        vpW <= 520 ||
          outerW <= 440 ||
          (vpH > vpW && vpW <= 600 && document.querySelector('[data-testid="mobile-layout"]'))
      );

      // Dynamic horizontal bleed: up to 16px on desktop/wide iPad, clamped on narrow portrait to avoid horizontal overflow!
      const bleedL = Math.min(isCompact ? 10 : 16, Math.max(0, Math.floor(outerRect.left)));
      const bleedR = Math.min(isCompact ? 10 : 16, Math.max(0, Math.floor(vpW - outerRect.right)));

      const snowChanged =
        force ||
        outerW !== this.lastOuterW ||
        themeOffset !== this.lastThemeOffset ||
        topLeftR !== this.lastRadius ||
        bleedL !== this.lastBleedL ||
        bleedR !== this.lastBleedR ||
        isCompact !== this.lastCompact ||
        dpr !== this.dpr;

      const frostChanged = force || cardW !== this.lastCardW || cardH !== this.lastCardH || dpr !== this.dpr;

      this.dpr = dpr;

      if (snowChanged) {
        this.lastOuterW = outerW;
        this.lastThemeOffset = themeOffset;
        this.lastRadius = topLeftR;
        this.lastBleedL = bleedL;
        this.lastBleedR = bleedR;
        this.lastCompact = isCompact;

        const canvasW = outerW + bleedL + bleedR;
        const canvasH = isCompact ? 84 : 124;
        const ridgeY = isCompact ? 64 : 96;
        this.snowCanvas.style.left = -bleedL + 'px';
        this.snowCanvas.style.top = -(themeOffset + ridgeY) + 'px';
        this.ridgeHit.style.top = -(themeOffset + 14) + 'px';
        this.ctrlBtn.setAttribute('data-compact', isCompact ? 'true' : 'false');

        this.snowEngine.setCompactMode(isCompact);
        this.snowCtx = setupCanvas2d(this.snowCanvas, canvasW, canvasH, dpr);
        this.snowEngine.resize(canvasW, canvasH, {
          x: bleedL - themeOffset,
          y: ridgeY,
          w: outerW + themeOffset * 2,
          cornerRadiusPx: topLeftR,
        });
        this.drawSnowStatic();
      }

      if (frostChanged && cardW > 0 && cardH > 0) {
        this.lastCardW = cardW;
        this.lastCardH = cardH;
        this.frostCtx = setupCanvas2d(this.frostCanvas, cardW, cardH, dpr);
        this.drawFrostOnce();
      }

      return snowChanged || frostChanged;
    }

    applySettingsVisuals() {
      const snowOn = this.settings.enabled && this.settings.snowEnabled;
      const frostOn = this.settings.enabled && this.settings.frostEnabled;

      this.snowCanvas.style.display = snowOn ? 'block' : 'none';
      this.ridgeHit.style.display = snowOn ? 'block' : 'none';
      this.frostHost.style.display = frostOn ? 'block' : 'none';
      this.ctrlBtn.style.display = this.settings.showControlButton ? 'flex' : 'none';
      this.ctrlBtn.setAttribute('data-light', this.isLight ? 'true' : 'false');

      this.snowEngine.setDepthScale(this.settings.depthScale);
      if (frostOn) this.drawFrostOnce();
      if (snowOn) this.drawSnowStatic();
      this.syncVisibilityAndRun();
    }

    drawFrostOnce() {
      if (!this.frostCtx || this.lastCardW <= 0 || this.lastCardH <= 0) return;
      if (!this.settings.enabled || !this.settings.frostEnabled) {
        this.frostCtx.clearRect(0, 0, this.lastCardW, this.lastCardH);
        return;
      }
      resetCanvasTransform(this.frostCtx, this.dpr);
      const pal = this.isLight ? FROST_LIGHT : FROST_DARK;
      renderFrostOverlay(
        this.frostCtx,
        this.lastCardW,
        this.lastCardH,
        this.frostCurGrow,
        this.topRightRadius,
        this.bottomLeftRadius,
        pal
      );
    }

    drawSnowStatic() {
      if (!this.snowCtx || !this.settings.enabled || !this.settings.snowEnabled) return;
      resetCanvasTransform(this.snowCtx, this.dpr);
      const pal = this.isLight ? SNOW_LIGHT : SNOW_DARK;
      this.snowEngine.stepAndDraw(this.snowCtx, 0, 0, pal, false);
    }

    scheduleFrostStep() {
      if (this.destroyed || document.hidden || !this.settings.enabled || !this.settings.frostEnabled) return;
      if (this.frostRaf !== 0) return;
      if (Math.abs(this.frostTargetGrow - this.frostCurGrow) <= 0.003) return;

      this.frostLastTs = 0;
      const tick = (ts) => {
        this.frostRaf = 0;
        if (this.destroyed || document.hidden || !this.settings.enabled || !this.settings.frostEnabled) {
          this.frostLastTs = 0;
          return;
        }
        const dt = this.frostLastTs > 0 ? Math.min(0.05, (ts - this.frostLastTs) / 1000) : 0.016;
        this.frostLastTs = ts;
        const delta = this.frostTargetGrow - this.frostCurGrow;
        if (Math.abs(delta) > 0.003) {
          this.frostCurGrow += delta * Math.min(1, dt * (delta > 0 ? 1.1 : 3.4));
          this.drawFrostOnce();
          this.frostRaf = window.requestAnimationFrame(tick);
        } else {
          if (this.frostCurGrow !== this.frostTargetGrow) {
            this.frostCurGrow = this.frostTargetGrow;
            this.drawFrostOnce();
          }
          this.frostLastTs = 0;
        }
      };
      this.frostRaf = window.requestAnimationFrame(tick);
    }

    scheduleSnowStep() {
      if (
        this.destroyed ||
        document.hidden ||
        !this.isVisible ||
        !this.settings.enabled ||
        !this.settings.snowEnabled ||
        isReducedMotionPreferred(this.settings)
      ) {
        return;
      }

      const runFrame = (ts) => {
        this.snowRaf = 0;
        if (
          this.destroyed ||
          document.hidden ||
          !this.isVisible ||
          !this.settings.enabled ||
          !this.settings.snowEnabled ||
          isReducedMotionPreferred(this.settings)
        ) {
          this.lastFrameTs = 0;
          return;
        }

        const dt = this.lastFrameTs > 0 ? Math.min(0.1, (ts - this.lastFrameTs) / 1000) : 0.016;
        this.lastFrameTs = ts;

        if (getDpr() !== this.dpr) this.syncGeometry(true);
        if (this.snowCtx) {
          resetCanvasTransform(this.snowCtx, this.dpr);
          const pal = this.isLight ? SNOW_LIGHT : SNOW_DARK;
          this.snowEngine.stepAndDraw(this.snowCtx, ts / 1000, dt, pal, true);
        }
        this.scheduleSnowStep();
      };

      // Authentic AGY 2.0 pacing: 60fps when puffs are active or user chose smooth60fps; ~14fps (70ms) when calmly snowing
      if (this.settings.smooth60fps || this.snowEngine.hasActivePuffs()) {
        if (this.snowTimer !== null) {
          window.clearTimeout(this.snowTimer);
          this.snowTimer = null;
        }
        if (this.snowRaf === 0) {
          this.snowRaf = window.requestAnimationFrame(runFrame);
        }
      } else if (this.snowRaf === 0 && this.snowTimer === null) {
        this.snowTimer = window.setTimeout(() => {
          this.snowTimer = null;
          if (!this.destroyed && !document.hidden && this.isVisible && this.settings.enabled && this.settings.snowEnabled) {
            if (this.snowRaf === 0) {
              this.snowRaf = window.requestAnimationFrame(runFrame);
            }
          } else {
            this.lastFrameTs = 0;
          }
        }, 70);
      }
    }

    stopLoops() {
      if (this.snowRaf !== 0) {
        window.cancelAnimationFrame(this.snowRaf);
        this.snowRaf = 0;
      }
      if (this.snowTimer !== null) {
        window.clearTimeout(this.snowTimer);
        this.snowTimer = null;
      }
      if (this.frostRaf !== 0) {
        window.cancelAnimationFrame(this.frostRaf);
        this.frostRaf = 0;
      }
      this.lastFrameTs = 0;
      this.frostLastTs = 0;
    }

    syncVisibilityAndRun() {
      if (this.destroyed || document.hidden || !this.isVisible || !this.settings.enabled) {
        this.stopLoops();
        return;
      }
      if (this.settings.snowEnabled) {
        if (isReducedMotionPreferred(this.settings)) {
          this.stopLoops();
          this.drawSnowStatic();
        } else {
          this.scheduleSnowStep();
        }
      } else {
        this.stopLoops();
      }
      if (this.settings.frostEnabled) {
        this.drawFrostOnce();
      }
    }

    triggerDemoShake() {
      if (!this.settings.enabled || !this.settings.snowEnabled) return;
      this.snowEngine.puff(18, 0.25, false, NaN);
      this.scheduleSnowStep();
    }

    triggerDemoCompact() {
      if (!this.settings.enabled || !this.settings.snowEnabled) return;
      this.snowEngine.setContextFraction(0.05, { compacted: true, snap: false });
      this.scheduleSnowStep();
      window.setTimeout(() => {
        if (!this.destroyed) this.syncContext(false);
      }, 2200);
    }

    destroy() {
      if (this.destroyed) return;
      this.destroyed = true;
      this.stopLoops();
      if (this.contextTimer) window.clearInterval(this.contextTimer);
      try {
        this.ro && this.ro.disconnect();
        this.io && this.io.disconnect();
        this.themeMo && this.themeMo.disconnect();
        this.editorMo && this.editorMo.disconnect();
      } catch (_) {}

      this.cardEl.removeEventListener('input', this._onInput, true);
      this.cardEl.removeEventListener('compositionend', this._onInput, true);
      this.cardEl.removeEventListener('keydown', this._onKeyDown, true);
      this.cardEl.removeEventListener('click', this._onCardClick, true);
      this.ridgeHit.removeEventListener('pointerdown', this._onRidgePointerDown);
      this.ridgeHit.removeEventListener('pointermove', this._onRidgePointerMove);
      window.removeEventListener('resize', this._onViewportResize);
      window.removeEventListener('orientationchange', this._onViewportResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', this._onViewportResize);
        window.visualViewport.removeEventListener('scroll', this._onViewportResize);
      }
      document.removeEventListener('visibilitychange', this._onVisChange);
      window.removeEventListener('pageshow', this._onPageShow);
      this.snowCanvas.removeEventListener('contextrestored', this._onContextRestored);
      this.frostCanvas.removeEventListener('contextrestored', this._onContextRestored);

      this.snowHost.remove();
      this.frostHost.remove();
    }
  }

  // ============================================================================
  // 8. Settings Popover (iPad touch-friendly, zero innerHTML)
  // ============================================================================
  function createSettingsPopover(settings, onSettingsChanged) {
    let popEl = null;
    let activeAttachment = null;
    let activeAnchor = null;

    function close() {
      if (popEl) {
        popEl.remove();
        popEl = null;
      }
      if (activeAnchor) {
        activeAnchor.removeAttribute('data-open');
        activeAnchor = null;
      }
      activeAttachment = null;
      document.removeEventListener('pointerdown', onOutsidePointer, true);
    }

    function onOutsidePointer(ev) {
      if (!popEl) return;
      if (popEl.contains(ev.target)) return;
      if (activeAnchor && activeAnchor.contains(ev.target)) return;
      close();
    }

    function makeToggleRow(label, key) {
      const cb = createEl('input', {
        type: 'checkbox',
        className: 'agy-us-pop-switch',
      });
      cb.checked = Boolean(settings[key]);
      cb.addEventListener('change', () => {
        settings[key] = cb.checked;
        saveSettings(settings);
        onSettingsChanged();
      });
      return createEl('label', { className: 'agy-us-pop-row' }, [
        createEl('span', { textContent: label }),
        cb,
      ]);
    }

    function makePillGroup(options, currentVal, onPick) {
      const wrap = createEl('div', { className: 'agy-us-pop-pills' });
      const btns = [];
      for (let i = 0; i < options.length; i++) {
        const opt = options[i];
        const b = createEl('button', {
          type: 'button',
          className: 'agy-us-pill',
          textContent: opt.label,
          'data-active': opt.value === currentVal ? 'true' : 'false',
          onClick: () => {
            for (let j = 0; j < btns.length; j++) {
              btns[j].setAttribute('data-active', btns[j] === b ? 'true' : 'false');
            }
            onPick(opt.value);
          },
        });
        btns.push(b);
        wrap.appendChild(b);
      }
      return wrap;
    }

    function open(attachment, anchorEl) {
      if (popEl && activeAttachment === attachment) {
        close();
        return;
      }
      close();
      activeAttachment = attachment;
      activeAnchor = anchorEl;
      anchorEl.setAttribute('data-open', 'true');

      attachment.syncContext(false);
      const ctxInfo = attachment.lastContext;
      const isLight = attachment.isLight;

      const statBox = createEl('div', { className: 'agy-us-pop-stat' }, [
        createEl('div', {
          textContent: '上下文积雪: ' + ctxInfo.percent + '% · 来源: ' + ctxInfo.sourceLabel + ' (' + ctxInfo.detail + ')',
        }),
        createEl('div', {
          textContent:
            '对话框宽度: ' +
            (attachment.lastOuterW > 0 ? attachment.lastOuterW + 'px' : '--') +
            ' · 圆角: ' +
            Math.round(attachment.lastRadius) +
            'px · DPR: ' +
            attachment.dpr +
            '×',
        }),
      ]);

      const depthLabel = createEl('div', {
        textContent: '积雪厚度与雪量',
        style: { marginTop: '6px', fontSize: '11.5px', opacity: '0.8' },
      });
      const depthPills = makePillGroup(
        [
          { label: '原版 1×', value: 1.0 },
          { label: '深雪 1.6×', value: 1.6 },
          { label: '大雪 2.2×', value: 2.2 },
        ],
        settings.depthScale,
        (val) => {
          settings.depthScale = val;
          saveSettings(settings);
          onSettingsChanged();
        }
      );

      const children = [
        createEl('div', { className: 'agy-us-pop-header' }, [
          createEl('span', { textContent: '❄ AGY 2.0 冬季粒子特效' }),
          createEl('button', {
            type: 'button',
            textContent: '✕',
            style: {
              border: 'none',
              background: 'transparent',
              color: 'inherit',
              cursor: 'pointer',
              fontSize: '13px',
              opacity: '0.7',
              padding: '2px 4px',
            },
            onClick: close,
          }),
        ]),
        statBox,
        makeToggleRow('启用全部特效', 'enabled'),
        makeToggleRow('飘雪与上下文积雪', 'snowEnabled'),
        makeToggleRow('输入框边角霜花', 'frostEnabled'),
        makeToggleRow('打字 / 触摸抖雪粒子', 'puffsEnabled'),
        makeToggleRow('60fps 高帧率模式', 'smooth60fps'),
        depthLabel,
        depthPills,
      ];

      // Show fallback context window picker when estimating from DOM
      if (ctxInfo.source === 'dom-estimate') {
        children.push(
          createEl('div', {
            textContent: '估算上下文上限 (无原生环时生效)',
            style: { marginTop: '4px', fontSize: '11.5px', opacity: '0.8' },
          })
        );
        children.push(
          makePillGroup(
            [
              { label: '128K', value: 128000 },
              { label: '200K', value: 200000 },
              { label: '500K', value: 500000 },
              { label: '1M', value: 1000000 },
            ],
            settings.fallbackMaxTokens,
            (val) => {
              settings.fallbackMaxTokens = val;
              saveSettings(settings);
              attachment.syncContext(false);
              onSettingsChanged();
            }
          )
        );
      }

      children.push(
        createEl('div', { className: 'agy-us-pop-actions' }, [
          createEl('button', {
            type: 'button',
            className: 'agy-us-action-btn',
            textContent: '抖落雪花',
            onClick: () => attachment.triggerDemoShake(),
          }),
          createEl('button', {
            type: 'button',
            className: 'agy-us-action-btn',
            textContent: '模拟 /compact 融雪',
            onClick: () => attachment.triggerDemoCompact(),
          }),
        ])
      );

      const vpW = (window.visualViewport && window.visualViewport.width) || window.innerWidth;
      const vpH = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
      const useSheet = vpW <= 480;

      popEl = createEl(
        'div',
        {
          className: 'agy-us-popover',
          'data-light': isLight ? 'true' : 'false',
          'data-sheet': useSheet ? 'true' : 'false',
        },
        children
      );

      document.body.appendChild(popEl);

      if (!useSheet) {
        // Position above the anchor button, clamped inside viewport for iPad/desktop screens
        const aRect = anchorEl.getBoundingClientRect();
        const pRect = popEl.getBoundingClientRect();
        const left = Math.max(12, Math.min(vpW - pRect.width - 12, aRect.right - pRect.width));
        let top = aRect.top - pRect.height - 10;
        if (top < 12) top = Math.min(vpH - pRect.height - 12, aRect.bottom + 10);
        popEl.style.left = Math.round(left) + 'px';
        popEl.style.top = Math.round(top) + 'px';
      }

      window.setTimeout(() => {
        document.addEventListener('pointerdown', onOutsidePointer, true);
      }, 0);
    }

    return { open, close };
  }

  // ============================================================================
  // 9. Composer Discovery & Lifecycle Manager (SPA + iPad Remote Control aware)
  // ============================================================================
  function findComposerPairs() {
    const pairs = [];
    const seenOuter = new Set();

    function addPair(outerEl, cardEl) {
      if (!outerEl || !cardEl || seenOuter.has(outerEl)) return;
      const rect = outerEl.getBoundingClientRect();
      if (rect.width < 120 || rect.height < 24) return;
      seenOuter.add(outerEl);
      pairs.push({ outerEl, cardEl });
    }

    // Tier 1: Exact AGY 2.0 / Remote Control composer containers
    const primaryOuters = document.querySelectorAll('#antigravity\\.agentSidePanelInputBox, .surface-composer');
    for (let i = 0; i < primaryOuters.length; i++) {
      const outer = primaryOuters[i];
      const card = outer.querySelector(':scope > .surface-composer-card') || outer.querySelector('.surface-composer-card') || outer;
      addPair(outer, card);
    }

    // Tier 2: Fallback discovery from Lexical editor / textbox if class names change
    if (pairs.length === 0) {
      const editors = document.querySelectorAll(
        '[data-testid="agent-input-box"], [data-testid="composer-editor"] [contenteditable="true"], [contenteditable="true"][role="textbox"]'
      );
      for (let i = 0; i < editors.length; i++) {
        const ed = editors[i];
        let card = ed.closest('.surface-composer-card');
        let outer = ed.closest('.surface-composer, #antigravity\\.agentSidePanelInputBox');
        if (!card) {
          // Walk up to the rounded card wrapper
          let cur = ed.parentElement;
          for (let step = 0; step < 6 && cur && cur !== document.body; step++) {
            const cs = window.getComputedStyle(cur);
            const r = Number.parseFloat(cs.borderTopLeftRadius) || 0;
            const rect = cur.getBoundingClientRect();
            if (r >= 10 && rect.width >= 200 && rect.height >= 40) {
              card = cur;
              outer = cur.parentElement && (Number.parseFloat(window.getComputedStyle(cur.parentElement).borderTopLeftRadius) || 0) >= 10
                ? cur.parentElement
                : cur;
              break;
            }
            cur = cur.parentElement;
          }
        }
        if (card) addPair(outer || card, card);
      }
    }

    return pairs;
  }

  function hasNativeSnowOverlay(outerEl) {
    return Boolean(outerEl.querySelector('[data-testid="holiday-snow-overlay"]:not([data-agy-us-snow])'));
  }

  function bootstrap() {
    injectGlobalStyles();

    const settings = loadSettings();
    const attachments = new Map(); // outerEl -> ComposerSnowAttachment

    const popover = createSettingsPopover(settings, () => {
      attachments.forEach((att) => {
        att.settings = settings;
        att.applySettingsVisuals();
      });
    });

    function reconcileComposers() {
      // Remove detached or natively-covered composers
      for (const [outerEl, att] of attachments.entries()) {
        const nativeActive = !settings.overrideNative && hasNativeSnowOverlay(outerEl);
        if (!outerEl.isConnected || !att.cardEl.isConnected || nativeActive) {
          att.destroy();
          attachments.delete(outerEl);
        }
      }

      // Attach to any newly rendered composer (main chat, mobile layout, subagent tab, etc.)
      const pairs = findComposerPairs();
      for (let i = 0; i < pairs.length; i++) {
        const { outerEl, cardEl } = pairs[i];
        if (attachments.has(outerEl)) continue;
        if (!settings.overrideNative && hasNativeSnowOverlay(outerEl)) continue;
        try {
          const att = new ComposerSnowAttachment(outerEl, cardEl, settings, (a, anchor) => popover.open(a, anchor));
          attachments.set(outerEl, att);
        } catch (_) {
          // Fail silently so host UI is never disrupted
        }
      }
    }

    // Debounced MutationObserver to handle Angular -> React Mc2QKe lazy boot and SPA route changes
    let scanTimer = null;
    function scheduleReconcile() {
      if (scanTimer !== null) return;
      scanTimer = window.setTimeout(() => {
        scanTimer = null;
        reconcileComposers();
      }, 180);
    }

    const rootMo = new MutationObserver(scheduleReconcile);
    rootMo.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    window.addEventListener('popstate', scheduleReconcile);
    reconcileComposers();

    // Expose tiny diagnostic handle
    window[INSTANCE_KEY] = {
      version: '1.1.0',
      reconcile: reconcileComposers,
      getAttachments: () => Array.from(attachments.values()),
      destroy: () => {
        popover.close();
        rootMo.disconnect();
        attachments.forEach((att) => att.destroy());
        attachments.clear();
        delete window[INSTANCE_KEY];
      },
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
