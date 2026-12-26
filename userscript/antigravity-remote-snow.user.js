// ==UserScript==
// @name         Antigravity Remote Control 4.1 Elements, Christmas, Agent /theme & Gemini Catgirl FX
// @namespace    https://antigravity.google.com/
// @version      4.1.0-beta.4
// @description  在 iPhone / iPad 与桌面网页版 Antigravity 上实现全站跨明暗主题适配（Carbon / Neon / Helium / 圣诞夜 + Agent /theme 实时自动投用 + 全站背景/侧栏/右侧文件栏/工具栏/Automations/Plugins/RemoteControl 适配）、分模式粒子引擎、精简分页菜单、中英双语切换与高清 6 态 Gemini 猫娘桌宠。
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
  // 1. Constants, Bilingual i18n (ZH / EN) & Mode-Aware Palettes
  // ============================================================================
  const STORAGE_KEY = 'agy_remote_snow_fx_settings_v1';
  const CUSTOM_THEMES_STORAGE_KEY = 'agy_custom_agent_themes_v1';

  const DEFAULT_SETTINGS = {
    enabled: true,
    lang: 'auto', // 'auto' | 'zh' | 'en'
    snowEnabled: true,
    particleStyle: 'auto', // 'auto' | 'snow' | 'carbon' | 'neon' | 'helium' | 'sakura' | 'christmas'
    frostEnabled: true,
    puffsEnabled: true,
    catEnabled: true,
    catScrollRoll: true,
    catStyle: 'chibi', // 'chibi' | 'pixel'
    catSize: 'md', // 'sm' | 'md' | 'lg'
    catBubbles: true,
    elementTheme: 'off', // 'off' | 'carbon' | 'neon' | 'helium' | 'christmas' | 'custom:<id>'
    elementWallpaperMode: 'auto', // 'auto' | 'home' | 'chat' | 'off'
    elementChatColumnEmblem: true,
    elementSyncUi: true,
    agentAutoApply: true,
    smooth60fps: false,
    depthScale: 1.0,
    fallbackMaxTokens: 128000,
    showControlButton: true,
    respectReducedMotion: true,
    overrideNative: false,
  };

  const I18N = Object.freeze({
    zh: {
      title: '✦ AGY 4.1 主题 · 粒子 · 猫娘',
      tabTheme: '🎨 主题',
      tabFx: '✨ 特效',
      tabPet: '🐱 猫娘',
      langSwitch: 'EN',
      themeBuiltIn: '内置主题 (自动跨明暗全站适配)',
      themeOff: '原生',
      themeCarbon: '06 碳',
      themeNeon: '10 氖',
      themeHelium: '02 氦',
      themeChristmas: '圣诞夜',
      customLib: '自定义主题库',
      delTheme: '删除此自定义主题',
      genTheme: '✨ AI 生成主题',
      tweakTheme: '🎨 微调主题',
      wpAuto: '自动退让',
      wpHome: '全屏壁纸',
      wpChat: '仅轨道',
      wpOff: '关壁纸',
      syncFullUi: '全站明暗与侧栏/面板适配',
      autoApply: 'Agent 主题自动投用',
      enableAll: '启用全部特效',
      enableParticles: '顶部粒子与上下文能量脊',
      particleStyle: '粒子风格',
      pAuto: '自动',
      pSnow: '冬雪',
      pSakura: '樱花',
      pCarbon: '碳晶',
      pNeon: '霓虹',
      pHelium: '氦泡',
      pChristmas: '圣诞',
      enableFrost: '输入框边角光霜',
      enablePuffs: '打字 / 触摸粒子反馈',
      smooth60: '60fps 高帧率',
      intensity: '密度 / 高度',
      int1: '标准 1×',
      int2: '浓郁 1.6×',
      int3: '狂欢 2.2×',
      ctxCap: '估算上限 (无原生环)',
      petEnable: 'Gemini 猫娘桌宠',
      petRoll: '随滑屏与对话翻滚',
      petBubbles: '猫娘台词气泡',
      petAppearance: '外观与体型',
      petChibi: '高清立绘',
      petPixel: '像素猫猫',
      sizeSm: '小',
      sizeMd: '标准',
      sizeLg: '大号',
      btnRoll: '滚一圈 🌀',
      btnHop: '跳一下 ✦',
      btnShakeSnow: '抖落雪花',
      btnResetSnow: '模拟融雪',
      btnShakeSakura: '吹散花瓣',
      btnResetSakura: '花瓣风暴',
      btnShakeFx: '激荡粒子',
      btnResetFx: '粒子脉冲',
      gaugeSnow: '上下文积雪',
      gaugeSakura: '上下文花瓣',
      gaugeFx: '上下文粒子脊',
      widthLabel: '宽',
      radiusLabel: '圆角',
      applyBtn: '✦ 一键投用',
      savedBtn: '★ 已收藏',
      saveBtn: '☆ 收藏',
      copyBtn: '复制 JSON',
      copiedToast: '📋 已复制主题 JSON',
      savedToast: '★ 已收藏到自定义主题库：',
      removedToast: '已从主题库移除：',
      undo: '撤销',
      autoApplied: '✦ 已自动投用 Agent 主题「',
      applied: '✦ 已应用主题「',
      promptInserted: '✨ 已填入 /theme 提示词，补充风格直接发送即可自动投用！',
      promptCopied: '📋 已复制 /theme 提示词，粘贴到对话框发送即可！',
      tweakInserted: '🎨 已附带当前主题 JSON，写明修改需求发送即可！',
      tweakCopied: '📋 已复制微调提示词与当前主题 JSON！',
      modeLight: '浅',
      modeDark: '深',
      bubbleThink: '收到喵! 思考中✦',
    },
    en: {
      title: '✦ AGY 4.1 Theme · FX · Pet',
      tabTheme: '🎨 Theme',
      tabFx: '✨ FX',
      tabPet: '🐱 Pet',
      langSwitch: '中',
      themeBuiltIn: 'Built-in Themes (Full Cross-Mode UI)',
      themeOff: 'Native',
      themeCarbon: 'Carbon',
      themeNeon: 'Neon',
      themeHelium: 'Helium',
      themeChristmas: 'Xmas',
      customLib: 'Custom Library',
      delTheme: 'Delete custom theme',
      genTheme: '✨ AI Theme',
      tweakTheme: '🎨 Tweak Theme',
      wpAuto: 'Auto',
      wpHome: 'Full Art',
      wpChat: 'Subtle',
      wpOff: 'No BG',
      syncFullUi: 'Full-App Surface & Dark/Light Sync',
      autoApply: 'Auto-Apply Agent /theme',
      enableAll: 'Enable All FX',
      enableParticles: 'Composer Particles & Ridge',
      particleStyle: 'Particle Engine',
      pAuto: 'Auto',
      pSnow: 'Snow',
      pSakura: 'Sakura',
      pCarbon: 'Carbon',
      pNeon: 'Neon',
      pHelium: 'Helium',
      pChristmas: 'Xmas',
      enableFrost: 'Corner Accent Frost',
      enablePuffs: 'Typing / Touch Particle Puffs',
      smooth60: '60fps Smooth Mode',
      intensity: 'Density / Height',
      int1: '1× Base',
      int2: '1.6× Rich',
      int3: '2.2× Max',
      ctxCap: 'Fallback Context Cap',
      petEnable: 'Gemini Catgirl Pet',
      petRoll: 'Scroll & Chat Physics Roll',
      petBubbles: 'Speech Bubbles',
      petAppearance: 'Style & Size',
      petChibi: 'HD Chibi',
      petPixel: 'Pixel Cat',
      sizeSm: 'S',
      sizeMd: 'M',
      sizeLg: 'L',
      btnRoll: 'Roll 🌀',
      btnHop: 'Hop ✦',
      btnShakeSnow: 'Shake Snow',
      btnResetSnow: 'Melt Snow',
      btnShakeSakura: 'Scatter Petals',
      btnResetSakura: 'Petal Burst',
      btnShakeFx: 'Pulse FX',
      btnResetFx: 'Wave Burst',
      gaugeSnow: 'Context Snow',
      gaugeSakura: 'Context Petals',
      gaugeFx: 'Context Energy',
      widthLabel: 'W',
      radiusLabel: 'R',
      applyBtn: '✦ Apply',
      savedBtn: '★ Saved',
      saveBtn: '☆ Save',
      copyBtn: 'Copy JSON',
      copiedToast: '📋 Theme JSON copied',
      savedToast: '★ Saved to custom library: ',
      removedToast: 'Removed from library: ',
      undo: 'Undo',
      autoApplied: '✦ Auto-applied Agent theme "',
      applied: '✦ Applied theme "',
      promptInserted: '✨ /theme prompt inserted — describe your style and send!',
      promptCopied: '📋 /theme prompt copied — paste into chat and send!',
      tweakInserted: '🎨 Current theme JSON attached — describe tweaks and send!',
      tweakCopied: '📋 Tweak prompt & theme JSON copied!',
      modeLight: 'Light',
      modeDark: 'Dark',
      bubbleThink: 'Got it! Thinking ✦',
    },
  });

  function resolveLang(settings) {
    if (settings && (settings.lang === 'zh' || settings.lang === 'en')) return settings.lang;
    const docLang = (document.documentElement && document.documentElement.lang) || '';
    const navLang = (navigator && (navigator.language || (navigator.languages && navigator.languages[0]))) || '';
    const probe = (docLang || navLang || 'en').toLowerCase();
    return probe.startsWith('zh') ? 'zh' : 'en';
  }

  function tr(settings, key) {
    const lang = resolveLang(settings);
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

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

  const FROST_MODE_PALETTES = Object.freeze({
    carbon: Object.freeze({
      hazeRgb: '226,183,103',
      hazeAlpha0: 0.11,
      hazeAlpha1: 0.04,
      speckRgb: '242,217,155',
      speckAlphaScale: 0.9,
      fernRgb: '226,183,103',
      fernAlphaScale: 0.65,
      rimRgb: '242,217,155',
      rimAlpha: 0.34,
    }),
    neon: Object.freeze({
      hazeRgb: '255,98,110',
      hazeAlpha0: 0.12,
      hazeAlpha1: 0.045,
      speckRgb: '184,156,245',
      speckAlphaScale: 0.95,
      fernRgb: '255,98,110',
      fernAlphaScale: 0.68,
      rimRgb: '255,148,166',
      rimAlpha: 0.38,
    }),
    helium: Object.freeze({
      hazeRgb: '66,180,230',
      hazeAlpha0: 0.12,
      hazeAlpha1: 0.045,
      speckRgb: '228,180,87',
      speckAlphaScale: 0.88,
      fernRgb: '59,113,220',
      fernAlphaScale: 0.72,
      rimRgb: '118,176,244',
      rimAlpha: 0.36,
    }),
    sakura: Object.freeze({
      hazeRgb: '255,174,206',
      hazeAlpha0: 0.13,
      hazeAlpha1: 0.05,
      speckRgb: '255,214,230',
      speckAlphaScale: 0.9,
      fernRgb: '255,156,196',
      fernAlphaScale: 0.74,
      rimRgb: '255,198,222',
      rimAlpha: 0.38,
    }),
    christmas: Object.freeze({
      hazeRgb: '244,196,78',
      hazeAlpha0: 0.13,
      hazeAlpha1: 0.05,
      speckRgb: '255,232,164',
      speckAlphaScale: 1.0,
      fernRgb: '234,246,240',
      fernAlphaScale: 0.92,
      rimRgb: '244,196,78',
      rimAlpha: 0.44,
    }),
  });

  const SNOW_DARK = Object.freeze({
    isLight: false,
    isSnowyRidge: true,
    flakeRgb: '255,255,255',
    puffRgb: '255,255,255',
    flakeAlphaScale: 1,
    puffAlphaScale: 0.85,
    driftTopRgba: 'rgba(255,255,255,0.99)',
    driftUpperRgba: 'rgba(244,250,255,0.98)',
    driftMidRgba: 'rgba(214,232,252,0.96)',
    driftBottomRgba: 'rgba(170,199,234,0.94)',
    backDriftTopRgba: 'rgba(220,236,254,0.72)',
    backDriftBottomRgba: 'rgba(164,194,232,0.58)',
    moundShadeRgba: 'rgba(142,180,224,0.28)',
    rimGlowRgba: 'rgba(255,255,255,0.52)',
    rimCrispRgba: 'rgba(255,255,255,0.96)',
    contactShadowRgba: 'rgba(4,10,24,0.38)',
    driftStrokeRgba: 'rgba(255,255,255,0.24)',
    glintRgb: '255,255,255',
    mistRgb: '220,236,255',
    mistAlpha: 0.14,
  });

  const SNOW_LIGHT = Object.freeze({
    isLight: true,
    isSnowyRidge: true,
    flakeRgb: '126,174,226',
    flakeAlphaScale: 0.88,
    puffRgb: '112,164,220',
    puffAlphaScale: 0.78,
    driftTopRgba: 'rgba(255,255,255,0.99)',
    driftUpperRgba: 'rgba(246,251,255,0.98)',
    driftMidRgba: 'rgba(222,238,253,0.97)',
    driftBottomRgba: 'rgba(188,215,244,0.95)',
    backDriftTopRgba: 'rgba(224,239,253,0.82)',
    backDriftBottomRgba: 'rgba(182,211,242,0.68)',
    moundShadeRgba: 'rgba(130,172,218,0.24)',
    rimGlowRgba: 'rgba(255,255,255,0.82)',
    rimCrispRgba: 'rgba(255,255,255,0.99)',
    contactShadowRgba: 'rgba(82,124,174,0.24)',
    driftStrokeRgba: 'rgba(116,162,212,0.34)',
    glintRgb: '255,255,255',
    mistRgb: '148,190,234',
    mistAlpha: 0.13,
  });

  // v4.1 Mode-Aware Elemental & Seasonal Ridges (NO white winter snow under Carbon / Neon / Helium / Sakura!)
  const SNOW_CARBON = Object.freeze({
    ...SNOW_DARK,
    isSnowyRidge: false,
    flakeRgb: '242,217,155',
    puffRgb: '226,192,125',
    driftTopRgba: 'rgba(226,183,103,0.68)',
    driftUpperRgba: 'rgba(184,152,96,0.46)',
    driftMidRgba: 'rgba(82,118,196,0.34)',
    driftBottomRgba: 'rgba(30,34,46,0.16)',
    backDriftTopRgba: 'rgba(90,141,238,0.34)',
    backDriftBottomRgba: 'rgba(28,32,44,0.12)',
    rimGlowRgba: 'rgba(242,217,155,0.72)',
    rimCrispRgba: 'rgba(255,244,206,0.92)',
    contactShadowRgba: 'rgba(12,14,22,0.34)',
    driftStrokeRgba: 'rgba(226,183,103,0.52)',
    glintRgb: '255,242,204',
    mistRgb: '226,192,125',
  });

  const SNOW_NEON = Object.freeze({
    ...SNOW_DARK,
    isSnowyRidge: false,
    flakeRgb: '255,148,166',
    puffRgb: '235,124,142',
    driftTopRgba: 'rgba(255,98,110,0.72)',
    driftUpperRgba: 'rgba(228,126,184,0.48)',
    driftMidRgba: 'rgba(155,138,255,0.34)',
    driftBottomRgba: 'rgba(28,26,46,0.16)',
    backDriftTopRgba: 'rgba(155,138,255,0.38)',
    backDriftBottomRgba: 'rgba(32,26,52,0.12)',
    rimGlowRgba: 'rgba(255,98,110,0.78)',
    rimCrispRgba: 'rgba(255,214,224,0.95)',
    contactShadowRgba: 'rgba(14,10,28,0.36)',
    driftStrokeRgba: 'rgba(255,126,152,0.56)',
    glintRgb: '255,214,224',
    mistRgb: '235,124,142',
  });

  const SNOW_HELIUM = Object.freeze({
    ...SNOW_LIGHT,
    isSnowyRidge: false,
    flakeRgb: '59,113,220',
    puffRgb: '78,158,236',
    driftTopRgba: 'rgba(66,180,230,0.42)',
    driftUpperRgba: 'rgba(142,155,240,0.32)',
    driftMidRgba: 'rgba(228,180,87,0.24)',
    driftBottomRgba: 'rgba(198,222,250,0.10)',
    backDriftTopRgba: 'rgba(228,180,87,0.28)',
    backDriftBottomRgba: 'rgba(66,180,230,0.10)',
    rimGlowRgba: 'rgba(228,180,87,0.68)',
    rimCrispRgba: 'rgba(255,248,222,0.92)',
    contactShadowRgba: 'rgba(59,113,220,0.16)',
    driftStrokeRgba: 'rgba(59,113,220,0.42)',
    glintRgb: '255,232,164',
    mistRgb: '120,176,244',
  });

  const SNOW_SAKURA = Object.freeze({
    ...SNOW_DARK,
    isSnowyRidge: false,
    flakeRgb: '255,188,214',
    puffRgb: '255,172,204',
    driftTopRgba: 'rgba(255,214,232,0.88)',
    driftUpperRgba: 'rgba(255,182,214,0.74)',
    driftMidRgba: 'rgba(240,148,190,0.54)',
    driftBottomRgba: 'rgba(202,112,156,0.26)',
    backDriftTopRgba: 'rgba(255,176,210,0.46)',
    backDriftBottomRgba: 'rgba(210,126,166,0.18)',
    rimGlowRgba: 'rgba(255,196,222,0.72)',
    rimCrispRgba: 'rgba(255,242,248,0.94)',
    contactShadowRgba: 'rgba(120,48,84,0.24)',
    driftStrokeRgba: 'rgba(255,168,204,0.46)',
    glintRgb: '255,232,242',
    mistRgb: '255,186,216',
  });

  const SNOW_CHRISTMAS = Object.freeze({
    ...SNOW_DARK,
    isSnowyRidge: true,
    flakeRgb: '255,250,240',
    puffRgb: '244,196,78',
    driftTopRgba: 'rgba(255,252,245,0.99)',
    driftUpperRgba: 'rgba(246,248,242,0.96)',
    driftMidRgba: 'rgba(206,228,220,0.92)',
    driftBottomRgba: 'rgba(132,174,158,0.86)',
    backDriftTopRgba: 'rgba(244,196,78,0.46)',
    backDriftBottomRgba: 'rgba(46,138,98,0.34)',
    rimGlowRgba: 'rgba(244,196,78,0.68)',
    rimCrispRgba: 'rgba(255,252,240,0.98)',
    contactShadowRgba: 'rgba(8,22,16,0.42)',
    driftStrokeRgba: 'rgba(244,196,78,0.45)',
    glintRgb: '255,218,108',
    mistRgb: '244,196,78',
  });

  function resolveEffectiveParticleStyle(settings) {
    const raw = (settings && settings.particleStyle) || 'auto';
    if (
      raw === 'snow' ||
      raw === 'carbon' ||
      raw === 'neon' ||
      raw === 'helium' ||
      raw === 'sakura' ||
      raw === 'christmas'
    ) {
      return raw;
    }
    const el = settings && settings.elementTheme;
    if (el === 'carbon' || el === 'neon' || el === 'helium' || el === 'christmas') return el;
    const activeCfg = typeof getElementThemeConfig === 'function' ? getElementThemeConfig(settings) : null;
    if (activeCfg && activeCfg.particles && activeCfg.particles !== 'auto') {
      return activeCfg.particles;
    }
    return 'snow';
  }

  function resolveSnowPalette(isLight, particleStyle) {
    if (particleStyle === 'carbon') return SNOW_CARBON;
    if (particleStyle === 'neon') return SNOW_NEON;
    if (particleStyle === 'helium') return SNOW_HELIUM;
    if (particleStyle === 'christmas') return SNOW_CHRISTMAS;
    if (particleStyle === 'sakura') {
      return isLight ? { ...SNOW_SAKURA, isLight: true, contactShadowRgba: 'rgba(180,104,142,0.20)' } : SNOW_SAKURA;
    }
    return isLight ? SNOW_LIGHT : SNOW_DARK;
  }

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
    if (html) {
      const elMode = html.getAttribute('data-agy-element-mode');
      if (elMode === 'light') return true;
      if (elMode === 'dark') return false;
    }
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
  // 4. Studio Powder Snowfall + 3D Subsurface-Scattering Snowdrift Engine
  // ============================================================================
  const SNOW_GRAIN_CACHE = { dark: null, light: null };
  const FLAKE_SPRITE_CACHE = { dark: null, light: null };

  function getSnowGrainCanvas(isLight) {
    const key = isLight ? 'light' : 'dark';
    if (SNOW_GRAIN_CACHE[key]) return SNOW_GRAIN_CACHE[key];
    try {
      const tile = document.createElement('canvas');
      tile.width = 48;
      tile.height = 48;
      const g = tile.getContext('2d');
      if (!g) return null;
      const r = mulberry32(isLight ? 131 : 97);
      // Ultra-fine frosty snow powder grain (sub-pixel micro-texture, never polka dots)
      for (let i = 0; i < 320; i++) {
        const x = r() * 48;
        const y = r() * 48;
        const sz = 0.5 + r() * 0.55;
        g.fillStyle =
          i % 3 === 0
            ? isLight
              ? 'rgba(136,176,220,0.065)'
              : 'rgba(150,188,232,0.08)'
            : isLight
              ? 'rgba(255,255,255,0.22)'
              : 'rgba(255,255,255,0.16)';
        g.fillRect(x, y, sz, sz);
      }
      SNOW_GRAIN_CACHE[key] = tile;
      return tile;
    } catch (_) {
      return null;
    }
  }

  function getSoftFlakeSprite(palette) {
    const key = palette.isLight ? 'light' : 'dark';
    if (FLAKE_SPRITE_CACHE[key]) return FLAKE_SPRITE_CACHE[key];
    try {
      const c = document.createElement('canvas');
      c.width = 16;
      c.height = 16;
      const g = c.getContext('2d');
      if (!g) return null;
      const grad = g.createRadialGradient(8, 8, 0.5, 8, 8, 7.5);
      grad.addColorStop(0, 'rgba(' + palette.flakeRgb + ',1)');
      grad.addColorStop(0.42, 'rgba(' + palette.flakeRgb + ',0.78)');
      grad.addColorStop(0.75, 'rgba(' + palette.flakeRgb + ',0.22)');
      grad.addColorStop(1, 'rgba(' + palette.flakeRgb + ',0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 16, 16);
      FLAKE_SPRITE_CACHE[key] = c;
      return c;
    } catch (_) {
      return null;
    }
  }

  function createSnowEngine() {
    const rng = mulberry32(5);
    const flakes = [];
    const puffs = [];
    const mistPuffs = [];
    const glints = [];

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
    let backDrift = new Float32Array(0);
    let bottomLip = new Float32Array(0);
    let cornerDrop = new Float32Array(0);

    let pathDirty = true;
    let cachedPath = null;
    let cachedBackPath = null;
    let cachedTopPath = null;
    let cachedPeakH = 0;

    let cachedGrad = null;
    let cachedBackGrad = null;
    let cachedGradCtx = null;
    let cachedGradPalette = null;
    let cachedGradY = -1;
    let cachedGradSpan = -1;
    let cachedGrainPat = null;
    let cachedGrainCtx = null;
    let cachedGrainLight = null;

    function initGlints(len) {
      glints.length = 0;
      const gr = mulberry32(313);
      const count = Math.max(7, Math.min(15, Math.round(len / 52)));
      for (let i = 0; i < count; i++) {
        glints.push({
          u: 0.1 + (i + 0.25 + gr() * 0.5) * (0.8 / count),
          yFrac: 0.18 + gr() * 0.44,
          phase: gr() * Math.PI * 2,
          speed: 1.1 + gr() * 1.6,
          size: 1.0 + gr() * 0.9,
        });
      }
    }

    function computeBaseDrift(len) {
      const f = clamp01(contextFraction);
      // Responsive perceptual curve: delicate 2.2px winter rim at 0%, visibly growing from 5%–40%,
      // piling into a plush 14.5px sculpted snowbank at 100% (scales cleanly with 1x / 1.6x / 2.2x).
      const curve = 0.52 * Math.pow(f, 0.72) + 0.48 * Math.pow(f, 1.45);
      const z = (2.2 + 12.3 * curve) * depthScale;
      const denom = Math.max(1, len - 1);
      const innerSpan = Math.max(1, len - edgeInset * 2);

      for (let i = 0; i < len; i++) {
        const u = i / denom;
        const t = clamp01((i - edgeInset) / innerSpan);
        // Wide graceful parabolic-sine arch eliminates steep trapezoid shoulders!
        const shoulder = Math.pow(Math.sin(Math.PI * t), 0.52);

        // Rolling asymmetric wind-sculpted snow hills (distinct organic peaks & soft valleys)
        const p1 = Math.exp(-Math.pow((u - 0.16) / 0.13, 2)) * 0.42;
        const p2 = Math.exp(-Math.pow((u - 0.44) / 0.16, 2)) * 0.52;
        const p3 = Math.exp(-Math.pow((u - 0.76) / 0.145, 2)) * 0.46;
        const p4 = Math.exp(-Math.pow((u - 0.90) / 0.08, 2)) * 0.18;
        const softWave = 0.055 * Math.sin(u * Math.PI * 5.2 + 0.6) + 0.028 * Math.sin(u * Math.PI * 11.4 + 2.1);
        const profile = (0.44 + p1 + p2 + p3 + p4 + softWave) * shoulder;
        baseDrift[i] = Math.max(0, z * profile);

        // Secondary softly offset background snow dune peaking gently in valleys
        const b1 = Math.exp(-Math.pow((u - 0.29) / 0.15, 2)) * 0.54;
        const b2 = Math.exp(-Math.pow((u - 0.62) / 0.155, 2)) * 0.50;
        const b3 = Math.exp(-Math.pow((u - 0.85) / 0.11, 2)) * 0.34;
        const backProfile = (0.38 + b1 + b2 + b3) * Math.pow(Math.sin(Math.PI * t), 0.62);
        backDrift[i] = Math.max(0, z * backProfile * 1.06);

        // Delicate organic snow-overhang lip softly hugging the top edge of the composer
        const lipArch = Math.sin(Math.PI * t);
        const lipWave =
          0.55 +
          0.35 * Math.sin(u * Math.PI * 6.5 + 0.4) +
          0.25 * Math.sin(u * Math.PI * 13.0 + 1.9);
        bottomLip[i] = Math.max(0.4, (0.7 + 1.65 * Math.min(1, z / 14) * lipWave) * lipArch);
      }
    }

    function resetFlake(flake, fromTop) {
      flake.x = rng() * Math.max(1, canvasW);
      flake.y = fromTop ? -4 : rng() * Math.max(1, ridge.y);
      flake.vy = 13 + rng() * 16;
      flake.r = 0.65 + rng() * 1.15;
      flake.a = 0.35 + rng() * 0.52;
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

    function rebuildSnowPaths(len) {
      let peak = 0;
      const start = edgeInset;
      const end = len - edgeInset;

      const mainP = new Path2D();
      const topP = new Path2D();
      const backP = new Path2D();

      mainP.moveTo(ridge.x + start, ridge.y + cornerDrop[start] + 0.5);
      backP.moveTo(ridge.x + start, ridge.y + cornerDrop[start] + 0.5);

      for (let i = start; i < end; i++) {
        const x = ridge.x + i;
        const baseY = ridge.y + cornerDrop[i];
        const h = drift[i];
        if (h > peak) peak = h;
        const topY = baseY - h;

        mainP.lineTo(x, topY);
        if (i === start) topP.moveTo(x, topY);
        else topP.lineTo(x, topY);

        const liveScale = baseDrift[i] > 0.05 ? Math.min(1.22, h / baseDrift[i]) : 1;
        const bh = Math.max(h * 0.78, backDrift[i] * liveScale);
        backP.lineTo(x, baseY - bh);
      }

      for (let i = end - 1; i >= start; i--) {
        const x = ridge.x + i;
        const botY = ridge.y + cornerDrop[i] + (bottomLip[i] || 0.7);
        mainP.lineTo(x, botY);
        backP.lineTo(x, ridge.y + cornerDrop[i] + 0.7);
      }
      mainP.closePath();
      backP.closePath();

      cachedPath = mainP;
      cachedTopPath = topP;
      cachedBackPath = backP;
      cachedPeakH = peak;
      pathDirty = false;
    }

    return {
      resize(w, h, nextRidge) {
        canvasW = w;
        canvasH = h;
        ridge = nextRidge;
        const nextRadius = nextRidge.cornerRadiusPx !== undefined ? nextRidge.cornerRadiusPx : 26;
        const radiusChanged = nextRadius !== cornerRadius;
        cornerRadius = nextRadius;
        edgeInset = Math.min(14, Math.max(6, Math.round(cornerRadius * 0.48)));

        const ridgeLen = Math.max(2, Math.round(ridge.w));
        if (ridgeLen !== drift.length || radiusChanged) {
          drift = new Float32Array(ridgeLen);
          baseDrift = new Float32Array(ridgeLen);
          backDrift = new Float32Array(ridgeLen);
          bottomLip = new Float32Array(ridgeLen);
          cornerDrop = new Float32Array(ridgeLen);
          computeBaseDrift(ridgeLen);
          initGlints(ridgeLen);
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

      stepAndDraw(ctx, timeSec, dt, palette, drawFlakes, particleMode) {
        const mode = particleMode || 'snow';
        const len = drift.length;
        ctx.clearRect(0, 0, canvasW, canvasH);
        if (canvasW <= 0 || canvasH <= 0 || len <= edgeInset * 2) return;

        const frac = clamp01(contextFraction);
        const bumpCap = (2.2 + 1.8 * frac) * depthScale;

        if (dt > 0) {
          const relax = Math.min(1, dt * 4);
          let changed = false;
          for (let i = edgeInset; i < len - edgeInset; i++) {
            const minH = baseDrift[i];
            const maxH = minH + bumpCap * clamp01((Math.min(i, len - 1 - i) - edgeInset) / 36);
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
              Math.round((16 + 32 * Math.pow(frac, 0.9)) * flakeScale * widthFactor)
            );
            ensureFlakePool(activeCount);
            const isRising = mode === 'carbon' || mode === 'neon' || mode === 'helium';
            const flakeSprite = mode === 'snow' ? getSoftFlakeSprite(palette) : null;
            ctx.fillStyle = 'rgb(' + palette.flakeRgb + ')';

            for (let i = 0; i < activeCount; i++) {
              const f = flakes[i];
              const prevY = f.y;

              if (isRising) {
                // Zero-gravity upward drift for Carbon prisms, Neon filaments, and Helium bubbles
                const speedMul = mode === 'helium' ? 0.62 : mode === 'neon' ? 0.85 : 0.68;
                f.y -= f.vy * speedMul * dt;
                f.x += Math.sin(timeSec * f.sw * 1.15 + f.ph) * (mode === 'helium' ? 10 : 6.5) * dt;
                if (f.y < -6 || f.y > ridge.y + 8) {
                  f.x = ridge.x + 12 + rng() * Math.max(10, ridge.w - 24);
                  f.y = ridge.y - 2 - rng() * 14;
                }
              } else if (mode === 'sakura') {
                f.y += f.vy * 0.72 * dt;
                f.x += (9 + Math.sin(timeSec * f.sw * 1.6 + f.ph) * 14) * dt;
                if (f.x > canvasW + 8) f.x = -4;
                if (f.y > ridge.y + 6) {
                  resetFlake(f, true);
                }
              } else {
                f.y += f.vy * dt;
                f.x += Math.sin(timeSec * f.sw + f.ph) * 7 * dt;

                const col = Math.round(f.x - ridge.x);
                if (col > 8 && col < len - 8) {
                  const surfaceY = ridge.y + cornerDrop[col] - drift[col];
                  if (prevY < surfaceY && f.y >= surfaceY) {
                    let deposited = false;
                    for (let dx = -7; dx <= 7; dx++) {
                      const pIdx = col + dx;
                      if (pIdx >= 0 && pIdx < len) {
                        const localMax =
                          baseDrift[pIdx] + bumpCap * clamp01((Math.min(pIdx, len - 1 - pIdx) - edgeInset) / 36);
                        const nextH = Math.min(localMax, drift[pIdx] + 0.24 * f.r * Math.exp(-(dx * dx) / 14));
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
              }

              const fadeTop = clamp01(f.y / 22);
              const fadeBottom = isRising
                ? clamp01((ridge.y - f.y + 2) / 16)
                : f.y > ridge.y + 4
                  ? clamp01(1 - (f.y - (ridge.y + 4)) / 18)
                  : 1;
              const alpha = f.a * palette.flakeAlphaScale * fadeTop * fadeBottom;
              if (alpha <= 0.01) continue;

              ctx.globalAlpha = clamp01(alpha);
              if (mode === 'carbon') {
                // Faceted glass-diamond prism (champagne gold & ice blue)
                const sz = 1.6 + f.r * 1.45;
                const isGold = i % 2 === 0;
                ctx.save();
                ctx.translate(f.x, f.y);
                ctx.rotate(Math.sin(timeSec * 0.9 + f.ph) * 0.32);
                ctx.beginPath();
                ctx.moveTo(0, -sz * 1.35);
                ctx.lineTo(sz * 0.72, 0);
                ctx.lineTo(0, sz * 1.35);
                ctx.lineTo(-sz * 0.72, 0);
                ctx.closePath();
                ctx.fillStyle = isGold ? 'rgba(242,217,155,0.42)' : 'rgba(184,204,255,0.40)';
                ctx.fill();
                ctx.strokeStyle = isGold ? '#FFF2CC' : '#DCE8FF';
                ctx.lineWidth = 0.75;
                ctx.stroke();
                ctx.restore();
              } else if (mode === 'neon') {
                // 640nm neon discharge spark & vertical filament
                const isFil = i % 3 === 0;
                const colHex = i % 3 === 0 ? '#FF626E' : i % 3 === 1 ? '#B89CF5' : '#FFA86B';
                if (isFil) {
                  const h = 4.5 + f.r * 3.8;
                  ctx.strokeStyle = colHex;
                  ctx.lineWidth = 1.15;
                  ctx.lineCap = 'round';
                  ctx.beginPath();
                  ctx.moveTo(f.x, f.y - h * 0.5);
                  ctx.lineTo(f.x, f.y + h * 0.5);
                  ctx.stroke();
                } else {
                  ctx.fillStyle = colHex;
                  ctx.beginPath();
                  ctx.arc(f.x, f.y, 0.9 + f.r * 0.78, 0, Math.PI * 2);
                  ctx.fill();
                }
              } else if (mode === 'helium') {
                // Buoyant iridescent helium bubble with specular dot
                const br = 1.6 + f.r * 1.45;
                ctx.strokeStyle = i % 3 === 0 ? 'rgba(216,155,50,0.72)' : 'rgba(59,113,220,0.68)';
                ctx.fillStyle = i % 3 === 0 ? 'rgba(255,244,210,0.34)' : 'rgba(196,226,255,0.36)';
                ctx.lineWidth = 0.85;
                ctx.beginPath();
                ctx.arc(f.x, f.y, br, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = 'rgba(255,255,255,0.88)';
                ctx.beginPath();
                ctx.arc(f.x - br * 0.32, f.y - br * 0.32, Math.max(0.55, br * 0.24), 0, Math.PI * 2);
                ctx.fill();
              } else if (mode === 'sakura') {
                // Tumbling 3D cherry blossom petal
                const pr = 2.0 + f.r * 1.35;
                const rot = timeSec * 1.1 + f.ph;
                const flip = 0.35 + 0.65 * Math.abs(Math.cos(timeSec * 1.7 + f.ph));
                ctx.save();
                ctx.translate(f.x, f.y);
                ctx.rotate(rot);
                ctx.scale(1, flip);
                ctx.fillStyle = i % 3 === 0 ? '#FFF0F6' : i % 3 === 1 ? '#FFC2DA' : '#FFA6C9';
                ctx.beginPath();
                ctx.moveTo(0, -pr);
                ctx.bezierCurveTo(pr * 0.95, -pr * 0.55, pr * 0.85, pr * 0.75, 0, pr);
                ctx.bezierCurveTo(-pr * 0.85, pr * 0.75, -pr * 0.95, -pr * 0.55, 0, -pr);
                ctx.fill();
                ctx.restore();
              } else if (mode === 'christmas') {
                // Festive Christmas snowfall mixed with twinkling 4-point gold stars & tiny ornaments
                if (i % 5 === 0) {
                  const st = 1.9 + f.r * 1.35;
                  const tw = 0.65 + 0.35 * Math.sin(timeSec * 3.2 + f.ph);
                  ctx.globalAlpha = clamp01(alpha * tw);
                  ctx.fillStyle = '#F4C44E';
                  ctx.beginPath();
                  ctx.moveTo(f.x, f.y - st * 1.4);
                  ctx.lineTo(f.x + st * 0.38, f.y - st * 0.38);
                  ctx.lineTo(f.x + st * 1.4, f.y);
                  ctx.lineTo(f.x + st * 0.38, f.y + st * 0.38);
                  ctx.lineTo(f.x, f.y + st * 1.4);
                  ctx.lineTo(f.x - st * 0.38, f.y + st * 0.38);
                  ctx.lineTo(f.x - st * 1.4, f.y);
                  ctx.lineTo(f.x - st * 0.38, f.y - st * 0.38);
                  ctx.closePath();
                  ctx.fill();
                } else if (i % 7 === 0) {
                  ctx.fillStyle = i % 14 === 0 ? '#E63946' : '#34D399';
                  ctx.beginPath();
                  ctx.arc(f.x, f.y, 1.35 + f.r * 0.85, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.fillStyle = 'rgba(255,255,255,0.75)';
                  ctx.beginPath();
                  ctx.arc(f.x - 0.5, f.y - 0.5, 0.55, 0, Math.PI * 2);
                  ctx.fill();
                } else {
                  ctx.fillStyle = 'rgb(' + palette.flakeRgb + ')';
                  ctx.beginPath();
                  ctx.arc(f.x, f.y, f.r * 1.05, 0, Math.PI * 2);
                  ctx.fill();
                }
              } else {
                // Authentic winter bokeh snowflake
                ctx.fillStyle = 'rgb(' + palette.flakeRgb + ')';
                if (flakeSprite && f.r >= 0.95) {
                  const sz = f.r * 3.1;
                  ctx.drawImage(flakeSprite, f.x - sz * 0.5, f.y - sz * 0.5, sz, sz);
                } else {
                  ctx.beginPath();
                  ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                  ctx.fill();
                }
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

          // Crisp puffs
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

        // Rebuild ridge paths only when geometry/drift changes
        if (pathDirty || !cachedPath) {
          rebuildSnowPaths(len);
        }

        const isSnowy = palette.isSnowyRidge !== false;
        const quantSpan = Math.round(Math.max(4.5, cachedPeakH + 1.6) * 2) / 2;
        if (
          !cachedGrad ||
          cachedGradCtx !== ctx ||
          cachedGradPalette !== palette ||
          cachedGradY !== ridge.y ||
          cachedGradSpan !== quantSpan
        ) {
          const grad = ctx.createLinearGradient(0, ridge.y - quantSpan, 0, ridge.y + 3.0);
          grad.addColorStop(0, palette.driftTopRgba);
          grad.addColorStop(0.28, palette.driftUpperRgba);
          grad.addColorStop(0.66, palette.driftMidRgba);
          grad.addColorStop(0.90, palette.driftBottomRgba);
          grad.addColorStop(1, palette.driftBottomRgba);
          cachedGrad = grad;

          const bGrad = ctx.createLinearGradient(0, ridge.y - quantSpan * 1.08, 0, ridge.y + 2);
          bGrad.addColorStop(0, palette.backDriftTopRgba);
          bGrad.addColorStop(1, palette.backDriftBottomRgba);
          cachedBackGrad = bGrad;

          cachedGradCtx = ctx;
          cachedGradPalette = palette;
          cachedGradY = ridge.y;
          cachedGradSpan = quantSpan;
        }

        if (isSnowy && (cachedGrainCtx !== ctx || cachedGrainLight !== palette.isLight)) {
          const tile = getSnowGrainCanvas(palette.isLight);
          cachedGrainPat = tile && typeof ctx.createPattern === 'function' ? ctx.createPattern(tile, 'repeat') : null;
          cachedGrainCtx = ctx;
          cachedGrainLight = palette.isLight;
        }

        ctx.globalAlpha = 1;
        ctx.save();

        // Pass 1: Soft diffused background wave peeking through front valleys
        if (cachedBackPath && cachedPeakH >= 2.8) {
          ctx.fillStyle = cachedBackGrad;
          ctx.fill(cachedBackPath);
        }

        // Pass 2: Main ridge body (powdery snowbank for snow/christmas, translucent energy/petal wave for elemental modes)
        ctx.save();
        ctx.shadowColor = palette.contactShadowRgba;
        ctx.shadowBlur = palette.isLight ? 6 : 7;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = palette.isLight ? 2.2 : 2.5;
        ctx.fillStyle = cachedGrad;
        ctx.fill(cachedPath);
        ctx.restore();

        // Pass 3: Clipped interior lighting (snow domes & frost grain ONLY for snowy modes!)
        if (typeof ctx.clip === 'function') {
          ctx.save();
          ctx.clip(cachedPath);

          if (isSnowy && cachedPeakH >= 3.5) {
            const domes = [0.16, 0.44, 0.76];
            for (let d = 0; d < domes.length; d++) {
              const cx = ridge.x + Math.round(domes[d] * (len - 1));
              const col = Math.max(edgeInset, Math.min(len - edgeInset - 1, Math.round(domes[d] * (len - 1))));
              const h = drift[col];
              if (h < 2.5) continue;
              const cy = ridge.y + cornerDrop[col] - h * 0.78;
              const rx = Math.max(36, len * 0.14);
              const domeGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy + h * 0.35, rx);
              domeGrad.addColorStop(0, 'rgba(255,255,255,0.68)');
              domeGrad.addColorStop(0.45, 'rgba(255,255,255,0.16)');
              domeGrad.addColorStop(1, 'rgba(255,255,255,0)');
              ctx.fillStyle = domeGrad;
              ctx.fillRect(cx - rx, cy - h - 4, rx * 2, h * 2.4 + 16);
            }
          }

          if (isSnowy && cachedGrainPat) {
            ctx.fillStyle = cachedGrainPat;
            ctx.fillRect(ridge.x, ridge.y - quantSpan - 6, ridge.w, quantSpan + cornerRadius + 14);
          }

          // 3c. Soft backlit pure-white top snow crest glow (fluffy edge)
          if (cachedTopPath) {
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = palette.rimGlowRgba;
            ctx.lineWidth = Math.min(3.6, 1.6 + cachedPeakH * 0.14);
            ctx.stroke(cachedTopPath);
            ctx.strokeStyle = palette.rimCrispRgba;
            ctx.lineWidth = 1.0;
            ctx.stroke(cachedTopPath);
          }

          // 3d. Subtle living diamond-dust ice-crystal glints
          if (cachedPeakH >= 3.2 && glints.length > 0) {
            for (let i = 0; i < glints.length; i++) {
              const g = glints[i];
              const col = Math.max(edgeInset + 4, Math.min(len - edgeInset - 5, Math.round(g.u * (len - 1))));
              const h = drift[col];
              if (h < 2.8) continue;
              const pulse = Math.pow(0.5 + 0.5 * Math.sin(timeSec * g.speed + g.phase), 8);
              if (pulse < 0.16) continue;
              const gx = ridge.x + col;
              const gy = ridge.y + cornerDrop[col] - h * (0.34 + g.yFrac * 0.52);
              const s = g.size * (0.7 + pulse * 0.65);
              ctx.globalAlpha = clamp01(pulse * (palette.isLight ? 0.85 : 0.94));
              ctx.fillStyle = 'rgb(' + palette.glintRgb + ')';
              ctx.fillRect(gx - s, gy - 0.35, s * 2, 0.7);
              ctx.fillRect(gx - 0.35, gy - s, 0.7, s * 2);
            }
          }

          ctx.restore();
        }

        // Pass 4: Feather-light top contour ONLY along upper snow ridge for crisp light-mode separation
        if (cachedTopPath && palette.driftStrokeRgba) {
          ctx.strokeStyle = palette.driftStrokeRgba;
          ctx.lineWidth = palette.isLight ? 0.65 : 0.5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke(cachedTopPath);
        }

        ctx.restore();
        ctx.globalAlpha = 1;
      },

      getPeakDriftHeight() {
        const len = drift.length;
        if (len <= edgeInset * 2) return 0;
        let peak = 0;
        for (let i = edgeInset; i < len - edgeInset; i++) {
          if (drift[i] > peak) peak = drift[i];
        }
        return peak;
      },

      getSurfaceY(canvasX, includeSnow) {
        const len = drift.length;
        if (len <= 2) return ridge.y;
        const col = Math.max(edgeInset, Math.min(len - edgeInset - 1, Math.round(canvasX - ridge.x)));
        return ridge.y + (cornerDrop[col] || 0) - (includeSnow ? drift[col] || 0 : 0);
      },

      getBounds() {
        const len = drift.length;
        const pad = Math.max(edgeInset + 18, 28);
        const minX = ridge.x + pad;
        const maxX = Math.max(minX + 10, ridge.x + Math.max(len, ridge.w) - pad);
        return { minX, maxX, ridgeY: ridge.y, ridgeX: ridge.x, ridgeW: Math.max(1, ridge.w), canvasW, canvasH };
      },
    };
  }

  // ============================================================================
  // 4.5. Gemini Catgirl Mascot Engine (粉金异瞳 Gemini 猫娘 · 物理翻滚 + 对话联动)
  // ============================================================================
  function drawStar4(ctx, cx, cy, rOuter, rInner) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  const CATGIRL_CELL_PX = 160;
  const DEFAULT_CATGIRL_SHEET_URL =
    'https://raw.githubusercontent.com/12202106/antigravity-snow-pwa/main/assets/catgirl-sheet.webp';

  function getCatDrawSize(catSize, isCompact, style) {
    const k = catSize === 'sm' || catSize === 'lg' ? catSize : 'md';
    if (style === 'pixel') {
      if (isCompact) return k === 'sm' ? 32 : k === 'lg' ? 50 : 40;
      return k === 'sm' ? 36 : k === 'lg' ? 58 : 46;
    }
    if (isCompact) return k === 'sm' ? 46 : k === 'lg' ? 74 : 58;
    return k === 'sm' ? 54 : k === 'lg' ? 94 : 70;
  }

  let sharedCatSpriteBitmap = null;
  let sharedCatSpriteLoading = false;
  let sharedCatSpriteFailed = false;
  const sharedCatSpriteListeners = [];

  function ensureCatgirlSpriteLoaded(onReady) {
    if (sharedCatSpriteBitmap) return sharedCatSpriteBitmap;
    if (typeof onReady === 'function') sharedCatSpriteListeners.push(onReady);
    if (sharedCatSpriteLoading || sharedCatSpriteFailed) return null;
    sharedCatSpriteLoading = true;

    const sheetUrl =
      (typeof window.__AGY_CATGIRL_SHEET_URL__ === 'string' && window.__AGY_CATGIRL_SHEET_URL__) ||
      DEFAULT_CATGIRL_SHEET_URL;

    const notifyReady = (bmp) => {
      sharedCatSpriteBitmap = bmp;
      sharedCatSpriteLoading = false;
      while (sharedCatSpriteListeners.length > 0) {
        const fn = sharedCatSpriteListeners.shift();
        try {
          fn();
        } catch (_) {}
      }
    };

    const loadViaImg = (src, allowFallback) => {
      try {
        if (typeof Image === 'undefined') {
          sharedCatSpriteLoading = false;
          sharedCatSpriteFailed = true;
          return;
        }
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.decoding = 'async';
        img.onload = () => notifyReady(img);
        img.onerror = () => {
          if (allowFallback && src !== DEFAULT_CATGIRL_SHEET_URL) {
            loadViaImg(DEFAULT_CATGIRL_SHEET_URL, false);
          } else {
            sharedCatSpriteLoading = false;
            sharedCatSpriteFailed = true;
          }
        };
        img.src = src;
      } catch (_) {
        sharedCatSpriteLoading = false;
        sharedCatSpriteFailed = true;
      }
    };

    if (typeof window.fetch === 'function' && typeof window.createImageBitmap === 'function') {
      window
        .fetch(sheetUrl, { mode: 'cors', credentials: 'omit' })
        .then((res) => {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.blob();
        })
        .then((blob) => window.createImageBitmap(blob))
        .then((bmp) => notifyReady(bmp))
        .catch(() => loadViaImg(sheetUrl, true));
    } else {
      loadViaImg(sheetUrl, true);
    }
    return null;
  }

  function drawChibiCatgirl(ctx, cx, footY, size, st, isLight, onSpriteReady) {
    const bmp = ensureCatgirlSpriteLoaded(onSpriteReady);
    if (!bmp) {
      // Graceful fallback while sprite sheet loads (~50ms first load) or offline
      drawPixelCatgirl(ctx, cx, footY, Math.round(size * 0.62), st);
      return;
    }

    const t = st.time;
    const isRolling = Math.abs(st.vx) > 26 || Math.abs(st.angle) > 0.14;
    // Pose indices in 6x1 sprite strip: 0=idle, 1=happy, 2=work, 3=angry, 4=sleep, 5=roll
    let poseIdx = 0;
    if (isRolling) poseIdx = 5;
    else if (st.mood === 'angry') poseIdx = 3;
    else if (st.mood === 'sleep') poseIdx = 4;
    else if (st.mood === 'happy' || st.mood === 'celebrate') poseIdx = 1;
    else if (st.mood === 'work' || st.mood === 'think') poseIdx = 2;

    const breatheWave = isRolling ? 0 : Math.sin(t * (st.mood === 'sleep' ? 1.8 : 2.9));
    const scaleYBreath = isRolling ? 1 : 1 + breatheWave * 0.018;
    const scaleXBreath = isRolling ? 1 : 1 - breatheWave * 0.012;
    const workBob = !isRolling && (st.mood === 'work' || st.mood === 'think') ? Math.sin(t * 4.8) * 1.6 : 0;
    const angryShake = !isRolling && st.mood === 'angry' ? Math.sin(t * 42) * 1.15 : 0;

    // Soft contact shadow on the snowbank (drawn upright under feet)
    if (st.yOffset > -18) {
      const shScale = clamp01(1 + st.yOffset / 34);
      ctx.save();
      ctx.fillStyle = isLight ? 'rgba(92,130,178,0.20)' : 'rgba(10,15,30,0.44)';
      ctx.beginPath();
      ctx.ellipse(cx, footY + 0.5, size * 0.27 * shScale, Math.max(2, size * 0.045) * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';

    if (isRolling) {
      const centerY = footY - size * 0.48 + st.yOffset;
      ctx.translate(cx, centerY);
      ctx.scale(st.squashX, st.squashY);
      ctx.rotate(st.angle);
      ctx.drawImage(
        bmp,
        poseIdx * CATGIRL_CELL_PX,
        0,
        CATGIRL_CELL_PX,
        CATGIRL_CELL_PX,
        -size * 0.5,
        -size * 0.5,
        size,
        size
      );
      if (Math.abs(st.vx) > 65) {
        const r = size * 0.48;
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.58)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0.25, 1.85);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.52)';
        ctx.beginPath();
        ctx.arc(0, 0, r, 3.35, 4.95);
        ctx.stroke();
      }
    } else {
      // Anchor at feet so breathing/squash stays firmly planted on snowbank!
      ctx.translate(cx + angryShake, footY + 2 + st.yOffset + workBob);
      ctx.scale(st.squashX * scaleXBreath * (st.facing < 0 ? -1 : 1), st.squashY * scaleYBreath);
      ctx.drawImage(
        bmp,
        poseIdx * CATGIRL_CELL_PX,
        0,
        CATGIRL_CELL_PX,
        CATGIRL_CELL_PX,
        -size * 0.5,
        -size,
        size,
        size
      );
    }
    ctx.restore();

    // Floating micro-icons (Zzz / Gemini star / 💢) above head when upright
    if (!isRolling) {
      ctx.save();
      const headTop = footY - size + st.yOffset + workBob;
      ctx.font = 'bold ' + Math.max(10, Math.round(size * 0.2)) + 'px -apple-system, system-ui, sans-serif';
      ctx.textAlign = 'center';
      if (st.mood === 'sleep') {
        const zOff = (t * 10) % 12;
        ctx.fillStyle = isLight ? 'rgba(99,102,241,0.78)' : 'rgba(196,181,253,0.88)';
        ctx.globalAlpha = clamp01(1 - zOff / 12);
        ctx.fillText('z', cx + size * 0.28, headTop + size * 0.22 - zOff);
      } else if (st.mood === 'think' || st.mood === 'work') {
        const pulse = 0.6 + 0.4 * Math.sin(t * 7);
        ctx.fillStyle = '#93c5fd';
        ctx.globalAlpha = pulse;
        drawStar4(ctx, cx + size * 0.34, headTop + size * 0.14, 5, 2);
      } else if (st.mood === 'angry') {
        ctx.fillStyle = '#fb7185';
        ctx.fillText('💢', cx + size * 0.32, headTop + size * 0.18);
      }
      ctx.restore();
    }
  }

  // Crisp 12x12 pixel-art Gemini lavender cat with pink/gold heterochromia eyes
  const PIXEL_CAT_GRID = [
    '..11....11..',
    '.1211..1121.',
    '.1111111111.',
    '.1114444111.',
    '111111111111',
    '11P111111G11',
    '111113311111',
    '.1111111111.',
    '..55555555..',
    '.5555555555.',
    '..55555555..',
    '..66....66..',
  ];

  function drawPixelCatgirl(ctx, cx, footY, size, st) {
    const t = st.time;
    const isRolling = Math.abs(st.vx) > 26 || Math.abs(st.angle) > 0.14;
    const px = Math.max(2, Math.round(size / 13));
    const gridW = 12 * px;
    const gridH = 12 * px;
    const cy = footY - gridH * 0.5 + st.yOffset + (isRolling ? 0 : Math.sin(t * 3) * 0.8);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(st.squashX, st.squashY);
    if (isRolling) ctx.rotate(st.angle);
    else if (st.facing < 0) ctx.scale(-1, 1);

    const blinking = st.mood === 'sleep' || (st.blinkTimer > 0 && st.blinkTimer < 0.13);
    const colors = {
      '1': '#c4b5fd',
      '2': '#f9a8d4',
      '3': '#fda4af',
      '4': '#60a5fa',
      '5': '#4f46e5',
      '6': '#fff1f2',
      P: blinking ? '#4c3b6e' : '#ff5fa2',
      G: blinking ? '#4c3b6e' : '#fbbf24',
    };

    const ox = -gridW / 2;
    const oy = -gridH / 2;
    for (let r = 0; r < 12; r++) {
      const row = PIXEL_CAT_GRID[r];
      for (let c = 0; c < 12; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        ctx.fillStyle = colors[ch];
        ctx.fillRect(Math.round(ox + c * px), Math.round(oy + r * px), px, px);
      }
    }
    // Wagging pixel tail
    const wag = Math.round(Math.sin(t * (st.mood === 'work' ? 10 : 4.5)) * px);
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(Math.round(ox - px * 2), Math.round(oy + 8 * px + wag * 0.5), px * 2, px);
    ctx.fillRect(Math.round(ox - px * 3), Math.round(oy + 7 * px + wag), px, px * 2);
    ctx.restore();
  }

  function createCatgirlEngine() {
    const state = {
      x: 0,
      initialized: false,
      vx: 0,
      yOffset: 0,
      vy: 0,
      angle: 0,
      squashX: 1,
      squashY: 1,
      facing: 1,
      mood: 'idle',
      moodTimer: 0,
      idleSeconds: 0,
      blinkTimer: 0,
      nextBlink: 2.8,
      time: 0,
      rollDistAcc: 0,
      bubbleText: '',
      bubbleTimer: 0,
      pokeCount: 0,
      lastPokeAt: 0,
    };

    const stars = [];
    const DEFAULT_STAR_COLORS = ['#60a5fa', '#c084fc', '#f472b6', '#fbbf24'];
    let activeStarColors = DEFAULT_STAR_COLORS;

    function spawnStars(x, y, count) {
      for (let i = 0; i < count; i++) {
        if (stars.length >= 24) stars.shift();
        stars.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y + (Math.random() - 0.5) * 12,
          vx: (Math.random() - 0.5) * 44,
          vy: -(16 + Math.random() * 28),
          r: 2.2 + Math.random() * 2.4,
          life: 0,
          max: 0.55 + Math.random() * 0.45,
          color: activeStarColors[i % activeStarColors.length],
        });
      }
    }

    function showBubble(text, dur) {
      state.bubbleText = String(text || '');
      state.bubbleTimer = dur || 2.4;
    }

    function setMood(mood, duration, bubble) {
      state.mood = mood;
      state.moodTimer = duration || 0;
      if (mood !== 'sleep') state.idleSeconds = 0;
      if (bubble) showBubble(bubble, Math.max(2.0, Math.min(3.5, duration || 2.4)));
    }

    function kickRoll(velocity, bubble, mood) {
      const dir = velocity === 0 ? (Math.random() < 0.5 ? -1 : 1) : velocity > 0 ? 1 : -1;
      state.vx = Math.max(-320, Math.min(320, velocity || dir * 165));
      state.facing = dir;
      state.vy = Math.min(state.vy, -58);
      state.squashX = 1.18;
      state.squashY = 0.84;
      state.idleSeconds = 0;
      if (mood) setMood(mood, 2.4, bubble);
      else if (bubble) showBubble(bubble, 2.2);
      spawnStars(state.x, 48, 5);
    }

    return {
      getState: () => state,

      isAnimating() {
        return (
          Math.abs(state.vx) > 6 ||
          Math.abs(state.vy) > 4 ||
          Math.abs(state.yOffset) > 0.5 ||
          Math.abs(state.angle) > 0.04 ||
          Math.abs(state.squashX - 1) > 0.02 ||
          stars.length > 0 ||
          state.mood === 'work' ||
          state.mood === 'celebrate' ||
          state.mood === 'angry'
        );
      },

      applyScrollDelta(deltaY, allowRoll) {
        if (!allowRoll || !Number.isFinite(deltaY) || Math.abs(deltaY) < 1.5) return false;
        // Convert vertical chat scroll directly into horizontal rolling velocity along the composer snowbank!
        const impulse = Math.max(-240, Math.min(240, deltaY * 2.1));
        state.vx = Math.max(-300, Math.min(300, state.vx * 0.45 + impulse));
        if (Math.abs(state.vx) > 10) state.facing = state.vx > 0 ? 1 : -1;
        state.idleSeconds = 0;
        if (state.mood === 'sleep') state.mood = 'idle';
        return true;
      },

      triggerRollDemo() {
        const dir = state.facing >= 0 ? 1 : -1;
        kickRoll(dir * 235, '滚起来喵~ ✦', 'happy');
      },

      triggerHop(bubble, mood) {
        state.vy = -95;
        state.squashX = 0.84;
        state.squashY = 1.22;
        state.idleSeconds = 0;
        if (mood) setMood(mood, 2.6, bubble);
        else if (bubble) showBubble(bubble, 2.2);
        spawnStars(state.x, 42, 6);
      },

      onPoke() {
        const now = performance.now();
        if (now - state.lastPokeAt < 900) state.pokeCount += 1;
        else state.pokeCount = 1;
        state.lastPokeAt = now;
        if (state.pokeCount >= 3) {
          state.pokeCount = 0;
          kickRoll((Math.random() < 0.5 ? -1 : 1) * 260, '别戳啦! 哈气! 💢', 'angry');
          return 'angry';
        }
        this.triggerHop(state.pokeCount === 2 ? '再戳要滚走啦~' : '喵~ ✦', 'happy');
        return 'happy';
      },

      onFling(vx) {
        kickRoll(Math.max(-320, Math.min(320, vx)), '起飞喵~ ✦', 'happy');
      },

      onAgentState(isWorking, streamingDeltaChars) {
        if (isWorking) {
          state.idleSeconds = 0;
          if (state.mood !== 'angry' && state.mood !== 'celebrate') {
            state.mood = streamingDeltaChars > 0 ? 'work' : 'think';
          }
          // Streaming text speed nudges playful micro-rolls along the snow ridge!
          if (streamingDeltaChars >= 16) {
            const boost = Math.min(130, 42 + streamingDeltaChars * 0.65);
            if (Math.abs(state.vx) < 75) {
              state.vx += state.facing * boost * 0.45;
            }
            if (Math.random() < 0.35) spawnStars(state.x, 42, 2);
          }
        } else if (state.mood === 'work' || state.mood === 'think') {
          // Just finished a turn -> celebratory spin roll!
          kickRoll(state.facing * 175, '搞定喵 ✦', 'celebrate');
        }
      },

      onConversationKeyword(kind) {
        if (kind === 'roll') {
          kickRoll(state.facing * 265, '收到，滚一圈喵~ 🌀', 'celebrate');
        } else if (kind === 'success') {
          kickRoll(state.facing * 170, '好耶! 成功啦 ✦', 'celebrate');
        } else if (kind === 'error') {
          kickRoll(-state.facing * 150, '呜哇报错了! 💦', 'angry');
        } else if (kind === 'snow') {
          kickRoll(state.facing * 190, '玩雪喵 ❄', 'happy');
        } else if (kind === 'sleep') {
          state.vx = 0;
          setMood('sleep', 12, '晚安喵 Zzz');
        }
      },

      stepAndDraw(ctx, timeSec, dt, bounds, snowEngine, opts) {
        const size = getCatDrawSize(opts.catSize, opts.isCompact, opts.style);
        const radius = size * 0.42;
        if (!state.initialized) {
          state.x = bounds.minX + (bounds.maxX - bounds.minX) * 0.24;
          state.initialized = true;
        }
        state.x = Math.max(bounds.minX, Math.min(bounds.maxX, state.x));
        state.time = timeSec;
        activeStarColors =
          opts.elementPalette && opts.elementPalette.sparkleColors
            ? opts.elementPalette.sparkleColors
            : DEFAULT_STAR_COLORS;

        if (dt > 0) {
          // Blinking timer
          if (state.blinkTimer > 0) {
            state.blinkTimer += dt;
            if (state.blinkTimer >= 0.15) state.blinkTimer = 0;
          } else {
            state.nextBlink -= dt;
            if (state.nextBlink <= 0) {
              state.blinkTimer = 0.001;
              state.nextBlink = 2.6 + Math.random() * 3.2;
            }
          }

          // Mood & bubble decay
          if (state.moodTimer > 0) {
            state.moodTimer -= dt;
            if (state.moodTimer <= 0 && state.mood !== 'work' && state.mood !== 'think') {
              state.mood = 'idle';
            }
          }
          if (state.bubbleTimer > 0) {
            state.bubbleTimer = Math.max(0, state.bubbleTimer - dt);
          }

          // Auto nap after 35s calm idle
          if (state.mood === 'idle' && Math.abs(state.vx) < 4) {
            state.idleSeconds += dt;
            if (state.idleSeconds > 35) state.mood = 'sleep';
          }

          // Horizontal rolling physics + snow edge bounce!
          if (Math.abs(state.vx) > 0.5) {
            const dx = state.vx * dt;
            state.x += dx;
            state.angle += dx / Math.max(10, radius);
            state.rollDistAcc += Math.abs(dx);

            // Kick up tiny snow puffs under her paws while rolling!
            if (opts.snowEnabled && opts.puffsEnabled && state.rollDistAcc >= 22) {
              state.rollDistAcc = 0;
              const ratio = clamp01((state.x - bounds.ridgeX) / bounds.ridgeW);
              snowEngine.puff(2, 0.94, false, ratio);
              spawnStars(state.x, snowEngine.getSurfaceY(state.x, opts.snowEnabled) - 6, 1);
            }

            // Elastic edge bounce
            if (state.x <= bounds.minX) {
              state.x = bounds.minX;
              state.vx = Math.abs(state.vx) * 0.62;
              state.facing = 1;
              state.squashX = 0.82;
              state.squashY = 1.18;
            } else if (state.x >= bounds.maxX) {
              state.x = bounds.maxX;
              state.vx = -Math.abs(state.vx) * 0.62;
              state.facing = -1;
              state.squashX = 0.82;
              state.squashY = 1.18;
            }

            // Snow friction deceleration
            state.vx *= Math.exp(-2.35 * dt);
            if (Math.abs(state.vx) < 5) state.vx = 0;
          } else {
            // Smoothly uncurl upright when roll stops
            if (Math.abs(state.angle) > 0.01) {
              const twoPi = Math.PI * 2;
              let norm = ((state.angle % twoPi) + twoPi) % twoPi;
              if (norm > Math.PI) norm -= twoPi;
              state.angle = norm * Math.exp(-10 * dt);
              if (Math.abs(state.angle) < 0.03) {
                state.angle = 0;
                state.squashX = 1.12;
                state.squashY = 0.89;
              }
            }
          }

          // Vertical hop gravity
          if (state.yOffset < 0 || state.vy < 0) {
            state.vy += 320 * dt;
            state.yOffset += state.vy * dt;
            if (state.yOffset >= 0) {
              state.yOffset = 0;
              if (state.vy > 45) {
                state.squashX = 1.16;
                state.squashY = 0.84;
              }
              state.vy = 0;
            }
          }

          // Spring squash & stretch recovery
          const sp = Math.min(1, dt * 11);
          state.squashX += (1 - state.squashX) * sp;
          state.squashY += (1 - state.squashY) * sp;

          // Update Gemini sparkle particles
          for (let i = stars.length - 1; i >= 0; i--) {
            const p = stars[i];
            p.life += dt;
            if (p.life >= p.max) {
              stars.splice(i, 1);
              continue;
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 26 * dt;
          }
        }

        // Draw Gemini sparkle trail
        for (let i = 0; i < stars.length; i++) {
          const p = stars[i];
          const a = clamp01(1 - p.life / p.max);
          ctx.save();
          ctx.globalAlpha = a * 0.9;
          ctx.fillStyle = p.color;
          drawStar4(ctx, p.x, p.y, p.r, p.r * 0.36);
          ctx.restore();
        }

        const footY = snowEngine.getSurfaceY(state.x, opts.snowEnabled) + 1;
        if (opts.style === 'pixel') {
          drawPixelCatgirl(ctx, state.x, footY, size, state);
        } else {
          drawChibiCatgirl(ctx, state.x, footY, size, state, opts.isLight, opts.onSpriteReady);
        }

        // Compact crystal speech bubble (auto-fades, never overlaps input box!)
        if (opts.bubbles && state.bubbleTimer > 0 && state.bubbleText) {
          const alpha = state.bubbleTimer < 0.35 ? clamp01(state.bubbleTimer / 0.35) : 1;
          ctx.save();
          ctx.globalAlpha = alpha * 0.94;
          ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
          const tw = ctx.measureText(state.bubbleText).width;
          const bw = tw + 14;
          const bh = 18;
          const bx = Math.max(6, Math.min(bounds.canvasW - bw - 6, state.x - bw / 2));
          const by = Math.max(3, footY - size - 16 + state.yOffset);
          const ep = opts.elementPalette;
          ctx.fillStyle = ep
            ? ep.bubbleBg
            : opts.isLight
              ? 'rgba(255,255,255,0.92)'
              : 'rgba(24,24,36,0.88)';
          ctx.strokeStyle = ep
            ? ep.bubbleBorder
            : opts.isLight
              ? 'rgba(139,92,246,0.45)'
              : 'rgba(167,139,250,0.55)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(bx, by, bw, bh, 9);
          } else {
            ctx.rect(bx, by, bw, bh);
          }
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = ep ? ep.bubbleInk : opts.isLight ? '#312e81' : '#ede9fe';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(state.bubbleText, bx + bw / 2, by + bh / 2 + 0.5);
          ctx.restore();
        }

        return { x: state.x, footY, size };
      },
    };
  }

  // ============================================================================
  // 5. Multi-Source Context Length Reader (Native Ring + AGY Trajectories Store)
  // ============================================================================
  function formatTokenCount(n) {
    const v = Number(n);
    if (!Number.isFinite(v) || v <= 0) return '0';
    if (v < 1000) return String(Math.round(v));
    if (v < 1000000) {
      const k = (v / 1000).toFixed(1);
      return (k.endsWith('.0') ? k.slice(0, -2) : k) + 'K';
    }
    const m = (v / 1000000).toFixed(1);
    return (m.endsWith('.0') ? m.slice(0, -2) : m) + 'M';
  }

  function getReactFiber(node) {
    if (!node) return null;
    try {
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) {
        if (keys[i].startsWith('__reactFiber$') || keys[i].startsWith('__reactInternalInstance$')) {
          return node[keys[i]] || null;
        }
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  function extractCascadeIdFromProps(props) {
    if (!props || typeof props !== 'object') return '';
    const direct =
      (typeof props.cascadeId === 'string' && props.cascadeId) ||
      (typeof props.conversationId === 'string' && props.conversationId) ||
      (typeof props.activeCascadeId === 'string' && props.activeCascadeId) ||
      (typeof props.effectiveCascadeId === 'string' && props.effectiveCascadeId) ||
      '';
    if (direct && direct.length >= 6) return direct;

    // Antigravity composer passes conversationId on child control ReactElements
    const nestedKeys = ['contextUsageIndicator', 'sideQuestionControl', 'permissionsSelector', 'floatingBanner'];
    for (let i = 0; i < nestedKeys.length; i++) {
      const el = props[nestedKeys[i]];
      const nid = el && el.props && (el.props.conversationId || el.props.cascadeId);
      if (typeof nid === 'string' && nid.length >= 6) return nid;
    }
    return '';
  }

  function extractUrlCascadeId() {
    try {
      const loc = window.location;
      const params = new URLSearchParams(loc.search || '');
      const qid = params.get('cascadeId') || params.get('conversationId') || params.get('id') || '';
      if (qid && qid.length >= 6) return qid;
      const pathAndHash = (loc.pathname || '') + ' ' + (loc.hash || '');
      const seg = pathAndHash.match(/(?:conversation|cascade|chat|thread)s?\/([a-zA-Z0-9_-]{8,})/i);
      if (seg && seg[1]) return seg[1];
      const uuid = pathAndHash.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
      if (uuid && uuid[0]) return uuid[0];
    } catch (_) {
      // ignore
    }
    return '';
  }

  function findActiveCascadeId(composerOuter) {
    // 1. Walk React Fiber ancestors of composerOuter for exact active conversationId/cascadeId
    let cur = getReactFiber(composerOuter);
    let hops = 0;
    while (cur && hops < 64) {
      hops++;
      try {
        const id = extractCascadeIdFromProps(cur.memoizedProps);
        if (id) return id;
      } catch (_) {
        // ignore
      }
      cur = cur.return;
    }
    // 2. DOM attribute (scoped to composer ancestor first)
    const scope = composerOuter && composerOuter.closest ? composerOuter.closest('[data-cascade-id]') : null;
    if (scope) {
      const cid = scope.getAttribute('data-cascade-id') || '';
      if (cid) return cid;
    }
    // 3. URL path/query
    return extractUrlCascadeId();
  }

  function getConversationKey(composerOuter) {
    const cid = findActiveCascadeId(composerOuter);
    return cid + '|' + window.location.pathname + window.location.search;
  }

  function extractSummaryFromUsage(usage, compacted, source, sourceLabel) {
    if (!usage || typeof usage !== 'object') return null;
    const used = Number(usage.estimatedTokensUsed);
    const max = Number(usage.maxContextTokens);
    if (!Number.isFinite(used) || used <= 0 || !Number.isFinite(max) || max <= 0) return null;
    const rawFrac = clamp01(used / max);
    const comp = Boolean(compacted);
    return {
      fraction: comp ? 0 : rawFrac,
      rawFraction: rawFrac,
      compacted: comp,
      usedTokens: used,
      maxTokens: max,
      source: source || 'agy-store',
      sourceLabel: sourceLabel || 'AGY 实时上下文',
      percent: Math.round(rawFrac * 100),
      detail: formatTokenCount(used) + ' / ' + formatTokenCount(max),
    };
  }

  function extractSummaryFromObject(obj, source, sourceLabel) {
    if (!obj || typeof obj !== 'object') return null;
    if (
      typeof obj.usedFraction === 'number' &&
      Number.isFinite(obj.usedFraction) &&
      typeof obj.usedTokens === 'number' &&
      typeof obj.maxTokens === 'number' &&
      obj.maxTokens > 0
    ) {
      const uf = clamp01(obj.usedFraction);
      const comp = Boolean(obj.compactedSinceLastCall);
      return {
        fraction: comp ? 0 : uf,
        rawFraction: uf,
        compacted: comp,
        usedTokens: obj.usedTokens,
        maxTokens: obj.maxTokens,
        source: source || 'react-fiber',
        sourceLabel: sourceLabel || 'AGY 实时上下文',
        percent: Math.round(uf * 100),
        detail: formatTokenCount(obj.usedTokens) + ' / ' + formatTokenCount(obj.maxTokens),
      };
    }
    if (
      typeof obj.usedFraction === 'number' &&
      Number.isFinite(obj.usedFraction) &&
      typeof obj.compactedSinceLastCall === 'boolean'
    ) {
      const uf = clamp01(obj.usedFraction);
      const comp = obj.compactedSinceLastCall;
      return {
        fraction: comp ? 0 : uf,
        rawFraction: uf,
        compacted: comp,
        source: source || 'react-fiber',
        sourceLabel: sourceLabel || 'AGY 实时上下文',
        percent: Math.round(uf * 100),
        detail: Math.round(uf * 100) + '%',
      };
    }
    if (typeof obj.estimatedTokensUsed === 'number' && typeof obj.maxContextTokens === 'number') {
      return extractSummaryFromUsage(obj, false, source, sourceLabel);
    }
    return null;
  }

  function detectCompactedFromAgentState(agentState, lastStepIndex) {
    if (!agentState || typeof agentState !== 'object') return false;
    try {
      const slice = agentState.trajectorySlice;
      const steps = slice && Array.isArray(slice.stepsInSlice) ? slice.stepsInSlice : [];
      const threshold = Number.isFinite(lastStepIndex) ? lastStepIndex : -1;
      for (let i = steps.length - 1; i >= 0; i--) {
        const st = steps[i];
        if (!st || typeof st !== 'object') continue;
        const meta = st.metadata;
        const idx =
          meta && typeof meta.stepIndex === 'number'
            ? meta.stepIndex
            : meta && typeof meta.index === 'number'
              ? meta.index
              : -1;
        if (threshold >= 0 && idx >= 0 && idx < threshold) break;
        if (st.step && st.step.case === 'checkpoint') {
          const val = st.step.value;
          if (!val || !val.intentOnly) return true;
        }
      }
      const indices = agentState.compactedAtStepIndices;
      if (Array.isArray(indices) && indices.length > 0 && threshold >= 0) {
        const latest = indices[indices.length - 1];
        if (typeof latest === 'number' && latest >= threshold) return true;
      }
    } catch (_) {
      // ignore
    }
    return false;
  }

  function summarizeAgentState(agentState, fallbackMaxTokens) {
    if (!agentState || typeof agentState !== 'object') return null;

    // 1. Authentic Antigravity contextWindowUsage (identical to Yue/Xue in mc2qke.js)
    const usage = agentState.contextWindowUsage;
    if (usage && usage.estimatedTokensUsed > 0 && usage.maxContextTokens > 0) {
      const compacted = detectCompactedFromAgentState(agentState, usage.lastStepIndex);
      const exact = extractSummaryFromUsage(usage, compacted, 'agy-store', 'AGY 实时上下文');
      if (exact) return { exact, stepsFallback: null };
    }

    // 2. Trajectory step count fallback when contextWindowUsage is not populated yet
    const slice = agentState.trajectorySlice;
    if (slice && typeof slice === 'object') {
      const totalSteps = Math.max(
        Number(slice.totalStepsLength) || 0,
        Array.isArray(slice.stepsInSlice) ? slice.stepsInSlice.length : 0
      );
      if (totalSteps > 0) {
        const cap = Math.max(16000, Number(fallbackMaxTokens) || 128000);
        const estTokens = Math.min(cap, 4500 + totalSteps * 1850);
        const frac = clamp01(estTokens / cap);
        return {
          exact: null,
          stepsFallback: {
            fraction: frac,
            rawFraction: frac,
            compacted: false,
            source: 'agy-steps',
            sourceLabel: 'AGY 轨迹步数',
            percent: Math.round(frac * 100),
            detail: totalSteps + ' 步 (~' + formatTokenCount(estTokens) + ' / ' + formatTokenCount(cap) + ')',
          },
        };
      }
    }
    return null;
  }

  function readNativeContextRing(composerOuter) {
    // Prefer ring inside this composer, otherwise global visible ring
    const btn =
      (composerOuter && composerOuter.querySelector('[data-testid="context-usage-indicator"]')) ||
      document.querySelector('[data-testid="context-usage-indicator"]');
    if (!btn) return null;

    // 0. Check React Fiber on the ring itself (jve/gve holds exact summary with token counts!)
    let cur = getReactFiber(btn);
    let hops = 0;
    while (cur && hops < 12) {
      hops++;
      try {
        const hit = extractSummaryFromObject(cur.memoizedProps && cur.memoizedProps.summary, 'native-ring', '原生上下文环');
        if (hit) return hit;
        // Check useSyncExternalStore hook state on jve
        if (cur.tag === 0 || cur.tag === 11 || cur.tag === 15) {
          let h = cur.memoizedState;
          let hc = 0;
          while (h && hc < 12) {
            hc++;
            const val = h.memoizedState;
            const s1 = extractSummaryFromObject(val, 'native-ring', '原生上下文环');
            if (s1) return s1;
            if (val && typeof val === 'object' && val.value) {
              const s2 = extractSummaryFromObject(val.value, 'native-ring', '原生上下文环');
              if (s2) return s2;
            }
            h = h.next;
          }
        }
      } catch (_) {
        // ignore
      }
      cur = cur.return;
    }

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
    const panel =
      document.querySelector('[data-testid="context-usage-panel"]') ||
      document.querySelector('[data-testid="context-usage-popover"]');
    if (!panel) return null;

    // Check React Fiber on hve (holds exact summary with usedTokens/maxTokens)
    let cur = getReactFiber(panel);
    let hops = 0;
    while (cur && hops < 10) {
      hops++;
      try {
        const hit = extractSummaryFromObject(cur.memoizedProps && cur.memoizedProps.summary, 'native-panel', '原生详情面板');
        if (hit) return hit;
      } catch (_) {
        // ignore
      }
      cur = cur.return;
    }

    const txt = panel.textContent || '';
    const m = txt.match(/(\d+(?:\.\d+)?)\s*%\s*(?:used|of the context|已用|已使用)/i) || txt.match(/(\d+(?:\.\d+)?)\s*%/);
    if (!m) return null;
    const fraction = clamp01(Number.parseFloat(m[1]) / 100);
    const compacted = /compact|压缩|壓縮/i.test(txt);
    const tokMatch = txt.match(/(\d+(?:\.\d+)?\s*[KM])\s*\/\s*(\d+(?:\.\d+)?\s*[KM])/i);
    return {
      fraction: compacted ? 0 : fraction,
      rawFraction: fraction,
      compacted,
      source: 'native-panel',
      sourceLabel: '原生详情面板',
      percent: Math.round(fraction * 100),
      detail: tokMatch ? tokMatch[1].replace(/\s+/g, '') + ' / ' + tokMatch[2].replace(/\s+/g, '') : m[0],
    };
  }

  function readTrajectoriesManager(manager, preferredCascadeId, fallbackMaxTokens) {
    if (!manager || typeof manager !== 'object') return null;
    let bestStepsFallback = null;

    // 1. Direct read-only lookup via peek(cascadeId) — zero subscription/side-effects
    if (preferredCascadeId && typeof manager.peek === 'function') {
      try {
        const provider = manager.peek(preferredCascadeId);
        const state = provider && typeof provider.getState === 'function' ? provider.getState() : null;
        const res = summarizeAgentState(state, fallbackMaxTokens);
        if (res) {
          if (res.exact) return { exact: res.exact, stepsFallback: null };
          if (res.stepsFallback) bestStepsFallback = res.stepsFallback;
        }
      } catch (_) {
        // ignore
      }
    }

    // 2. Read-only scan of getAgentStates() Map (handles missing/stale cascadeId on Remote Control)
    if (typeof manager.getAgentStates === 'function') {
      try {
        const statesMap = manager.getAgentStates();
        if (statesMap && typeof statesMap.entries === 'function') {
          let bestExact = null;
          let bestExactScore = -1;
          let bestStepScore = -1;
          const urlId = extractUrlCascadeId();

          for (const [id, entry] of statesMap.entries()) {
            if (!entry || entry.cancelled) continue;
            const prov = entry.provider;
            if (!prov || typeof prov.getState !== 'function') continue;
            const state = prov.getState();
            const res = summarizeAgentState(state, fallbackMaxTokens);
            if (!res) continue;

            const holds = Number(entry.holds) || 0;
            const idBonus =
              (preferredCascadeId && id === preferredCascadeId ? 1000 : 0) +
              (urlId && id === urlId ? 500 : 0) +
              (holds > 0 ? 100 + Math.min(50, holds) : 0);

            if (res.exact) {
              const score = idBonus + (res.exact.usedTokens > 0 ? 20 : 0) + (res.exact.maxTokens >= 100000 ? 10 : 0);
              if (score > bestExactScore) {
                bestExactScore = score;
                bestExact = res.exact;
              }
            } else if (res.stepsFallback) {
              const score = idBonus + res.stepsFallback.percent;
              if (score > bestStepScore) {
                bestStepScore = score;
                bestStepsFallback = res.stepsFallback;
              }
            }
          }

          if (bestExact) return { exact: bestExact, stepsFallback: null };
        }
      } catch (_) {
        // ignore
      }
    }

    return bestStepsFallback ? { exact: null, stepsFallback: bestStepsFallback } : null;
  }

  function probeReactFiberContext(composerOuter, fallbackMaxTokens) {
    const anchors = [composerOuter];
    const convView =
      (composerOuter && composerOuter.closest && composerOuter.closest('[data-testid="conversation-view"], main')) ||
      document.querySelector('[data-testid="conversation-view"], main');
    if (convView && convView !== composerOuter) anchors.push(convView);

    let activeCascadeId = findActiveCascadeId(composerOuter);
    let stepsFallback = null;
    const visited = new Set();

    for (let a = 0; a < anchors.length; a++) {
      let cur = getReactFiber(anchors[a]);
      let hops = 0;
      while (cur && hops < 140) {
        hops++;
        if (visited.has(cur)) break;
        visited.add(cur);

        try {
          const props = cur.memoizedProps;
          if (props && typeof props === 'object') {
            if (!activeCascadeId) {
              const foundId = extractCascadeIdFromProps(props);
              if (foundId) activeCascadeId = foundId;
            }

            // A. Direct props hit (gve / hve / wrapper)
            if (typeof props.fraction === 'number' && Number.isFinite(props.fraction)) {
              const uf = clamp01(props.fraction);
              const comp = Boolean(props.compactedSinceLastCall);
              return {
                exact: {
                  fraction: comp ? 0 : uf,
                  rawFraction: uf,
                  compacted: comp,
                  source: 'react-fiber',
                  sourceLabel: 'AGY 实时上下文',
                  percent: Math.round(uf * 100),
                  detail: Math.round(uf * 100) + '%',
                },
                stepsFallback: null,
              };
            }
            const propSum =
              extractSummaryFromObject(props.summary, 'react-fiber', 'AGY 实时上下文') ||
              extractSummaryFromUsage(props.contextWindowUsage, false, 'react-fiber', 'AGY 实时上下文');
            if (propSum) return { exact: propSum, stepsFallback: null };

            // B. TrajectoriesContextProvider (_.TEc.Provider -> dOi manager)!
            const val = props.value;
            if (
              val &&
              typeof val === 'object' &&
              typeof val.getAgentStates === 'function' &&
              typeof val.peek === 'function'
            ) {
              const storeRes = readTrajectoriesManager(val, activeCascadeId, fallbackMaxTokens);
              if (storeRes) {
                if (storeRes.exact) return { exact: storeRes.exact, stepsFallback: null };
                if (storeRes.stepsFallback && !stepsFallback) stepsFallback = storeRes.stepsFallback;
              }
            }
          }

          // C. Function component hooks (e.g. useSyncExternalStore holding Yue/uze summary)
          if (cur.tag === 0 || cur.tag === 11 || cur.tag === 14 || cur.tag === 15) {
            let h = cur.memoizedState;
            let hc = 0;
            while (h && hc < 28) {
              hc++;
              const hv = h.memoizedState;
              if (hv && typeof hv === 'object') {
                const s1 = extractSummaryFromObject(hv, 'react-fiber', 'AGY 实时上下文');
                if (s1) return { exact: s1, stepsFallback: null };
                if (hv.value && typeof hv.value === 'object') {
                  const s2 = extractSummaryFromObject(hv.value, 'react-fiber', 'AGY 实时上下文');
                  if (s2) return { exact: s2, stepsFallback: null };
                }
              }
              h = h.next;
            }
          }
        } catch (_) {
          // ignore read errors
        }
        cur = cur.return;
      }
    }

    return stepsFallback ? { exact: null, stepsFallback } : null;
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
        composerOuter.closest('[data-testid="conversation-view"], [data-cascade-id], [data-testid="session-chat-view"], main')) ||
      document.querySelector('[data-testid="conversation-view"], [data-testid="session-chat-view"], [data-cascade-id]') ||
      document.querySelector('main');

    if (!root) {
      return {
        fraction: 0,
        rawFraction: 0,
        compacted: false,
        source: 'dom-estimate',
        sourceLabel: '对话估算',
        percent: 0,
        detail: '新对话',
      };
    }

    const msgNodes = root.querySelectorAll(
      '[data-testid="user-message"], [data-testid="user-message-bubble"], [data-testid="user-message-content"], [data-testid="agent-response"], [data-testid="planner-response-text"], [data-testid="live-user-turn"], [data-testid="live-agent-turn"], [data-testid="teammate-message-bubble"]'
    );
    const toolNodes = root.querySelectorAll(
      '[data-testid="tool-group-collapsible"], [data-testid="mcp-tool-step"], [data-testid="thinking-collapsible-trigger"], [data-testid="worked-for-collapsible"], [data-testid="step-plan-chip"]'
    );
    const hasOlderTruncated = Boolean(
      root.querySelector('[data-testid="load-older-messages-button"], [data-testid="session-chat-load-older"]')
    );

    let estTokens = 0;
    if (msgNodes.length > 0 || toolNodes.length > 0) {
      const seen = new Set();
      for (let i = 0; i < msgNodes.length; i++) {
        const n = msgNodes[i];
        let nested = false;
        for (let p = n.parentElement; p && p !== root; p = p.parentElement) {
          if (seen.has(p)) {
            nested = true;
            break;
          }
        }
        if (nested) continue;
        seen.add(n);
        estTokens += estimateTokensFromText(n.textContent || '');
      }
      // Collapsed tool/thought blocks carry significant hidden context (file reads, command outputs)
      estTokens += toolNodes.length * 1400;
      if (hasOlderTruncated) estTokens += 24000;
      if (seen.size > 0 || toolNodes.length > 0) estTokens += 4500;
    } else {
      // Check if we are in an active non-empty chat viewport (exclude welcome/new-chat empty state)
      const viewport = root.querySelector(
        '[data-testid="turn-cards-container"], [data-testid="session-chat-messages"], [data-testid="autoscroll-viewport"], [data-ag-autoscroll="true"]'
      );
      if (viewport) {
        const cloneText = (viewport.textContent || '').trim();
        const composerText = composerOuter ? (composerOuter.textContent || '').trim() : '';
        const textLen = Math.max(0, cloneText.length - composerText.length);
        if (textLen > 120) {
          estTokens = Math.round(textLen / 3.0) + 4500;
        }
      }
    }

    const cap = Math.max(16000, Number(fallbackMaxTokens) || 128000);
    if (estTokens <= 0) {
      return {
        fraction: 0,
        rawFraction: 0,
        compacted: false,
        source: 'dom-estimate',
        sourceLabel: '对话估算',
        percent: 0,
        detail: '新对话 (0 / ' + formatTokenCount(cap) + ')',
      };
    }

    const fraction = clamp01(estTokens / cap);
    return {
      fraction,
      rawFraction: fraction,
      compacted: false,
      source: 'dom-estimate',
      sourceLabel: '对话估算',
      percent: Math.round(fraction * 100),
      detail: '~' + formatTokenCount(estTokens) + ' / ' + formatTokenCount(cap),
    };
  }

  function readContextState(composerOuter, settings) {
    // 1. Native context usage ring (exact float/tokens from Fiber + SVG + aria-label)
    const ring = readNativeContextRing(composerOuter);
    if (ring) return ring;

    // 2. Open context usage popover/panel
    const panel = readOpenContextPanel();
    if (panel) return panel;

    // 3. Direct read-only probe of Antigravity TrajectoriesContextProvider (live AgentState.contextWindowUsage)
    const fiberRes = probeReactFiberContext(composerOuter, settings.fallbackMaxTokens);
    if (fiberRes && fiberRes.exact) return fiberRes.exact;

    // 4. Trajectory step count from live AgentState when contextWindowUsage is absent
    if (fiberRes && fiberRes.stepsFallback) return fiberRes.stepsFallback;

    // 5. Fallback DOM conversation token estimator
    return estimateContextFromDom(composerOuter, settings.fallbackMaxTokens);
  }

  // ============================================================================
  // 5B. Gemini-chan Elements Theme Engine (Carbon 06 C / Neon 10 Ne / Helium 02 He)
  //     Artwork & SVG animations credit: @OrangeOrcaDraws (CC BY-NC-SA 4.0 / MIT)
  // ============================================================================
  const ELEMENTS_UPSTREAM_SHA = 'fad15d41dc73d6e315b0587d6baaf5e14ee1464c';
  const ELEMENTS_FALLBACK_BASE =
    'https://raw.githubusercontent.com/OrangeOrcaDraws/gemini-chan-theme/' + ELEMENTS_UPSTREAM_SHA + '/assets';

  const ELEMENTS_THEMES = Object.freeze({
    carbon: Object.freeze({
      key: 'carbon',
      id: 'gemini-carbon',
      num: '06',
      symbol: 'C',
      shortLabel: 'Carbon',
      mass: '12.011',
      config: '1s² 2s² 2p² · sp² / sp³',
      spectrumLabel: 'ATOMIC SPECTRUM · 426–658 nm',
      mode: 'dark',
      seeds: Object.freeze({
        background: '#1B1C20',
        foreground: '#C6C8CE',
        primary: '#3D6CD4',
        primaryForeground: '#FFFFFF',
        sidebar: '#1C1D22',
        card: '#212329',
        homeGlow: '#E2C07D16',
        border: '#C8D0E01A',
        cardBorder: '#E2C07D26',
        sidebarStrong: '#191A1F',
        cardStrong: '#262830',
        borderStrong: '#C8D0E02E',
        cardBorderStrong: '#E2C07D44',
      }),
      palette: Object.freeze({
        brand: '#E2B767',
        accent: '#5A8DEE',
        spectrum: 'linear-gradient(105deg, #5a8dee, #8ea8e8 36%, #e2b767 74%, #f2d599)',
        cardGlass: 'rgba(33, 35, 41, 0.84)',
        cardStrongGlass: 'rgba(38, 40, 48, 0.90)',
        sidebarGlass: 'rgba(28, 29, 34, 0.90)',
        codeGlass: 'rgba(22, 23, 28, 0.86)',
        popoverBg: 'rgba(25, 26, 31, 0.94)',
        sparkleColors: ['#E2C07D', '#5A8DEE', '#FFF6DC', '#9FB4E8'],
        bubbleBg: 'rgba(30, 32, 39, 0.92)',
        bubbleBorder: 'rgba(226, 192, 125, 0.56)',
        bubbleInk: '#F4E6C5',
      }),
      wallpapers: Object.freeze({
        home: 'home-carbon.svg',
        chat: 'chat-carbon.svg',
        chatColumn: 'chatcol-carbon.svg',
        homeOpacity: 0.92,
        chatOpacity: 0.95,
        chatColumnOpacity: 0.92,
      }),
    }),
    neon: Object.freeze({
      key: 'neon',
      id: 'gemini-neon',
      num: '10',
      symbol: 'Ne',
      shortLabel: 'Neon',
      mass: '20.180',
      config: '1s² 2s² 2p⁶ · CLOSED SHELL',
      spectrumLabel: 'EMISSION LINES · 585–693 nm (640.2)',
      mode: 'dark',
      seeds: Object.freeze({
        background: '#1A1C25',
        foreground: '#C6C8D2',
        primary: '#B84967',
        primaryForeground: '#FFFFFF',
        sidebar: '#1B1D27',
        card: '#202330',
        homeGlow: '#EB7C8E18',
        border: '#B89CF51C',
        cardBorder: '#EB7C8E2A',
        sidebarStrong: '#181A23',
        cardStrong: '#262938',
        borderStrong: '#B89CF533',
        cardBorderStrong: '#EB7C8E4C',
      }),
      palette: Object.freeze({
        brand: '#FF626E',
        accent: '#EB7C8E',
        spectrum: 'linear-gradient(105deg, #9b8aff, #e47eb8 38%, #ff626e 72%, #ffa86b)',
        cardGlass: 'rgba(32, 35, 48, 0.84)',
        cardStrongGlass: 'rgba(38, 41, 56, 0.90)',
        sidebarGlass: 'rgba(27, 29, 39, 0.90)',
        codeGlass: 'rgba(22, 24, 34, 0.88)',
        popoverBg: 'rgba(24, 26, 35, 0.94)',
        sparkleColors: ['#FF626E', '#B89CF5', '#FFA86B', '#FFB5C2'],
        bubbleBg: 'rgba(30, 32, 46, 0.92)',
        bubbleBorder: 'rgba(235, 124, 142, 0.58)',
        bubbleInk: '#FFDCE3',
      }),
      wallpapers: Object.freeze({
        home: 'home-neon.svg',
        chat: 'chat-neon.svg',
        chatColumn: 'chatcol-neon.svg',
        homeOpacity: 0.92,
        chatOpacity: 0.95,
        chatColumnOpacity: 0.92,
      }),
    }),
    helium: Object.freeze({
      key: 'helium',
      id: 'gemini-helium',
      num: '02',
      symbol: 'He',
      shortLabel: 'Helium',
      mass: '4.0026',
      config: '1s² · ZERO-GRAVITY NOBLE',
      spectrumLabel: 'HELIUM D3 SPECTRUM · 447–668 nm',
      mode: 'light',
      seeds: Object.freeze({
        background: '#C4CDDB',
        foreground: '#262D40',
        primary: '#3B71DC',
        primaryForeground: '#FFFFFF',
        sidebar: '#C6CFDD',
        card: '#D8DFE9',
        homeGlow: '#7A8CA848',
        border: '#355FA83A',
        cardBorder: '#355FA850',
        sidebarStrong: '#BCC6D6',
        cardStrong: '#DEE4EE',
        borderStrong: '#355FA856',
        cardBorderStrong: '#355FA86C',
      }),
      palette: Object.freeze({
        brand: '#3B71DC',
        accent: '#3B71DC',
        spectrum: 'linear-gradient(105deg, #42b4e6, #3b71dc 42%, #8e9bf0 70%, #e4b457)',
        cardGlass: 'rgba(216, 223, 233, 0.84)',
        cardStrongGlass: 'rgba(222, 228, 238, 0.92)',
        sidebarGlass: 'rgba(198, 207, 221, 0.90)',
        codeGlass: 'rgba(228, 234, 243, 0.90)',
        popoverBg: 'rgba(224, 231, 240, 0.95)',
        sparkleColors: ['#3B71DC', '#E4B457', '#42B4E6', '#8E9BF0'],
        bubbleBg: 'rgba(232, 238, 247, 0.95)',
        bubbleBorder: 'rgba(59, 113, 220, 0.48)',
        bubbleInk: '#1F3A6E',
      }),
      wallpapers: Object.freeze({
        home: 'home-helium.svg',
        chat: 'chat-helium.svg',
        chatColumn: 'chatcol-helium.svg',
        homeOpacity: 1.0,
        chatOpacity: 0.95,
        chatColumnOpacity: 0.92,
      }),
    }),
    christmas: Object.freeze({
      key: 'christmas',
      id: 'gemini-christmas',
      num: '25',
      symbol: 'Xm',
      shortLabel: 'Christmas',
      mass: '12.25',
      config: 'PINE · GOLD · STARLIGHT',
      spectrumLabel: 'WINTER NOEL SPECTRUM · PINE & GOLD',
      mode: 'dark',
      particles: 'christmas',
      seeds: Object.freeze({
        background: '#0B1612',
        foreground: '#F5EFE6',
        primary: '#E63946',
        primaryForeground: '#FFFFFF',
        sidebar: '#0E1C17',
        card: '#142620',
        homeGlow: '#F4C44E30',
        border: '#F4C44E26',
        cardBorder: '#F4C44E3A',
        sidebarStrong: '#0A1511',
        cardStrong: '#1A3129',
        borderStrong: '#F4C44E46',
        cardBorderStrong: '#F4C44E62',
      }),
      palette: Object.freeze({
        brand: '#F4C44E',
        accent: '#E63946',
        spectrum: 'linear-gradient(105deg, #2ecc71, #f4c44e 46%, #e63946 80%, #ffd166)',
        cardGlass: 'rgba(20, 38, 32, 0.88)',
        cardStrongGlass: 'rgba(24, 46, 38, 0.94)',
        sidebarGlass: 'rgba(14, 28, 23, 0.92)',
        codeGlass: 'rgba(11, 23, 19, 0.92)',
        popoverBg: 'rgba(14, 28, 23, 0.96)',
        sparkleColors: ['#F4C44E', '#E63946', '#34D399', '#FFF7D6'],
        bubbleBg: 'rgba(20, 38, 32, 0.95)',
        bubbleBorder: 'rgba(244, 196, 78, 0.58)',
        bubbleInk: '#FFF5DD',
      }),
      wallpapers: Object.freeze({
        bgEffect: 'christmas',
        chatEffect: 'christmas',
        home: '',
        chat: '',
        chatColumn: '',
        homeOpacity: 1.0,
        chatOpacity: 0.92,
        chatColumnOpacity: 0.9,
      }),
    }),
  });

  const ELEMENT_KEYS = ['carbon', 'neon', 'helium', 'christmas'];
  const elSvgBlobCache = new Map();
  const elSvgPending = new Map();
  const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
  const RGB_COLOR_RE = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/;
  const VALID_BG_EFFECTS = new Set(['none', 'orbitals', 'aurora', 'starfield', 'rain', 'sakura', 'bubbles', 'christmas']);
  const VALID_PRESETS = new Set(['none', 'carbon', 'neon', 'helium', 'christmas']);
  const VALID_PARTICLES = new Set(['auto', 'snow', 'carbon', 'neon', 'helium', 'sakura', 'christmas']);

  function safeThemeColor(v, fallback) {
    if (typeof v !== 'string') return fallback;
    const t = v.trim();
    return HEX_COLOR_RE.test(t) || RGB_COLOR_RE.test(t) ? t : fallback;
  }

  function themeColorToRgba(color, alpha) {
    const a = clamp01(Number(alpha)).toFixed(3);
    if (typeof color !== 'string') return 'rgba(30,32,40,' + a + ')';
    const t = color.trim();
    if (t.startsWith('#')) {
      const hex = t.slice(1);
      let r = 30;
      let g = 32;
      let b = 40;
      if (hex.length === 3 || hex.length === 4) {
        r = Number.parseInt(hex[0] + hex[0], 16);
        g = Number.parseInt(hex[1] + hex[1], 16);
        b = Number.parseInt(hex[2] + hex[2], 16);
      } else if (hex.length === 6 || hex.length === 8) {
        r = Number.parseInt(hex.slice(0, 2), 16);
        g = Number.parseInt(hex.slice(2, 4), 16);
        b = Number.parseInt(hex.slice(4, 6), 16);
      }
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
      }
    }
    const m = t.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
    if (m) return 'rgba(' + m[1] + ',' + m[2] + ',' + m[3] + ',' + a + ')';
    return 'rgba(30,32,40,' + a + ')';
  }

  function safeShortThemeText(v, maxLen, fallback) {
    if (typeof v !== 'string') return fallback;
    const cleaned = v.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
    return cleaned || fallback;
  }

  function slugifyAgentThemeId(v) {
    const base = String(v || 'agent-theme')
      .toLowerCase()
      .replace(/^custom:/, '')
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 28);
    return base || 'agent-theme';
  }

  function parseAndNormalizeAgentTheme(rawText) {
    if (typeof rawText !== 'string' || rawText.length < 24 || rawText.length > 24000) return null;
    if (rawText.indexOf('{') === -1) return null;
    if (rawText.indexOf('$agyTheme') === -1 && rawText.indexOf('"seeds"') === -1) return null;

    let cleaned = rawText.trim();
    const fence = cleaned.match(/^```[a-zA-Z0-9_-]*\s*([\s\S]*?)```$/);
    if (fence && fence[1]) cleaned = fence[1].trim();
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace === -1 || lastBrace <= firstBrace) return null;

    let obj = null;
    try {
      obj = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    } catch (_) {
      return null;
    }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;

    const hasMarker = obj.$agyTheme === 1 || obj.$agyTheme === '1' || obj.$agyTheme === true;
    const hasCoreSeeds = obj.seeds && typeof obj.seeds === 'object' && (obj.mode === 'dark' || obj.mode === 'light');
    if (!hasMarker && !hasCoreSeeds) return null;

    const mode = obj.mode === 'light' ? 'light' : 'dark';
    const basePreset = mode === 'light' ? ELEMENTS_THEMES.helium : ELEMENTS_THEMES.carbon;
    const rawSeeds = obj.seeds && typeof obj.seeds === 'object' ? obj.seeds : {};
    const rawPal = obj.palette && typeof obj.palette === 'object' ? obj.palette : {};
    const rawWp = obj.wallpaper && typeof obj.wallpaper === 'object' ? obj.wallpaper : {};
    const rawCard = obj.elementCard && typeof obj.elementCard === 'object' ? obj.elementCard : {};

    const bg = safeThemeColor(rawSeeds.background, basePreset.seeds.background);
    const fg = safeThemeColor(rawSeeds.foreground, basePreset.seeds.foreground);
    const primary = safeThemeColor(rawSeeds.primary, basePreset.seeds.primary);
    const primaryFg = safeThemeColor(rawSeeds.primaryForeground, '#FFFFFF');
    const sidebar = safeThemeColor(rawSeeds.sidebar, bg);
    const card = safeThemeColor(rawSeeds.card, basePreset.seeds.card);
    const brand = safeThemeColor(rawPal.brand, primary);
    const accent = safeThemeColor(rawPal.accent, primary);

    let stops = Array.isArray(rawPal.spectrum)
      ? rawPal.spectrum.map((c) => safeThemeColor(c, '')).filter(Boolean).slice(0, 5)
      : [];
    if (stops.length < 2) stops = [accent, brand, primary];
    const spectrumCss = 'linear-gradient(105deg, ' + stops.join(', ') + ')';

    const preset = VALID_PRESETS.has(rawWp.preset) ? rawWp.preset : 'none';
    const bgEffect = VALID_BG_EFFECTS.has(rawWp.bgEffect)
      ? rawWp.bgEffect
      : preset === 'none'
        ? 'aurora'
        : 'none';
    const chatEffect = VALID_BG_EFFECTS.has(rawWp.chatEffect)
      ? rawWp.chatEffect
      : bgEffect === 'none'
        ? 'none'
        : 'orbitals';
    const wpOpacity = Math.max(0.35, Math.min(1.0, Number.isFinite(Number(rawWp.opacity)) ? Number(rawWp.opacity) : 0.92));
    const particles = VALID_PARTICLES.has(obj.particles) ? obj.particles : 'auto';

    const slug = slugifyAgentThemeId(obj.id || obj.label);
    const key = 'custom:' + slug;
    const label = safeShortThemeText(obj.label || obj.name, 28, slug);
    const sym = safeShortThemeText(rawCard.symbol, 4, label.slice(0, 2).toUpperCase());
    const num = safeShortThemeText(rawCard.num, 4, 'AI');
    const name = safeShortThemeText(rawCard.name, 16, label.toUpperCase());
    const mass = safeShortThemeText(rawCard.mass, 10, 'v4.0');
    const config = safeShortThemeText(rawCard.config, 32, 'AGENT · ' + bgEffect.toUpperCase());
    const spectrumLabel = safeShortThemeText(rawCard.spectrumLabel, 34, 'CUSTOM THEME · ' + mode.toUpperCase());
    const presetWp = preset !== 'none' && ELEMENTS_THEMES[preset] ? ELEMENTS_THEMES[preset].wallpapers : null;

    return {
      key,
      id: 'agy-custom-' + slug,
      isCustom: true,
      label,
      shortLabel: label,
      num,
      symbol: sym,
      name,
      mass,
      config,
      spectrumLabel,
      mode,
      particles,
      seeds: {
        background: bg,
        foreground: fg,
        primary,
        primaryForeground: primaryFg,
        sidebar,
        card,
        homeGlow: safeThemeColor(rawSeeds.homeGlow, themeColorToRgba(brand, 0.16)),
        border: safeThemeColor(rawSeeds.border, themeColorToRgba(fg, mode === 'light' ? 0.22 : 0.14)),
        cardBorder: safeThemeColor(rawSeeds.cardBorder, themeColorToRgba(brand, 0.26)),
        sidebarStrong: safeThemeColor(rawSeeds.sidebarStrong, sidebar),
        cardStrong: safeThemeColor(rawSeeds.cardStrong, card),
        borderStrong: safeThemeColor(rawSeeds.borderStrong, themeColorToRgba(fg, mode === 'light' ? 0.34 : 0.24)),
        cardBorderStrong: safeThemeColor(rawSeeds.cardBorderStrong, themeColorToRgba(brand, 0.44)),
      },
      palette: {
        brand,
        accent,
        spectrum: spectrumCss,
        spectrumStops: stops,
        cardGlass: themeColorToRgba(card, mode === 'light' ? 0.85 : 0.84),
        cardStrongGlass: themeColorToRgba(safeThemeColor(rawSeeds.cardStrong, card), mode === 'light' ? 0.92 : 0.90),
        sidebarGlass: themeColorToRgba(sidebar, 0.90),
        codeGlass: themeColorToRgba(bg, mode === 'light' ? 0.90 : 0.88),
        popoverBg: themeColorToRgba(sidebar, 0.95),
        sparkleColors: stops.slice(0, 4),
        bubbleBg: themeColorToRgba(card, 0.94),
        bubbleBorder: themeColorToRgba(brand, 0.56),
        bubbleInk: fg,
      },
      wallpapers: {
        preset,
        bgEffect,
        chatEffect,
        home: presetWp ? presetWp.home : '',
        chat: presetWp ? presetWp.chat : '',
        chatColumn: presetWp ? presetWp.chatColumn : '',
        homeOpacity: wpOpacity,
        chatOpacity: Math.min(0.95, wpOpacity),
        chatColumnOpacity: 0.9,
      },
      rawJson: JSON.stringify(
        {
          $agyTheme: 1,
          id: slug,
          label,
          mode,
          elementCard: { num, symbol: sym, name, mass, config, spectrumLabel },
          seeds: {
            background: bg,
            foreground: fg,
            primary,
            primaryForeground: primaryFg,
            sidebar,
            card,
            homeGlow: safeThemeColor(rawSeeds.homeGlow, themeColorToRgba(brand, 0.16)),
            border: safeThemeColor(rawSeeds.border, themeColorToRgba(fg, mode === 'light' ? 0.22 : 0.14)),
            cardBorder: safeThemeColor(rawSeeds.cardBorder, themeColorToRgba(brand, 0.26)),
            cardBorderStrong: safeThemeColor(rawSeeds.cardBorderStrong, themeColorToRgba(brand, 0.44)),
          },
          palette: { brand, accent, spectrum: stops },
          wallpaper: { preset, bgEffect, chatEffect, opacity: wpOpacity },
          particles,
        },
        null,
        2
      ),
    };
  }

  let sharedCustomThemes = {};
  function loadCustomThemesFromStorage() {
    const out = {};
    try {
      const raw = window.localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
      if (!raw) return out;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return out;
      for (let i = 0; i < arr.length; i++) {
        const t = parseAndNormalizeAgentTheme(typeof arr[i] === 'string' ? arr[i] : JSON.stringify(arr[i]));
        if (t) out[t.key] = t;
      }
    } catch (_) {}
    return out;
  }

  function saveCustomThemesToStorage(map) {
    try {
      const list = Object.keys(map)
        .slice(-16)
        .map((k) => JSON.parse(map[k].rawJson));
      window.localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function getElementThemeConfig(settings) {
    if (!settings || !settings.enabled) return null;
    const k = settings.elementTheme;
    if (!k || k === 'off') return null;
    if (ELEMENTS_THEMES[k]) return ELEMENTS_THEMES[k];
    if (sharedCustomThemes[k]) return sharedCustomThemes[k];
    return null;
  }

  function buildAgentThemePromptText(activeThemeObj, isEdit, lang) {
    const isEn = lang === 'en';
    if (isEdit && activeThemeObj) {
      const baseJson =
        activeThemeObj.rawJson ||
        JSON.stringify(
          {
            $agyTheme: 1,
            id: activeThemeObj.key + '-remix',
            label: (activeThemeObj.shortLabel || activeThemeObj.key) + ' Remix',
            mode: activeThemeObj.mode,
            elementCard: {
              num: activeThemeObj.num,
              symbol: activeThemeObj.symbol,
              name: (activeThemeObj.shortLabel || 'CUSTOM').toUpperCase(),
              mass: activeThemeObj.mass,
              config: activeThemeObj.config,
              spectrumLabel: activeThemeObj.spectrumLabel,
            },
            seeds: activeThemeObj.seeds,
            palette: {
              brand: activeThemeObj.palette.brand,
              accent: activeThemeObj.palette.accent,
              spectrum: activeThemeObj.palette.sparkleColors || [activeThemeObj.palette.accent, activeThemeObj.palette.brand],
            },
            wallpaper: {
              preset: ELEMENTS_THEMES[activeThemeObj.key] ? activeThemeObj.key : 'none',
              bgEffect: activeThemeObj.wallpapers && activeThemeObj.wallpapers.bgEffect ? activeThemeObj.wallpapers.bgEffect : 'aurora',
              chatEffect: activeThemeObj.wallpapers && activeThemeObj.wallpapers.chatEffect ? activeThemeObj.wallpapers.chatEffect : 'orbitals',
              opacity: 0.92,
            },
            particles: activeThemeObj.particles || 'auto',
          },
          null,
          2
        );
      if (isEn) {
        return (
          'Please tweak my current Antigravity theme (keep "$agyTheme": 1 inside a ```json block so my client auto-applies it).\n' +
          'Requested tweaks: [Describe your changes here, e.g. deeper midnight purple background, gold aurora, sakura petals]\n\n' +
          'Current theme JSON:\n```json\n' +
          baseJson +
          '\n```'
        );
      }
      return (
        '请帮我微调当前 Antigravity 主题（保持 JSON 代码块里 "$agyTheme": 1 格式，修改后我的客户端会自动投用）。\n' +
        '我想要调整的方向：【在这里输入你的想法，例如：背景再偏深紫一点，极光改青金色，粒子换樱花】\n\n' +
        '当前主题 JSON：\n```json\n' +
        baseJson +
        '\n```'
      );
    }
    const sampleBlock =
      '```json\n' +
      '{\n' +
      '  "$agyTheme": 1,\n' +
      '  "id": "deep-aurora",\n' +
      '  "label": "' +
      (isEn ? 'Deep Aurora' : '深海极光') +
      '",\n' +
      '  "mode": "dark",\n' +
      '  "elementCard": { "num": "79", "symbol": "Au", "name": "AURORA", "config": "POLAR · 557.7 nm", "spectrumLabel": "EMISSION · 428–630 nm" },\n' +
      '  "seeds": { "background": "#0E1525", "foreground": "#D6E2F5", "primary": "#2DD4BF", "sidebar": "#10182B", "card": "#162238", "cardBorder": "#2DD4BF33", "cardBorderStrong": "#2DD4BF55" },\n' +
      '  "palette": { "brand": "#2DD4BF", "accent": "#38BDF8", "spectrum": ["#2DD4BF", "#38BDF8", "#818CF8", "#C084FC"] },\n' +
      '  "wallpaper": { "preset": "none", "bgEffect": "aurora", "chatEffect": "orbitals", "opacity": 0.92 },\n' +
      '  "particles": "auto"\n' +
      '}\n' +
      '```\n';
    if (isEn) {
      return (
        'Design an animated Antigravity theme in this style: [Enter style, e.g. Cyberpunk Rain / Kyoto Matcha Light / Cozy Christmas Eve].\n' +
        'Reply with a ```json block containing "$agyTheme": 1 — my client will auto-apply it:\n' +
        sampleBlock +
        'Supported values: bgEffect/chatEffect = none|orbitals|aurora|starfield|rain|sakura|bubbles|christmas; preset = none|carbon|neon|helium|christmas; particles = auto|snow|carbon|neon|helium|sakura|christmas.'
      );
    }
    return (
      '请为我设计一套 Antigravity 动态主题，风格是：【在这里输入风格，例如：赛博雨夜 / 京都抹茶浅色 / 温暖圣诞夜】。\n' +
      '请直接输出一个 ```json 代码块（包含 "$agyTheme": 1），我的插件检测到后会自动渲染并投用：\n' +
      sampleBlock +
      '说明：bgEffect / chatEffect 支持 none | orbitals | aurora | starfield | rain | sakura | bubbles | christmas；preset 可选 none | carbon | neon | helium | christmas；particles 可选 auto | snow | carbon | neon | helium | sakura | christmas。'
    );
  }

  function insertThemePromptIntoComposer(text) {
    const editor =
      document.querySelector('[data-testid="agent-input-box"]') ||
      document.querySelector('[data-testid="composer-editor"] [contenteditable="true"]') ||
      document.querySelector('[contenteditable="true"][role="textbox"]') ||
      document.querySelector('textarea');
    if (editor) {
      try {
        editor.focus();
        if (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT') {
          editor.value = text;
          editor.dispatchEvent(new Event('input', { bubbles: true }));
          return 'inserted';
        }
        if (document.execCommand && document.execCommand('insertText', false, text)) {
          return 'inserted';
        }
      } catch (_) {}
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
        return 'copied';
      }
    } catch (_) {}
    return 'failed';
  }

  function createProceduralCanvasEngine(canvasEl) {
    let rafId = 0;
    let timerId = null;
    let running = false;
    let activeEffect = 'none';
    let activeTheme = null;
    let isChatScene = false;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let ctx = null;

    const seeds = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 73.13) % 100) / 100,
      y: ((i * 41.77) % 100) / 100,
      r: 1.2 + ((i * 19) % 10) * 0.35,
      sp: 0.15 + ((i * 31) % 10) * 0.045,
      ph: i * 1.13,
    }));

    function syncSize() {
      if (!canvasEl || !canvasEl.parentElement) return;
      const rect = canvasEl.parentElement.getBoundingClientRect();
      const nw = Math.max(1, Math.round(rect.width || window.innerWidth));
      const nh = Math.max(1, Math.round(rect.height || window.innerHeight));
      const ndpr = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));
      if (nw !== w || nh !== h || ndpr !== dpr || !ctx) {
        w = nw;
        h = nh;
        dpr = ndpr;
        canvasEl.width = Math.round(w * dpr);
        canvasEl.height = Math.round(h * dpr);
        ctx = canvasEl.getContext('2d');
      }
    }

    function drawFrame(ts) {
      if (!ctx || !activeTheme || activeEffect === 'none') return;
      syncSize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const t = ts / 1000;
      const stops =
        (activeTheme.palette && (activeTheme.palette.spectrumStops || activeTheme.palette.sparkleColors)) || [
          '#5A8DEE',
          '#E2B767',
        ];
      const intensity = isChatScene ? 0.36 : 0.92;
      ctx.save();
      ctx.globalAlpha = clamp01(intensity);

      if (activeEffect === 'aurora') {
        for (let band = 0; band < 3; band++) {
          const col = stops[band % stops.length];
          const baseY = h * (0.18 + band * 0.16);
          const grad = ctx.createLinearGradient(0, baseY - 120, 0, baseY + 180);
          grad.addColorStop(0, themeColorToRgba(col, 0));
          grad.addColorStop(0.45, themeColorToRgba(col, isChatScene ? 0.16 : 0.28));
          grad.addColorStop(1, themeColorToRgba(col, 0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, baseY + 180);
          for (let x = 0; x <= w; x += Math.max(24, Math.round(w / 24))) {
            const wave =
              Math.sin(x * 0.0032 + t * (0.42 + band * 0.14) + band * 1.9) * 44 +
              Math.cos(x * 0.006 - t * 0.25 + band) * 20;
            ctx.lineTo(x, baseY + wave);
          }
          ctx.lineTo(w, baseY + 180);
          ctx.closePath();
          ctx.fill();
        }
      } else if (activeEffect === 'orbitals') {
        const cx = w * 0.68;
        const cy = h * 0.38;
        const baseR = Math.min(w, h) * 0.34;
        const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, baseR * 0.9);
        rg.addColorStop(0, themeColorToRgba(stops[0], 0.24));
        rg.addColorStop(0.5, themeColorToRgba(stops[1 % stops.length], 0.08));
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, w, h);

        for (let k = 0; k < 3; k++) {
          const rx = baseR * (0.58 + k * 0.28);
          const ry = rx * (0.34 + k * 0.04);
          const rot = -0.35 + k * 0.45 + Math.sin(t * 0.18 + k) * 0.04;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot);
          ctx.strokeStyle = themeColorToRgba(stops[k % stops.length], 0.36);
          ctx.lineWidth = k === 1 ? 1.4 : 1.0;
          if (k === 1) ctx.setLineDash([6, 10]);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          const ang = t * (0.48 - k * 0.1) * (k % 2 === 0 ? 1 : -1) + k * 2.1;
          ctx.fillStyle = stops[k % stops.length];
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * rx, Math.sin(ang) * ry, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeEffect === 'starfield') {
        for (let i = 0; i < seeds.length; i++) {
          const s = seeds[i];
          const py = (((s.y - t * s.sp * 0.04) % 1) + 1) % 1 * h;
          const px = s.x * w + Math.sin(t * 0.5 + s.ph) * 10;
          const blink = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.4 + s.ph), 3);
          const sz = s.r * (1.2 + blink * 1.4);
          ctx.globalAlpha = clamp01(intensity * blink);
          ctx.fillStyle = stops[i % stops.length];
          ctx.beginPath();
          ctx.moveTo(px, py - sz);
          ctx.lineTo(px + sz * 0.28, py - sz * 0.28);
          ctx.lineTo(px + sz, py);
          ctx.lineTo(px + sz * 0.28, py + sz * 0.28);
          ctx.lineTo(px, py + sz);
          ctx.lineTo(px - sz * 0.28, py + sz * 0.28);
          ctx.lineTo(px - sz, py);
          ctx.lineTo(px - sz * 0.28, py - sz * 0.28);
          ctx.closePath();
          ctx.fill();
        }
      } else if (activeEffect === 'rain') {
        ctx.lineCap = 'round';
        for (let i = 0; i < seeds.length; i++) {
          const s = seeds[i];
          const py = ((s.y + t * s.sp * 0.55) % 1.15 - 0.1) * h;
          const px = ((s.x + t * s.sp * 0.08) % 1.1 - 0.05) * w;
          const len = 18 + s.r * 10;
          ctx.strokeStyle = themeColorToRgba(stops[i % stops.length], 0.42);
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + len * 0.16, py + len);
          ctx.stroke();
        }
      } else if (activeEffect === 'sakura') {
        for (let i = 0; i < 34; i++) {
          const s = seeds[i];
          const py = ((s.y + t * s.sp * 0.11) % 1.1 - 0.05) * h;
          const px = ((s.x + t * s.sp * 0.07) % 1.1 - 0.05) * w + Math.sin(t * 1.2 + s.ph) * 16;
          const pr = 3.2 + s.r * 1.4;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(t * 0.9 + s.ph);
          ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 1.5 + s.ph)));
          ctx.fillStyle = themeColorToRgba(stops[i % stops.length], 0.65);
          ctx.beginPath();
          ctx.moveTo(0, -pr);
          ctx.bezierCurveTo(pr, -pr * 0.5, pr * 0.85, pr * 0.75, 0, pr);
          ctx.bezierCurveTo(-pr * 0.85, pr * 0.75, -pr, -pr * 0.5, 0, -pr);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeEffect === 'bubbles') {
        for (let i = 0; i < 30; i++) {
          const s = seeds[i];
          const py = (((s.y - t * s.sp * 0.08) % 1.1) + 1.1) % 1.1 * h - 20;
          const px = s.x * w + Math.sin(t * 0.9 + s.ph) * 14;
          const br = 5 + s.r * 4.5;
          const col = stops[i % stops.length];
          ctx.fillStyle = themeColorToRgba(col, 0.14);
          ctx.strokeStyle = themeColorToRgba(col, 0.44);
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(px, py, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.beginPath();
          ctx.arc(px - br * 0.32, py - br * 0.32, Math.max(1.2, br * 0.2), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (activeEffect === 'christmas') {
        const g1 = ctx.createRadialGradient(w * 0.5, h * 0.1, 0, w * 0.5, h * 0.1, Math.max(w, h) * 0.65);
        g1.addColorStop(0, 'rgba(244, 196, 78, 0.24)');
        g1.addColorStop(0.5, 'rgba(26, 92, 68, 0.16)');
        g1.addColorStop(1, 'rgba(11, 22, 18, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, w, h);

        const lightCount = Math.max(9, Math.min(18, Math.round(w / 68)));
        const bulbColors = ['#F4C44E', '#E63946', '#34D399', '#FFE8A3'];
        ctx.save();
        ctx.strokeStyle = 'rgba(244, 196, 78, 0.26)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let b = 0; b <= lightCount; b++) {
          const u = b / lightCount;
          const lx = u * w;
          const sag = Math.sin(u * Math.PI) * (isChatScene ? 18 : 34) + Math.sin(u * Math.PI * 3) * 8;
          const ly = (isChatScene ? 56 : 74) + sag;
          if (b === 0) ctx.moveTo(lx, ly);
          else ctx.lineTo(lx, ly);
        }
        ctx.stroke();
        for (let b = 1; b < lightCount; b++) {
          const u = b / lightCount;
          const lx = u * w;
          const sag = Math.sin(u * Math.PI) * (isChatScene ? 18 : 34) + Math.sin(u * Math.PI * 3) * 8;
          const ly = (isChatScene ? 56 : 74) + sag;
          const pulse = 0.55 + 0.45 * Math.sin(t * 2.1 + b * 1.3);
          const col = bulbColors[b % bulbColors.length];
          const br = (isChatScene ? 11 : 18) * (0.85 + pulse * 0.25);
          const bg = ctx.createRadialGradient(lx, ly, 0, lx, ly, br);
          bg.addColorStop(0, themeColorToRgba(col, 0.85 * pulse));
          bg.addColorStop(0.35, themeColorToRgba(col, 0.28 * pulse));
          bg.addColorStop(1, themeColorToRgba(col, 0));
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(lx, ly, br, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        for (let i = 0; i < 46; i++) {
          const s = seeds[i];
          const px = (((s.x + Math.sin(t * 0.45 + s.ph) * 0.03) % 1) + 1) % 1 * w;
          const py = ((s.y + t * 0.035 * s.sp) % 1.08) * h - 12;
          if (i % 6 === 0) {
            const st = 3.2 + s.r * 2.1;
            const tw = 0.45 + 0.55 * Math.sin(t * 2.6 + s.ph);
            ctx.fillStyle = themeColorToRgba('#F4C44E', 0.82 * tw);
            ctx.beginPath();
            ctx.moveTo(px, py - st);
            ctx.lineTo(px + st * 0.28, py - st * 0.28);
            ctx.lineTo(px + st, py);
            ctx.lineTo(px + st * 0.28, py + st * 0.28);
            ctx.lineTo(px, py + st);
            ctx.lineTo(px - st * 0.28, py + st * 0.28);
            ctx.lineTo(px - st, py);
            ctx.lineTo(px - st * 0.28, py - st * 0.28);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillStyle = 'rgba(255, 250, 240, ' + (0.28 + 0.35 * (s.r / 3)).toFixed(2) + ')';
            ctx.beginPath();
            ctx.arc(px, py, 1.1 + s.r * 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    function schedule() {
      if (!running || document.hidden) return;
      if (timerId !== null || rafId !== 0) return;
      timerId = window.setTimeout(() => {
        timerId = null;
        if (!running || document.hidden) return;
        rafId = window.requestAnimationFrame((ts) => {
          rafId = 0;
          drawFrame(ts);
          schedule();
        });
      }, 42);
    }

    function stop() {
      running = false;
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    const onVis = () => {
      if (document.hidden) {
        if (timerId !== null) {
          window.clearTimeout(timerId);
          timerId = null;
        }
      } else if (running) {
        schedule();
      }
    };
    document.addEventListener('visibilitychange', onVis);

    return {
      configure(themeObj, effectName, chatMode, reducedMotion) {
        activeTheme = themeObj;
        activeEffect = effectName || 'none';
        isChatScene = Boolean(chatMode);
        if (!activeTheme || activeEffect === 'none') {
          stop();
          canvasEl.style.display = 'none';
          if (ctx) ctx.clearRect(0, 0, w, h);
          return;
        }
        canvasEl.style.display = 'block';
        syncSize();
        drawFrame(performance.now());
        if (reducedMotion) {
          stop();
        } else {
          running = true;
          schedule();
        }
      },
      resize() {
        syncSize();
        if (activeTheme && activeEffect !== 'none') drawFrame(performance.now());
      },
      destroy() {
        stop();
        document.removeEventListener('visibilitychange', onVis);
      },
    };
  }

  function loadElementSvgBlobUrl(filename) {
    if (!filename) return Promise.resolve('');
    if (elSvgBlobCache.has(filename)) return Promise.resolve(elSvgBlobCache.get(filename));
    if (elSvgPending.has(filename)) return elSvgPending.get(filename);

    const base =
      typeof window.__AGY_THEME_ASSET_BASE__ === 'string' && window.__AGY_THEME_ASSET_BASE__
        ? window.__AGY_THEME_ASSET_BASE__.replace(/\/+$/, '')
        : ELEMENTS_FALLBACK_BASE;
    const primaryUrl = base + '/' + filename;
    const fallbackUrl = ELEMENTS_FALLBACK_BASE + '/' + filename;

    const grab = (url) =>
      window
        .fetch(url, { mode: 'cors', credentials: 'omit' })
        .then((res) => {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then((txt) => {
          if (!txt || txt.indexOf('<svg') === -1) throw new Error('Invalid SVG');
          return URL.createObjectURL(new Blob([txt], { type: 'image/svg+xml;charset=utf-8' }));
        });

    const p = grab(primaryUrl)
      .catch(() => (primaryUrl !== fallbackUrl ? grab(fallbackUrl) : Promise.reject(new Error('No fallback'))))
      .catch(() => primaryUrl)
      .then((resolved) => {
        elSvgBlobCache.set(filename, resolved);
        elSvgPending.delete(filename);
        return resolved;
      });
    elSvgPending.set(filename, p);
    return p;
  }

  function createElementsThemeEngine(settings, onExternalThemeChange) {
    let destroyed = false;
    let loadSeq = 0;
    let currentScene = 'home';
    let transparentNodes = [];
    let toastEl = null;
    let toastTimer = null;
    const seenAutoApplySigs = new Set();
    const pendingTimers = new Map();
    let initialAgentScanDone = false;

    sharedCustomThemes = loadCustomThemesFromStorage();

    function showToast(message, undoHandler) {
      if (toastEl) {
        toastEl.remove();
        toastEl = null;
      }
      if (toastTimer) {
        window.clearTimeout(toastTimer);
        toastTimer = null;
      }
      const items = [createEl('span', { textContent: message })];
      if (typeof undoHandler === 'function') {
        items.push(
          createEl('button', {
            type: 'button',
            className: 'agy-el-abtn primary',
            textContent: tr(settings, 'undo'),
            onClick: () => {
              undoHandler();
              if (toastEl) {
                toastEl.remove();
                toastEl = null;
              }
            },
          })
        );
      }
      items.push(
        createEl('button', {
          type: 'button',
          className: 'agy-el-abtn',
          textContent: '✕',
          onClick: () => {
            if (toastEl) {
              toastEl.remove();
              toastEl = null;
            }
          },
        })
      );
      toastEl = createEl('div', { className: 'agy-el-toast' }, items);
      if (document.body) document.body.appendChild(toastEl);
      toastTimer = window.setTimeout(() => {
        if (toastEl) {
          toastEl.remove();
          toastEl = null;
        }
        toastTimer = null;
      }, 6500);
    }

    function applyCustomTheme(themeObj, isAuto) {
      if (!themeObj || !themeObj.key) return;
      const prevKey = settings.elementTheme;
      sharedCustomThemes[themeObj.key] = themeObj;
      saveCustomThemesToStorage(sharedCustomThemes);
      settings.elementTheme = themeObj.key;
      saveSettings(settings);
      apply(settings);
      if (typeof onExternalThemeChange === 'function') onExternalThemeChange();
      showToast(
        (isAuto ? tr(settings, 'autoApplied') : tr(settings, 'applied')) +
          themeObj.label +
          (resolveLang(settings) === 'en' ? '"' : '」'),
        prevKey !== themeObj.key
          ? () => {
              settings.elementTheme = prevKey;
              saveSettings(settings);
              apply(settings);
              if (typeof onExternalThemeChange === 'function') onExternalThemeChange();
            }
          : null
      );
    }

    const homeImg = createEl('img', { alt: '', decoding: 'async', 'aria-hidden': 'true' });
    const chatImg = createEl('img', { alt: '', decoding: 'async', 'aria-hidden': 'true' });
    const chatColImg = createEl('img', { alt: '', decoding: 'async', 'aria-hidden': 'true' });
    const procCanvas = createEl('canvas', { className: 'agy-el-proc-canvas', 'aria-hidden': 'true' });
    const procRenderer = createProceduralCanvasEngine(procCanvas);

    const glowEl = createEl('div', { className: 'agy-el-glow' });
    const homeLayer = createEl('div', { className: 'agy-el-layer agy-el-layer-home' }, [homeImg]);
    const chatLayer = createEl('div', { className: 'agy-el-layer agy-el-layer-chat' }, [chatImg]);
    const chatColLayer = createEl('div', { className: 'agy-el-layer-chatcol' }, [chatColImg]);
    const backdropEl = createEl('div', { id: 'agy-el-backdrop', 'aria-hidden': 'true', 'data-hidden': 'true' }, [
      glowEl,
      homeLayer,
      chatLayer,
      procCanvas,
      chatColLayer,
    ]);

    const hudNum = createEl('span', { className: 'agy-el-hud-num' });
    const hudSym = createEl('span', { className: 'agy-el-hud-sym' });
    const hudMass = createEl('span', { className: 'agy-el-hud-mass' });
    const hudCfg = createEl('div', { className: 'agy-el-hud-cfg' });
    const hudSpec = createEl('div', { className: 'agy-el-hud-spec' });
    const hudSub = createEl('div', { className: 'agy-el-hud-sub' });
    const mobileHudEl = createEl('div', { id: 'agy-el-mobile-hud', 'aria-hidden': 'true' }, [
      createEl('div', { className: 'agy-el-hud-tile' }, [hudNum, hudSym, hudMass]),
      createEl('div', { className: 'agy-el-hud-meta' }, [hudCfg, hudSpec, hudSub]),
    ]);

    const CHAT_SEL =
      '[data-testid="user-message"], [data-testid="user-message-bubble"], [data-testid="user-message-content"], [data-testid="agent-response"], [data-testid="planner-response-text"], [data-testid="live-user-turn"], [data-testid="live-agent-turn"], [data-testid="tool-group-collapsible"], [data-testid="thinking-collapsible-trigger"]';

    function isNonHomeSubpage() {
      const p = ((window.location && window.location.pathname) || '').toLowerCase();
      if (/\/(automation|plugin|remote|setting|project|schedule|trigger|mcp)/.test(p)) return true;
      return false;
    }

    function isNavListOccupyingViewport() {
      if (isNonHomeSubpage()) return true;
      const vpW = (window.visualViewport && window.visualViewport.width) || window.innerWidth || 1280;
      const vpH = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 800;
      if (vpW > 768) return false;
      const navs = document.querySelectorAll('aside, nav, [data-testid*="sidebar"], [data-testid*="project"]');
      for (let i = 0; i < navs.length; i++) {
        const r = navs[i].getBoundingClientRect();
        if (r.width >= vpW * 0.55 && r.height >= vpH * 0.35 && r.left < vpW * 0.45 && r.right > vpW * 0.45) {
          return true;
        }
      }
      const links = document.querySelectorAll('a[href*="/c/"], a[href*="/r/"], a[href*="/p/"]');
      let visibleCount = 0;
      for (let i = 0; i < links.length; i++) {
        const r = links[i].getBoundingClientRect();
        if (r.width > 80 && r.height > 18 && r.top >= 0 && r.top < vpH) {
          visibleCount++;
          if (visibleCount >= 3) return true;
        }
      }
      return false;
    }

    function detectSceneNow() {
      if (isNonHomeSubpage()) return 'chat';
      const msgs = document.querySelectorAll(CHAT_SEL);
      for (let i = 0; i < msgs.length; i++) {
        const r = msgs[i].getBoundingClientRect();
        if (r.width > 4 && r.height > 4) return 'chat';
      }
      if (isNavListOccupyingViewport()) return 'chat';
      return 'home';
    }

    function detectBusyNow() {
      return Boolean(
        document.querySelector(
          '[data-testid="input-cancel-button"], [data-testid="stop-button"], [data-testid="status-loading-spinner"], [data-testid="status-task-running"]'
        )
      );
    }

    function getEffectiveScene() {
      const mode = settings.elementWallpaperMode || 'auto';
      if (mode === 'off') return 'off';
      if (mode === 'home') return 'home';
      if (mode === 'chat') return 'chat';
      return currentScene;
    }

    let harmonizedNodes = [];
    let origThemeColorMeta = null;
    let lastHarmonizeAt = 0;

    function parseCssColorInfo(str) {
      if (!str || typeof str !== 'string') return null;
      const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
      if (m) {
        const r = Number(m[1]);
        const g = Number(m[2]);
        const b = Number(m[3]);
        const a = m[4] === undefined ? 1 : Number(m[4]);
        const maxC = Math.max(r, g, b) / 255;
        const minC = Math.min(r, g, b) / 255;
        const sat = maxC - minC; // perceptual chroma in [0, 1] so dark slate/zinc (#0f172a) stays neutral
        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        return { r, g, b, a, lum, sat };
      }
      return null;
    }

    function syncThemeColorMeta(colorStr) {
      try {
        const metas = document.querySelectorAll('meta[name="theme-color"]');
        if (!colorStr) {
          for (let i = 0; i < metas.length; i++) {
            const m = metas[i];
            if (m.hasAttribute('data-agy-created-tc')) {
              m.remove();
            } else if (m.hasAttribute('data-agy-orig-tc')) {
              m.setAttribute('content', m.getAttribute('data-agy-orig-tc') || '');
              m.removeAttribute('data-agy-orig-tc');
            }
          }
          return;
        }
        if (!metas.length) {
          const meta = createEl('meta', { name: 'theme-color', content: colorStr, 'data-agy-created-tc': '1' });
          if (document.head) document.head.appendChild(meta);
        } else {
          for (let i = 0; i < metas.length; i++) {
            const m = metas[i];
            if (!m.hasAttribute('data-agy-orig-tc')) {
              m.setAttribute('data-agy-orig-tc', m.getAttribute('content') || '');
            }
            m.setAttribute('content', colorStr);
          }
        }
      } catch (_) {}
    }

    function clearTransparent() {
      for (let i = 0; i < transparentNodes.length; i++) {
        try {
          transparentNodes[i].removeAttribute('data-agy-el-transparent');
        } catch (_) {}
      }
      transparentNodes = [];
      for (let i = 0; i < harmonizedNodes.length; i++) {
        try {
          harmonizedNodes[i].removeAttribute('data-agy-el-surface');
          harmonizedNodes[i].removeAttribute('data-agy-el-ink');
          harmonizedNodes[i].removeAttribute('data-agy-el-border');
        } catch (_) {}
      }
      harmonizedNodes = [];
    }

    function isOwnExtensionNode(el) {
      if (!el || el.nodeType !== 1) return true;
      const id = el.id || '';
      if (id.startsWith('agy-')) return true;
      const cls = typeof el.className === 'string' ? el.className : '';
      if (cls.indexOf('agy-us-') !== -1 || cls.indexOf('agy-el-') !== -1) return true;
      if (el.closest && el.closest('#agy-el-backdrop, #agy-el-mobile-hud, .agy-us-popover, .agy-us-snow-host, .agy-us-frost-host, .agy-el-agent-bar, .agy-el-toast')) {
        return true;
      }
      return false;
    }

    function tagStageTransparent(activeEl, forceHarmonize) {
      if (!activeEl || !settings.elementSyncUi) {
        clearTransparent();
        return;
      }
      const now = performance.now ? performance.now() : Date.now();
      if (!forceHarmonize && now - lastHarmonizeAt < 320) return;
      lastHarmonizeAt = now;

      clearTransparent();

      const anchor =
        document.querySelector('[data-testid="autoscroll-viewport"]') ||
        document.querySelector('[data-testid="turn-cards-container"]') ||
        document.querySelector('[data-testid="conversation-view"]') ||
        document.querySelector('[data-testid="session-chat-view"]') ||
        document.querySelector('main');
      if (anchor) {
        let cur = anchor;
        let steps = 0;
        while (cur && cur !== document.body && cur !== document.documentElement && steps < 10) {
          steps++;
          const tag = (cur.tagName || '').toLowerCase();
          const role = (cur.getAttribute && cur.getAttribute('role')) || '';
          const cls = typeof cur.className === 'string' ? cur.className : '';
          if (
            tag !== 'aside' &&
            tag !== 'nav' &&
            tag !== 'header' &&
            role !== 'dialog' &&
            role !== 'menu' &&
            role !== 'navigation' &&
            cls.indexOf('surface-composer') === -1
          ) {
            const r = cur.getBoundingClientRect();
            if (r.width >= window.innerWidth * 0.45 && r.height >= window.innerHeight * 0.45) {
              cur.setAttribute('data-agy-el-transparent', '1');
              transparentNodes.push(cur);
            }
          }
          cur = cur.parentElement;
        }
      }

      // Full-App Surface & Cross-Mode Contrast Harmonizer:
      // Adapts background, left sidebar, right file/artifact panel, top toolbar,
      // sticky list/project bars, Automations / Plugins / Remote Control / Projects pages & cross-mode text contrast!
      if (!document.body || typeof document.body.querySelectorAll !== 'function') return;
      const vpW = (window.visualViewport && window.visualViewport.width) || window.innerWidth || 1280;
      const vpH = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 800;
      const wantDark = activeEl.mode !== 'light';

      const nodes = document.body.querySelectorAll(
        'header, nav, aside, main, section, article, footer, form, input, textarea, select, [role="banner"], [role="navigation"], [role="complementary"], [role="main"], [role="dialog"], [role="menu"], [role="listbox"], [role="tabpanel"], [role="toolbar"], [data-testid], div, a, button, p, span, h1, h2, h3, h4, li, label'
      );
      const limit = Math.min(nodes.length, 900);
      for (let i = 0; i < limit; i++) {
        const el = nodes[i];
        if (!el || isOwnExtensionNode(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width <= 2 || r.height <= 2 || r.bottom < -40 || r.top > vpH + 120) continue;

        const tag = (el.tagName || '').toLowerCase();
        const role = (el.getAttribute && el.getAttribute('role')) || '';
        const testId = (el.getAttribute && el.getAttribute('data-testid')) || '';
        const cls = typeof el.className === 'string' ? el.className : '';
        if (testId === 'user-message' || testId === 'user-message-bubble') continue;
        if (el.closest && el.closest('[data-testid="user-message"]')) continue;
        if (cls.indexOf('surface-composer') !== -1) continue;

        const cs = window.getComputedStyle(el);
        let touched = false;

        // 0. Clear opaque white/dark scroll-edge gradient fade masks (e.g. top/bottom of chat scroll viewport)
        const bgImg = cs.backgroundImage || '';
        if (bgImg.indexOf('gradient(') !== -1 && tag !== 'button' && tag !== 'a' && tag !== 'img') {
          const isFadeOverlay =
            cs.pointerEvents === 'none' ||
            (r.width >= vpW * 0.32 && r.height <= 140 && (r.top <= 110 || r.bottom >= vpH - 220));
          if (isFadeOverlay) {
            el.setAttribute('data-agy-el-surface', 'fade');
            harmonizedNodes.push(el);
            continue;
          }
        }

        // 1. Background surface harmonization (skip vibrant accent buttons/badges where chroma > 0.22)
        const bgInfo = parseCssColorInfo(cs.backgroundColor);
        if (bgInfo && bgInfo.a >= 0.08 && bgInfo.sat <= 0.22) {
          const isModal =
            role === 'dialog' ||
            role === 'menu' ||
            role === 'listbox' ||
            /dialog|modal|popover|dropdown|menu|cdk-overlay-pane/i.test(cls + ' ' + testId);
          const isToolbar =
            tag === 'header' ||
            role === 'banner' ||
            role === 'toolbar' ||
            (r.top <= 24 && r.height >= 34 && r.height <= 88 && r.width >= vpW * 0.55);
          const isInsideTopBar =
            !isModal &&
            !isToolbar &&
            r.top <= 56 &&
            r.height <= 56 &&
            r.width < vpW * 0.55 &&
            Boolean(el.closest && el.closest('header, [role="banner"], [role="toolbar"], [data-agy-el-surface="toolbar"]'));
          const isSidePanel =
            tag === 'aside' ||
            tag === 'nav' ||
            role === 'navigation' ||
            role === 'complementary' ||
            /sidebar|drawer|panel|artifact|file|explorer|inspector|right-pane|outline/i.test(testId + ' ' + cls) ||
            (r.height >= vpH * 0.5 && r.width >= 150 && r.width <= vpW * 0.48 && (r.left <= 24 || r.right >= vpW - 24));
          const isFullCanvas =
            !isModal &&
            !isToolbar &&
            !isSidePanel &&
            r.width >= vpW * 0.52 &&
            r.height >= vpH * 0.46;
          const isOpposingBg = wantDark ? bgInfo.lum > 0.46 : bgInfo.lum < 0.52 || bgInfo.lum > 0.94;
          const isInChatStream = Boolean(
            el.closest && el.closest('[data-testid="turn-cards-container"], [data-testid="agent-response"]')
          );
          const isStickyOrListBar =
            !isModal &&
            !isToolbar &&
            !isInsideTopBar &&
            !isSidePanel &&
            !isFullCanvas &&
            !isInChatStream &&
            tag !== 'input' &&
            tag !== 'textarea' &&
            tag !== 'select' &&
            r.width >= vpW * 0.5 &&
            r.height >= 24 &&
            r.height <= 68 &&
            (cs.position === 'sticky' ||
              bgInfo.a >= 0.72 ||
              role === 'listitem' ||
              /project|section-header|group-header|sticky/i.test(testId + ' ' + cls));
          const isInteractiveControl =
            tag === 'input' ||
            tag === 'textarea' ||
            tag === 'select' ||
            role === 'listitem' ||
            role === 'tabpanel' ||
            (!isInChatStream &&
              (tag === 'article' ||
                tag === 'section' ||
                /card|tile|plugin|automation|remote|project|search/i.test(testId + ' ' + cls)));

          if (isModal) {
            el.setAttribute('data-agy-el-surface', 'popover');
            touched = true;
          } else if (isToolbar) {
            el.setAttribute('data-agy-el-surface', 'toolbar');
            touched = true;
          } else if (isInsideTopBar) {
            el.setAttribute('data-agy-el-surface', 'toolbar-item');
            touched = true;
          } else if (isSidePanel) {
            el.setAttribute('data-agy-el-surface', 'sidebar');
            touched = true;
          } else if (isFullCanvas) {
            el.setAttribute('data-agy-el-surface', 'canvas');
            touched = true;
          } else if (isStickyOrListBar) {
            el.setAttribute('data-agy-el-surface', 'row-glass');
            touched = true;
          } else if (isOpposingBg || isInteractiveControl) {
            el.setAttribute('data-agy-el-surface', 'card');
            touched = true;
          }
        }

        // 2. Cross-mode ink contrast rescue (e.g. black text on Carbon/Neon/Xmas OR white text on Helium)
        const inkInfo = parseCssColorInfo(cs.color);
        if (inkInfo && inkInfo.a >= 0.15 && inkInfo.sat <= 0.22) {
          let insideVibrantBtn = false;
          if (!bgInfo || bgInfo.a < 0.2) {
            const btnAnc = el.closest && el.closest('button, [role="button"], a');
            if (btnAnc && btnAnc !== el) {
              const btnBg = parseCssColorInfo(window.getComputedStyle(btnAnc).backgroundColor);
              if (btnBg && btnBg.a >= 0.2 && btnBg.sat > 0.22) insideVibrantBtn = true;
            }
          } else if (bgInfo.sat > 0.22) {
            insideVibrantBtn = true;
          }
          if (!insideVibrantBtn) {
            if (wantDark && inkInfo.lum < 0.52) {
              el.setAttribute('data-agy-el-ink', inkInfo.lum < 0.28 ? 'primary' : 'muted');
              touched = true;
            } else if (!wantDark && inkInfo.lum > 0.56) {
              el.setAttribute('data-agy-el-ink', inkInfo.lum > 0.78 ? 'primary' : 'muted');
              touched = true;
            }
          }
        }

        // 3. Harmonize harsh neutral borders
        const bw = Number.parseFloat(cs.borderTopWidth || '0') || Number.parseFloat(cs.borderBottomWidth || '0');
        if (bw > 0) {
          const bInfo = parseCssColorInfo(cs.borderTopColor || cs.borderBottomColor);
          if (bInfo && bInfo.a >= 0.12 && bInfo.sat <= 0.22) {
            if ((wantDark && bInfo.lum > 0.55) || (!wantDark && (bInfo.lum < 0.45 || bInfo.lum > 0.92))) {
              el.setAttribute('data-agy-el-border', '1');
              touched = true;
            }
          }
        }

        if (touched) harmonizedNodes.push(el);
      }
    }

    function syncStageGeometry(activeEl) {
      const vpW = (window.visualViewport && window.visualViewport.width) || window.innerWidth || 1280;
      const vpH = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 800;
      const isPortrait = vpW / Math.max(1, vpH) < 0.85;
      backdropEl.setAttribute('data-portrait', isPortrait ? 'true' : 'false');

      let hudLeft = 14;
      if (vpW >= 820) {
        const mainEl =
          document.querySelector('[data-testid="conversation-view"]') || document.querySelector('main');
        if (mainEl) {
          const r = mainEl.getBoundingClientRect();
          if (r.left >= 140 && r.left <= vpW * 0.45 && r.width >= vpW * 0.45) {
            hudLeft = Math.round(r.left) + 14;
          }
        }
      }
      // Always keep backdrop edge-to-edge full-viewport (zero vertical cutoff seams on mobile or desktop!)
      backdropEl.style.left = '0px';
      mobileHudEl.style.left = hudLeft + 'px';

      const stageRect = backdropEl.getBoundingClientRect ? backdropEl.getBoundingClientRect() : null;
      const stageW = Math.max(1, Math.round((stageRect && stageRect.width) || vpW));
      const stageH = Math.max(1, Math.round((stageRect && stageRect.height) || vpH));
      if (isPortrait) {
        const imgW = Math.max(stageW, Math.ceil(stageH * 1.3334));
        const focusX = 0.65;
        const clampedLeft = Math.min(0, Math.max(stageW - imgW, Math.round(stageW * 0.5 - imgW * focusX)));
        homeImg.style.width = imgW + 'px';
        homeImg.style.height = stageH + 'px';
        homeImg.style.left = clampedLeft + 'px';
        homeImg.style.top = '0px';
        homeImg.style.transform = 'none';
      } else {
        homeImg.style.width = '';
        homeImg.style.height = '';
        homeImg.style.left = '';
        homeImg.style.top = '';
        homeImg.style.transform = '';
      }

      const eff = getEffectiveScene();
      const hasHomeArt = Boolean(activeEl && activeEl.wallpapers && activeEl.wallpapers.home);
      const navListOpen = isNavListOccupyingViewport();
      mobileHudEl.setAttribute(
        'data-show',
        activeEl && eff === 'home' && !navListOpen && (isPortrait || !hasHomeArt) ? 'true' : 'false'
      );
      procRenderer.resize();
    }

    function mountThemeBar(preEl, themeObj, sig) {
      if (!preEl || !preEl.parentElement) return;
      const prev = preEl.previousElementSibling;
      if (prev && prev.getAttribute('data-agy-theme-bar') === sig) return;
      if (prev && prev.hasAttribute('data-agy-theme-bar')) prev.remove();

      const swatches = [
        themeObj.seeds.background,
        themeObj.seeds.card,
        themeObj.seeds.primary,
        themeObj.palette.brand,
      ].map((c) => createEl('span', { className: 'agy-el-swatch', style: { background: c } }));

      const isSaved = Boolean(sharedCustomThemes[themeObj.key]);
      const saveBtn = createEl('button', {
        type: 'button',
        className: 'agy-el-abtn',
        textContent: isSaved ? tr(settings, 'savedBtn') : tr(settings, 'saveBtn'),
        onClick: () => {
          sharedCustomThemes[themeObj.key] = themeObj;
          saveCustomThemesToStorage(sharedCustomThemes);
          saveBtn.textContent = tr(settings, 'savedBtn');
          showToast(tr(settings, 'savedToast') + themeObj.label);
        },
      });

      const bar = createEl('div', { className: 'agy-el-agent-bar', 'data-agy-theme-bar': sig }, [
        createEl('div', { className: 'agy-el-agent-meta' }, [
          createEl('span', { className: 'agy-el-swatches' }, swatches),
          createEl('span', {
            textContent:
              '✦ ' +
              themeObj.label +
              ' · ' +
              (themeObj.mode === 'light' ? tr(settings, 'modeLight') : tr(settings, 'modeDark')) +
              (themeObj.wallpapers.bgEffect !== 'none' ? ' · ' + themeObj.wallpapers.bgEffect : ''),
          }),
        ]),
        createEl('div', { className: 'agy-el-agent-btns' }, [
          createEl('button', {
            type: 'button',
            className: 'agy-el-abtn primary',
            textContent: tr(settings, 'applyBtn'),
            onClick: () => applyCustomTheme(themeObj, false),
          }),
          saveBtn,
          createEl('button', {
            type: 'button',
            className: 'agy-el-abtn',
            textContent: tr(settings, 'copyBtn'),
            onClick: () => {
              try {
                navigator.clipboard && navigator.clipboard.writeText(themeObj.rawJson);
                showToast(tr(settings, 'copiedToast'));
              } catch (_) {}
            },
          }),
        ]),
      ]);
      preEl.parentElement.insertBefore(bar, preEl);
    }

    function scanAgentThemeBlocks(isInitial) {
      if (destroyed) return;
      const codeNodes = document.querySelectorAll(
        '[data-testid="agent-response"] pre code, [data-testid="planner-response-text"] pre code, main pre code'
      );
      const busy = detectBusyNow();
      for (let i = 0; i < codeNodes.length; i++) {
        const codeEl = codeNodes[i];
        const raw = codeEl.textContent || '';
        if (raw.indexOf('$agyTheme') === -1 && raw.indexOf('"seeds"') === -1) continue;
        const parsed = parseAndNormalizeAgentTheme(raw);
        if (!parsed) continue;

        const sig = parsed.key + ':' + parsed.rawJson.length + ':' + parsed.palette.brand;
        const preEl = codeEl.closest('pre');
        if (preEl) mountThemeBar(preEl, parsed, sig);

        if (isInitial) {
          seenAutoApplySigs.add(sig);
          continue;
        }
        if (settings.enabled && settings.agentAutoApply && !seenAutoApplySigs.has(sig) && !busy) {
          if (!pendingTimers.has(sig)) {
            const tid = window.setTimeout(() => {
              pendingTimers.delete(sig);
              if (destroyed || seenAutoApplySigs.has(sig)) return;
              const latest = parseAndNormalizeAgentTheme(codeEl.textContent || '');
              if (!latest) return;
              seenAutoApplySigs.add(sig);
              applyCustomTheme(latest, true);
            }, 380);
            pendingTimers.set(sig, tid);
          }
        }
      }
      if (isInitial) initialAgentScanDone = true;
    }

    function apply(nextSettings) {
      if (nextSettings) settings = nextSettings;
      const activeEl = getElementThemeConfig(settings);
      const root = document.documentElement;
      const body = document.body;

      if (!activeEl) {
        root.removeAttribute('data-agy-element');
        root.removeAttribute('data-agy-element-mode');
        root.removeAttribute('data-agy-element-ui');
        root.removeAttribute('data-agy-element-ctx');
        if (body && body.hasAttribute('data-agy-theme-owner')) {
          body.removeAttribute('data-agy-theme');
          body.removeAttribute('data-agy-theme-owner');
        }
        syncThemeColorMeta(null);
        clearTransparent();
        backdropEl.setAttribute('data-hidden', 'true');
        mobileHudEl.setAttribute('data-show', 'false');
        procRenderer.configure(null, 'none', false, true);
        return;
      }

      if (body && !backdropEl.isConnected) body.prepend(backdropEl);
      if (body && !mobileHudEl.isConnected) body.appendChild(mobileHudEl);

      const s = activeEl.seeds;
      const p = activeEl.palette;
      const mutedInk = p.mutedInk || themeColorToRgba(s.foreground, 0.72);
      const vars = {
        '--agy-el-bg': s.background,
        '--agy-el-fg': s.foreground,
        '--agy-el-muted': mutedInk,
        '--agy-el-primary': s.primary,
        '--agy-el-primary-fg': s.primaryForeground,
        '--agy-el-sidebar': s.sidebar,
        '--agy-el-card': s.card,
        '--agy-el-card-strong': s.cardStrong,
        '--agy-el-home-glow': s.homeGlow,
        '--agy-el-border': s.border,
        '--agy-el-border-strong': s.borderStrong,
        '--agy-el-card-border': s.cardBorder,
        '--agy-el-card-border-strong': s.cardBorderStrong,
        '--agy-el-brand': p.brand,
        '--agy-el-accent': p.accent,
        '--agy-el-spectrum': p.spectrum,
        '--agy-el-card-glass': p.cardGlass,
        '--agy-el-card-strong-glass': p.cardStrongGlass,
        '--agy-el-sidebar-glass': themeColorToRgba(s.sidebar, activeEl.mode === 'light' ? 0.68 : 0.62),
        '--agy-el-row-glass': themeColorToRgba(s.card, activeEl.mode === 'light' ? 0.44 : 0.36),
        '--agy-el-code-glass': p.codeGlass,
        '--agy-el-popover-bg': p.popoverBg,
      };
      for (const k of Object.keys(vars)) root.style.setProperty(k, vars[k]);

      root.setAttribute('data-agy-element', activeEl.key);
      root.setAttribute('data-agy-element-mode', activeEl.mode);
      root.setAttribute('data-agy-element-ui', settings.elementSyncUi ? '1' : '0');
      root.setAttribute('data-agy-element-ctx', '1');
      if (body && body.hasAttribute('data-agy-theme-owner')) {
        body.removeAttribute('data-agy-theme');
        body.removeAttribute('data-agy-theme-owner');
      }
      if (settings.elementSyncUi) syncThemeColorMeta(s.background);
      else syncThemeColorMeta(null);

      hudNum.textContent = activeEl.num;
      hudSym.textContent = activeEl.symbol;
      hudMass.textContent = activeEl.mass;
      hudCfg.textContent = activeEl.config;
      hudSub.textContent = activeEl.spectrumLabel;

      tagStageTransparent(activeEl, true);
      currentScene = detectSceneNow();
      const eff = getEffectiveScene();

      if (eff === 'off') {
        backdropEl.setAttribute('data-hidden', 'true');
        homeLayer.style.opacity = '0';
        chatLayer.style.opacity = '0';
        chatColLayer.style.opacity = '0';
        mobileHudEl.setAttribute('data-show', 'false');
        procRenderer.configure(null, 'none', false, true);
        return;
      }

      backdropEl.setAttribute('data-hidden', 'false');
      const seq = ++loadSeq;
      const wp = activeEl.wallpapers || {};
      const wantHome = eff === 'home';
      const procEffect = wantHome ? wp.bgEffect || 'none' : wp.chatEffect || 'none';
      procRenderer.configure(activeEl, procEffect, !wantHome, isReducedMotionPreferred(settings));

      if (wantHome) {
        if (wp.home) {
          loadElementSvgBlobUrl(wp.home).then((url) => {
            if (destroyed || seq !== loadSeq) return;
            if (homeImg.src !== url) homeImg.src = url;
            homeLayer.style.opacity = String(wp.homeOpacity || 0.92);
          });
        } else {
          homeLayer.style.opacity = '0';
        }
        chatLayer.style.opacity = '0';
        chatColLayer.style.opacity = '0';
        if (wp.chat) loadElementSvgBlobUrl(wp.chat);
        if (settings.elementChatColumnEmblem && wp.chatColumn) loadElementSvgBlobUrl(wp.chatColumn);
      } else {
        homeLayer.style.opacity = '0';
        if (wp.chat) {
          loadElementSvgBlobUrl(wp.chat).then((url) => {
            if (destroyed || seq !== loadSeq) return;
            if (chatImg.src !== url) chatImg.src = url;
            chatLayer.style.opacity = String(wp.chatOpacity || 0.95);
          });
        } else {
          chatLayer.style.opacity = '0';
        }
        if (settings.elementChatColumnEmblem && wp.chatColumn) {
          loadElementSvgBlobUrl(wp.chatColumn).then((url) => {
            if (destroyed || seq !== loadSeq) return;
            if (chatColImg.src !== url) chatColImg.src = url;
            chatColLayer.style.opacity = String(wp.chatColumnOpacity || 0.92);
          });
        } else {
          chatColLayer.style.opacity = '0';
        }
        if (wp.home) loadElementSvgBlobUrl(wp.home);
      }

      syncStageGeometry(activeEl);
    }

    function refreshScene() {
      if (destroyed) return;
      scanAgentThemeBlocks(!initialAgentScanDone);
      const activeEl = getElementThemeConfig(settings);
      if (!activeEl) return;
      const next = detectSceneNow();
      if (next !== currentScene) {
        currentScene = next;
        apply(settings);
      } else {
        tagStageTransparent(activeEl);
        syncStageGeometry(activeEl);
      }
    }

    const onResize = () => {
      if (!destroyed) syncStageGeometry(getElementThemeConfig(settings));
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onResize, { passive: true });

    return {
      apply,
      refreshScene,
      getEffectiveScene,
      showToast,
      applyCustomTheme,
      deleteCustomTheme: (key) => {
        delete sharedCustomThemes[key];
        saveCustomThemesToStorage(sharedCustomThemes);
      },
      destroy: () => {
        if (destroyed) return;
        destroyed = true;
        if (toastEl) toastEl.remove();
        if (toastTimer) window.clearTimeout(toastTimer);
        pendingTimers.forEach((tid) => window.clearTimeout(tid));
        pendingTimers.clear();
        procRenderer.destroy();
        window.removeEventListener('resize', onResize);
        window.removeEventListener('orientationchange', onResize);
        if (window.visualViewport) window.visualViewport.removeEventListener('resize', onResize);
        apply({ enabled: false, elementTheme: 'off' });
        backdropEl.remove();
        mobileHudEl.remove();
      },
    };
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
      '.agy-us-cat-hit {',
      '  position: absolute;',
      '  width: 44px;',
      '  height: 44px;',
      '  pointer-events: auto;',
      '  cursor: grab;',
      '  touch-action: none;',
      '  -webkit-tap-highlight-color: transparent;',
      '  z-index: 4;',
      '}',
      '.agy-us-cat-hit:active {',
      '  cursor: grabbing;',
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
      '  width: 280px;',
      '  max-width: calc(100vw - 24px);',
      '  max-height: 78vh;',
      '  overflow-y: auto;',
      '  -webkit-overflow-scrolling: touch;',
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
      '  max-height: 72vh;',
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
      '  opacity: 0.88;',
      '  background: rgba(148, 163, 184, 0.12);',
      '  border-radius: 8px;',
      '  padding: 7px 9px;',
      '  margin-bottom: 10px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 4px;',
      '}',
      '.agy-us-pop-bar {',
      '  height: 4px;',
      '  border-radius: 999px;',
      '  background: rgba(148, 163, 184, 0.24);',
      '  overflow: hidden;',
      '  margin: 1px 0 2px;',
      '}',
      '.agy-us-pop-bar-fill {',
      '  height: 100%;',
      '  border-radius: 999px;',
      '  background: linear-gradient(90deg, #93c5fd, #e0f2fe);',
      '  transition: width 220ms ease;',
      '}',
      '.agy-us-popover[data-light="true"] .agy-us-pop-bar-fill {',
      '  background: linear-gradient(90deg, #60a5fa, #38bdf8);',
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
      '/* === Gemini-chan Elements Backdrop, Mobile HUD & Synced Accents === */',
      '#agy-el-backdrop {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: -1;',
      '  pointer-events: none;',
      '  overflow: hidden;',
      '  background-color: var(--agy-el-bg, #1B1C20);',
      '  transition: background-color 320ms ease;',
      '}',
      '#agy-el-backdrop[data-hidden="true"] { display: none !important; }',
      '.agy-el-glow {',
      '  position: absolute;',
      '  inset: 0;',
      '  pointer-events: none;',
      '  background: radial-gradient(ellipse 72% 52% at 62% 18%, var(--agy-el-home-glow, transparent), transparent 74%);',
      '}',
      '.agy-el-layer {',
      '  position: absolute;',
      '  inset: 0;',
      '  pointer-events: none;',
      '  opacity: 0;',
      '  transition: opacity 460ms cubic-bezier(0.22, 1, 0.36, 1);',
      '  will-change: opacity;',
      '}',
      '.agy-el-layer img {',
      '  position: absolute;',
      '  top: 0;',
      '  left: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '  max-width: none !important;',
      '  max-height: none !important;',
      '  object-fit: cover;',
      '  object-position: center top;',
      '  display: block;',
      '}',
      '#agy-el-backdrop[data-portrait="true"] .agy-el-layer-home img {',
      '  width: max(100%, calc(100dvh * 1.3334));',
      '  min-width: 100%;',
      '  max-width: none !important;',
      '  max-height: none !important;',
      '  height: 100%;',
      '  left: 50%;',
      '  transform: translateX(-65%);',
      '}',
      '.agy-el-layer-chatcol {',
      '  position: absolute;',
      '  top: 0;',
      '  bottom: 0;',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  width: min(920px, 100%);',
      '  pointer-events: none;',
      '  opacity: 0;',
      '  transition: opacity 460ms cubic-bezier(0.22, 1, 0.36, 1);',
      '}',
      '.agy-el-layer-chatcol img {',
      '  width: 100%;',
      '  height: 100%;',
      '  max-width: none !important;',
      '  max-height: none !important;',
      '  object-fit: cover;',
      '  object-position: center top;',
      '  display: block;',
      '}',
      '#agy-el-mobile-hud {',
      '  position: fixed;',
      '  top: calc(64px + env(safe-area-inset-top, 0px));',
      '  left: 14px;',
      '  z-index: 2;',
      '  pointer-events: none;',
      '  display: none;',
      '  align-items: center;',
      '  gap: 10px;',
      '  padding: 6px 9px;',
      '  border-radius: 10px;',
      '  background: var(--agy-el-card-glass);',
      '  border: 1px solid var(--agy-el-card-border-strong);',
      '  backdrop-filter: blur(12px);',
      '  -webkit-backdrop-filter: blur(12px);',
      '  color: var(--agy-el-fg);',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;',
      '}',
      '#agy-el-mobile-hud[data-show="true"] { display: flex; }',
      '.agy-el-hud-tile {',
      '  width: 38px;',
      '  height: 42px;',
      '  border-radius: 6px;',
      '  border: 1px solid var(--agy-el-card-border-strong);',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  line-height: 1.05;',
      '  position: relative;',
      '  background: rgba(0, 0, 0, 0.14);',
      '}',
      ':root[data-agy-element-mode="light"] .agy-el-hud-tile { background: rgba(255, 255, 255, 0.36); }',
      '.agy-el-hud-num { position: absolute; top: 2px; left: 4px; font-size: 8px; opacity: 0.72; }',
      '.agy-el-hud-sym { font-size: 16px; font-weight: 700; margin-top: 4px; }',
      '.agy-el-hud-mass { font-size: 7.5px; opacity: 0.65; }',
      '.agy-el-hud-meta { display: flex; flex-direction: column; gap: 3px; min-width: 112px; }',
      '.agy-el-hud-cfg { font-size: 9px; letter-spacing: 0.4px; opacity: 0.85; }',
      '.agy-el-hud-spec { height: 4px; border-radius: 999px; background: var(--agy-el-spectrum); }',
      '.agy-el-hud-sub { font-size: 7.5px; letter-spacing: 0.6px; opacity: 0.62; }',
      ':root[data-agy-element-ui="1"] {',
      '  background-color: var(--agy-el-bg) !important;',
      '}',
      ':root[data-agy-element-ui="1"] body {',
      '  background-color: transparent !important;',
      '  isolation: isolate;',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-transparent="1"],',
      ':root[data-agy-element-ui="1"] [data-agy-el-surface="canvas"],',
      ':root[data-agy-element-ui="1"] main,',
      ':root[data-agy-element-ui="1"] [data-testid="conversation-view"],',
      ':root[data-agy-element-ui="1"] [data-testid="session-chat-view"],',
      ':root[data-agy-element-ui="1"] [data-testid="turn-cards-container"],',
      ':root[data-agy-element-ui="1"] [data-testid="autoscroll-viewport"],',
      ':root[data-agy-element-ui="1"] [data-ag-autoscroll="true"] {',
      '  background-color: transparent !important;',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-surface="fade"] {',
      '  background-image: none !important;',
      '  background-color: transparent !important;',
      '  box-shadow: none !important;',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-surface="toolbar"] {',
      '  background-color: var(--agy-el-sidebar-glass) !important;',
      '  border-color: var(--agy-el-border) !important;',
      '  backdrop-filter: blur(14px);',
      '  -webkit-backdrop-filter: blur(14px);',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-surface="toolbar-item"] {',
      '  background-color: transparent !important;',
      '  border-color: transparent !important;',
      '  box-shadow: none !important;',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-surface="sidebar"] {',
      '  background-color: var(--agy-el-sidebar-glass) !important;',
      '  border-color: var(--agy-el-border) !important;',
      '  backdrop-filter: blur(14px);',
      '  -webkit-backdrop-filter: blur(14px);',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-surface="row-glass"] {',
      '  background-color: var(--agy-el-row-glass) !important;',
      '  border-color: var(--agy-el-border) !important;',
      '  backdrop-filter: blur(8px);',
      '  -webkit-backdrop-filter: blur(8px);',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-surface="card"] {',
      '  background-color: var(--agy-el-card-strong-glass) !important;',
      '  border-color: var(--agy-el-card-border) !important;',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-surface="popover"] {',
      '  background-color: var(--agy-el-popover-bg) !important;',
      '  border-color: var(--agy-el-card-border-strong) !important;',
      '  backdrop-filter: blur(16px);',
      '  -webkit-backdrop-filter: blur(16px);',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-ink="primary"] {',
      '  color: var(--agy-el-fg) !important;',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-ink="muted"] {',
      '  color: var(--agy-el-muted, var(--agy-el-fg)) !important;',
      '}',
      ':root[data-agy-element-ui="1"] [data-agy-el-border="1"] {',
      '  border-color: var(--agy-el-border) !important;',
      '}',
      ':root[data-agy-element-ui="1"] input::placeholder,',
      ':root[data-agy-element-ui="1"] textarea::placeholder {',
      '  color: var(--agy-el-muted, var(--agy-el-fg)) !important;',
      '  opacity: 0.72;',
      '}',
      ':root[data-agy-element-ui="1"] .surface-composer,',
      ':root[data-agy-element-ui="1"] #antigravity\\.agentSidePanelInputBox {',
      '  background-color: var(--agy-el-card-strong-glass) !important;',
      '  border-color: var(--agy-el-card-border-strong) !important;',
      '  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14), inset 0 1px 0 var(--agy-el-border) !important;',
      '  outline: none !important;',
      '  color: var(--agy-el-fg);',
      '  backdrop-filter: blur(16px);',
      '  -webkit-backdrop-filter: blur(16px);',
      '}',
      ':root[data-agy-element-ui="1"] .surface-composer-card {',
      '  background-color: var(--agy-el-card-strong-glass) !important;',
      '  border-color: var(--agy-el-card-border) !important;',
      '  box-shadow: none !important;',
      '  color: var(--agy-el-fg);',
      '}',
      ':root[data-agy-element-ui="1"] .surface-composer .surface-composer-card,',
      ':root[data-agy-element-ui="1"] #antigravity\\.agentSidePanelInputBox .surface-composer-card {',
      '  background-color: transparent !important;',
      '  border-color: transparent !important;',
      '  box-shadow: none !important;',
      '}',
      ':root[data-agy-element-ui="1"] [data-testid="user-message-bubble"] {',
      '  background-color: var(--agy-el-card-strong-glass) !important;',
      '  border: 1px solid var(--agy-el-card-border) !important;',
      '  color: var(--agy-el-fg);',
      '}',
      ':root[data-agy-element-ui="1"] pre {',
      '  background-color: var(--agy-el-code-glass) !important;',
      '  border: 1px solid var(--agy-el-border-strong) !important;',
      '  border-radius: 12px !important;',
      '  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.16), inset 0 1px 0 var(--agy-el-border) !important;',
      '  backdrop-filter: blur(12px);',
      '  -webkit-backdrop-filter: blur(12px);',
      '  overflow-x: auto;',
      '  -webkit-overflow-scrolling: touch;',
      '  overscroll-behavior-x: contain;',
      '  touch-action: pan-x pan-y;',
      '}',
      ':root[data-agy-element-ui="1"] :not(pre) > code {',
      '  background-color: color-mix(in srgb, var(--agy-el-brand) 13%, var(--agy-el-card-glass)) !important;',
      '  border: 1px solid var(--agy-el-border) !important;',
      '  border-radius: 5px;',
      '  padding: 0.1em 0.35em;',
      '}',
      ':root[data-agy-element-ui="1"] * {',
      '  scrollbar-width: thin;',
      '  scrollbar-color: var(--agy-el-card-border-strong) transparent;',
      '}',
      ':root[data-agy-element-ui="1"] ::-webkit-scrollbar { width: 6px; height: 6px; }',
      ':root[data-agy-element-ui="1"] ::-webkit-scrollbar-track { background: transparent; }',
      ':root[data-agy-element-ui="1"] ::-webkit-scrollbar-thumb { background: var(--agy-el-card-border-strong); border-radius: 999px; }',
      ':root[data-agy-element-ui="1"] ::-webkit-scrollbar-thumb:hover { background: var(--agy-el-brand); }',
      ':root[data-agy-element-ui="1"] ::selection { background: color-mix(in srgb, var(--agy-el-brand) 34%, transparent); }',
      ':root[data-agy-element-ui="1"] main,',
      ':root[data-agy-element-ui="1"] .surface-composer,',
      ':root[data-agy-element-ui="1"] .surface-composer-card,',
      ':root[data-agy-element-ui="1"] [data-testid="user-message-bubble"],',
      ':root[data-agy-element-ui="1"] [data-testid="agent-response"],',
      ':root[data-agy-element-ui="1"] [data-testid="planner-response-text"] {',
      '  color: var(--agy-el-fg);',
      '}',
      ':root[data-agy-element-ctx="1"] [data-testid="context-usage-indicator"] svg circle:last-of-type {',
      '  stroke: var(--agy-el-brand) !important;',
      '}',
      ':root[data-agy-element] .agy-us-popover {',
      '  background: var(--agy-el-popover-bg) !important;',
      '  border-color: var(--agy-el-card-border-strong) !important;',
      '  color: var(--agy-el-fg) !important;',
      '}',
      ':root[data-agy-element] .agy-us-pop-bar-fill {',
      '  background: var(--agy-el-spectrum) !important;',
      '}',
      ':root[data-agy-element] .agy-us-pop-switch:checked {',
      '  background: var(--agy-el-brand) !important;',
      '}',
      ':root[data-agy-element] .agy-us-pill[data-active="true"],',
      ':root[data-agy-element] .agy-us-tab[data-active="true"] {',
      '  border-color: var(--agy-el-brand) !important;',
      '  background: color-mix(in srgb, var(--agy-el-brand) 22%, transparent) !important;',
      '}',
      ':root[data-agy-element] .agy-us-ctrl-btn {',
      '  border-color: var(--agy-el-card-border-strong) !important;',
      '  color: var(--agy-el-brand) !important;',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;',
      '  font-weight: 700;',
      '  font-size: 10.5px;',
      '}',
      '.agy-us-tabs {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, 1fr);',
      '  gap: 5px;',
      '  margin: 0 0 8px;',
      '  padding: 3px;',
      '  border-radius: 10px;',
      '  background: rgba(148, 163, 184, 0.12);',
      '}',
      '.agy-us-tab {',
      '  padding: 5px 4px;',
      '  border-radius: 7px;',
      '  border: 1px solid transparent;',
      '  background: transparent;',
      '  color: inherit;',
      '  font-size: 11.5px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  opacity: 0.78;',
      '}',
      '.agy-us-tab[data-active="true"] {',
      '  opacity: 1;',
      '  background: rgba(96, 165, 250, 0.22);',
      '  border-color: #60a5fa;',
      '}',
      '.agy-us-lang-btn {',
      '  padding: 2px 7px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(148, 163, 184, 0.34);',
      '  background: rgba(148, 163, 184, 0.12);',
      '  color: inherit;',
      '  font-size: 10.5px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '}',
      '.agy-us-el-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(5, 1fr);',
      '  gap: 4px;',
      '  margin: 4px 0 8px;',
      '}',
      '.agy-us-el-tile {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 5px 2px;',
      '  border-radius: 8px;',
      '  border: 1px solid rgba(148, 163, 184, 0.28);',
      '  background: rgba(148, 163, 184, 0.08);',
      '  color: inherit;',
      '  cursor: pointer;',
      '  font-size: 9.5px;',
      '  line-height: 1.15;',
      '}',
      '.agy-us-el-tile[data-active="true"] {',
      '  border-color: var(--tile-accent, #60a5fa);',
      '  background: color-mix(in srgb, var(--tile-accent, #60a5fa) 20%, transparent);',
      '  font-weight: 700;',
      '}',
      '.agy-us-el-sym {',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;',
      '  font-size: 13px;',
      '  font-weight: 700;',
      '}',
      '.agy-us-el-bar {',
      '  width: 82%;',
      '  height: 2.5px;',
      '  border-radius: 99px;',
      '  margin-top: 3px;',
      '}',
      '.agy-el-proc-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; display: none; }',
      '.agy-el-agent-bar {',
      '  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;',
      '  padding: 7px 11px; margin: 0 0 6px; border-radius: 10px;',
      '  background: var(--agy-el-popover-bg, rgba(24, 26, 35, 0.92));',
      '  border: 1px solid var(--agy-el-card-border-strong, rgba(226, 192, 125, 0.4));',
      '  color: var(--agy-el-fg, #e5e7eb); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;',
      '  font-size: 12px; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);',
      '}',
      '.agy-el-agent-meta { display: flex; align-items: center; gap: 6px; font-weight: 600; }',
      '.agy-el-swatches { display: inline-flex; gap: 3px; }',
      '.agy-el-swatch { width: 11px; height: 11px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.28); }',
      '.agy-el-agent-btns { display: flex; gap: 5px; flex-wrap: wrap; }',
      '.agy-el-abtn {',
      '  padding: 4px 9px; border-radius: 7px; border: 1px solid var(--agy-el-border-strong, rgba(148,163,184,0.32));',
      '  background: rgba(148,163,184,0.14); color: inherit; font-size: 11px; font-weight: 600; cursor: pointer;',
      '}',
      '.agy-el-abtn.primary { background: var(--agy-el-primary, #3d6cd4); border-color: transparent; color: var(--agy-el-primary-fg, #fff); }',
      '.agy-el-toast {',
      '  position: fixed; top: calc(14px + env(safe-area-inset-top, 0px)); left: 50%; transform: translateX(-50%);',
      '  z-index: 2147483100; display: flex; align-items: center; gap: 9px; max-width: calc(100vw - 24px);',
      '  padding: 8px 13px; border-radius: 999px; background: var(--agy-el-popover-bg, rgba(24, 26, 35, 0.96));',
      '  border: 1px solid var(--agy-el-card-border-strong, rgba(226, 192, 125, 0.5)); box-shadow: 0 10px 30px rgba(0,0,0,0.4);',
      '  color: var(--agy-el-fg, #e5e7eb); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;',
      '  font-size: 12px; backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);',
      '}',
      '.agy-el-custom-list { display: flex; flex-wrap: wrap; gap: 5px; margin: 4px 0 7px; }',
      '.agy-el-custom-chip {',
      '  display: inline-flex; align-items: center; gap: 5px; padding: 3.5px 7px; border-radius: 8px;',
      '  border: 1px solid rgba(148,163,184,0.28); background: rgba(148,163,184,0.09); color: inherit; font-size: 10.5px; cursor: pointer;',
      '}',
      '.agy-el-custom-chip[data-active="true"] {',
      '  border-color: var(--agy-el-brand, #e2b767); background: color-mix(in srgb, var(--agy-el-brand, #e2b767) 20%, transparent); font-weight: 600;',
      '}',
      '.agy-el-chip-del { border: none; background: transparent; color: inherit; opacity: 0.6; cursor: pointer; padding: 0 2px; font-size: 11px; }',
      '.agy-el-prompt-row { display: flex; gap: 5px; margin: 4px 0 8px; }',
      '.agy-el-prompt-btn {',
      '  flex: 1; padding: 5px 7px; border-radius: 8px; border: 1px solid rgba(148,163,184,0.32);',
      '  background: color-mix(in srgb, var(--agy-el-brand, #5a8dee) 14%, transparent); color: inherit; font-size: 10.5px; font-weight: 600; cursor: pointer; text-align: center;',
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
  function detectConversationKeyword(text) {
    if (!text) return '';
    if (/打滚|翻滚|滚一圈|转圈|滚起来|猫娘|\broll(?:ing)?\b|\bspin\b/i.test(text)) return 'roll';
    if (/报错|崩溃|失败|\berror\b|\bfailed\b|\bexception\b|\bbug\b/i.test(text)) return 'error';
    if (/搞定|成功|太帅|好帅|牛逼|\bpassed\b|\bdeployed\b|\bsuccess\b/i.test(text)) return 'success';
    if (/下雪|积雪|融雪|\/compact|\bsnow\b/i.test(text)) return 'snow';
    if (/晚安|睡觉|困了|\bgoodnight\b|\bsleep\b/i.test(text)) return 'sleep';
    return '';
  }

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
      this.catEngine = createCatgirlEngine();

      this.snowCtx = null;
      this.frostCtx = null;
      this.dpr = getDpr();
      this.lastOuterW = -1;
      this.lastThemeOffset = -1;
      this.lastRadius = -1;
      this.lastBleedL = -1;
      this.lastBleedR = -1;
      this.lastCompact = null;
      this.lastCanvasW = 0;
      this.lastCanvasH = 124;
      this.lastRidgeY = 96;
      this.lastCardW = -1;
      this.lastCardH = -1;
      this.topRightRadius = 20;
      this.bottomLeftRadius = 20;
      this.lastCatHitL = null;
      this.lastCatHitT = null;

      // Snow & catgirl loop state
      this.snowRaf = 0;
      this.snowTimer = null;
      this.lastFrameTs = 0;

      // Frost state
      this.frostRaf = 0;
      this.frostLastTs = 0;
      this.frostTargetGrow = 1;
      this.frostCurGrow = 1;

      // Text, scroll, conversation & context tracking
      this.lastTextLen = 0;
      this.lastDraftText = '';
      this.lastTypePuffAt = 0;
      this.lastConvKey = '';
      this.lastScrollTopMap = new WeakMap();
      this.lastAgentTextLen = 0;
      this.lastSeenMsgSig = '';
      this.msgInitDone = false;
      this.lastKeywordAt = 0;
      this.catDrag = null;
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
      this.syncAgentAndConversation(true);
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

    getInputRawText() {
      const ed = this.getEditorEl();
      if (!ed) return '';
      if (ed.tagName === 'TEXTAREA' || ed.tagName === 'INPUT') {
        return (ed.value || '').trim();
      }
      return (ed.textContent || '').replace(/[\u200B\uFEFF\n\r]/g, '').trim();
    }

    getInputTextLength() {
      return this.getInputRawText().length;
    }

    mountDom() {
      // Ensure outer container is positioned & won't clip the snowfall / catgirl zone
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

      // 1. Snow & Gemini Catgirl overlay host (placed before cardEl, matching AGY 2.0 beforeCard slot)
      this.snowCanvas = createEl('canvas', {
        className: 'agy-us-snow-canvas',
        'aria-hidden': 'true',
      });

      this.ridgeHit = createEl('div', {
        className: 'agy-us-snow-ridge-hit',
        title: '轻触扫雪 / 双击打开雪花设置',
      });

      this.catHit = createEl('div', {
        className: 'agy-us-cat-hit',
        title: '轻点逗 Gemini 猫娘 / 左右滑动甩飞翻滚',
      });

      this.ctrlBtn = createEl('button', {
        type: 'button',
        className: 'agy-us-ctrl-btn',
        'aria-label': 'Antigravity Snow & Catgirl Settings',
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
        [this.snowCanvas, this.ridgeHit, this.catHit, this.ctrlBtn]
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

    updateCatHitPosition(pos) {
      if (!pos || !this.catHit) return;
      const hitSize = Math.max(44, Math.round(pos.size));
      const left = Math.round(pos.x - this.lastBleedL - hitSize * 0.5);
      const top = Math.round(pos.footY - (this.lastThemeOffset + this.lastRidgeY) - hitSize);
      if (hitSize !== this.lastCatHitS) {
        this.lastCatHitS = hitSize;
        this.catHit.style.width = hitSize + 'px';
        this.catHit.style.height = hitSize + 'px';
      }
      if (left !== this.lastCatHitL) {
        this.lastCatHitL = left;
        this.catHit.style.left = left + 'px';
      }
      if (top !== this.lastCatHitT) {
        this.lastCatHitT = top;
        this.catHit.style.top = top + 'px';
      }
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

      // Interactive Gemini Catgirl poke / triple-poke / horizontal swipe-fling!
      this._onCatPointerDown = (ev) => {
        if (!this.settings.enabled || !this.settings.catEnabled) return;
        if (ev.stopPropagation) ev.stopPropagation();
        this.catDrag = {
          startX: ev.clientX,
          lastX: ev.clientX,
          startTime: performance.now(),
          moved: false,
        };
      };
      this._onCatPointerMove = (ev) => {
        if (!this.catDrag) return;
        const dx = ev.clientX - this.catDrag.startX;
        this.catDrag.lastX = ev.clientX;
        if (Math.abs(dx) > 8) this.catDrag.moved = true;
      };
      this._onCatPointerUp = (ev) => {
        if (!this.catDrag) return;
        const drag = this.catDrag;
        this.catDrag = null;
        if (ev && ev.stopPropagation) ev.stopPropagation();
        const endX = ev && Number.isFinite(ev.clientX) ? ev.clientX : drag.lastX;
        const dx = endX - drag.startX;
        const dtMs = Math.max(25, performance.now() - drag.startTime);
        if (drag.moved && Math.abs(dx) > 12) {
          const vx = (dx / dtMs) * 520;
          this.catEngine.onFling(vx);
        } else {
          const mood = this.catEngine.onPoke();
          if (mood === 'angry' && this.settings.snowEnabled && this.settings.puffsEnabled) {
            this.snowEngine.puff(10, 0.5, false, NaN);
          }
        }
        this.scheduleSnowStep();
      };
      this.catHit.addEventListener('pointerdown', this._onCatPointerDown, { passive: true });
      this.catHit.addEventListener('pointermove', this._onCatPointerMove, { passive: true });
      this.catHit.addEventListener('pointerup', this._onCatPointerUp, { passive: true });
      this.catHit.addEventListener('pointercancel', this._onCatPointerUp, { passive: true });

      // Real-time chat scroll -> catgirl rolling along the snowbank!
      this._onDocScroll = (ev) => {
        if (
          this.destroyed ||
          document.hidden ||
          !this.isVisible ||
          !this.settings.enabled ||
          !this.settings.catEnabled ||
          !this.settings.catScrollRoll ||
          isReducedMotionPreferred(this.settings)
        ) {
          return;
        }
        const rawTarget = ev && ev.target;
        const scrollEl =
          !rawTarget || rawTarget === document
            ? document.scrollingElement || document.documentElement
            : rawTarget;
        if (!scrollEl || typeof scrollEl.scrollTop !== 'number') return;
        if (this.outerEl && this.outerEl.contains && this.outerEl.contains(scrollEl)) return;
        if (
          typeof scrollEl.scrollHeight === 'number' &&
          typeof scrollEl.clientHeight === 'number' &&
          scrollEl.scrollHeight <= scrollEl.clientHeight + 20
        ) {
          return;
        }
        const curTop = scrollEl.scrollTop;
        if (this.lastScrollTopMap.has(scrollEl)) {
          const deltaY = curTop - this.lastScrollTopMap.get(scrollEl);
          this.lastScrollTopMap.set(scrollEl, curTop);
          if (Math.abs(deltaY) >= 1.5 && Math.abs(deltaY) < 420) {
            if (this.catEngine.applyScrollDelta(deltaY, true)) {
              this.scheduleSnowStep();
            }
          }
        } else {
          this.lastScrollTopMap.set(scrollEl, curTop);
        }
      };
      document.addEventListener('scroll', this._onDocScroll, true);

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

      // Conversation & Agent real-time monitor (lightweight 550ms poll, safer than deep MutationObserver during streaming)
      this.agentTimer = window.setInterval(() => {
        if (!this.destroyed && !document.hidden && this.isVisible && this.settings.enabled && this.settings.catEnabled) {
          this.syncAgentAndConversation(false);
        }
      }, 550);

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
      this.lastDraftText = this.getInputRawText();
      this.lastTextLen = this.lastDraftText.length;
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

    syncAgentAndConversation(isInit) {
      if (this.destroyed || !this.settings.enabled || !this.settings.catEnabled) return;
      const root =
        (this.outerEl &&
          this.outerEl.closest &&
          this.outerEl.closest('[data-testid="conversation-view"], [data-cascade-id], main')) ||
        document.querySelector('[data-testid="conversation-view"], [data-cascade-id]') ||
        document.querySelector('main') ||
        document.body;
      if (!root) return;

      // 1. Detect Agent running / streaming status
      const hasBusyUi = Boolean(
        document.querySelector(
          '[data-testid="input-cancel-button"], [data-testid="stop-button"], [data-testid="status-loading-spinner"], [data-testid="status-task-running"]'
        )
      );

      const agentNodes = root.querySelectorAll(
        '[data-testid="agent-response"], [data-testid="planner-response-text"]'
      );
      let lastAgentLen = 0;
      if (agentNodes.length > 0) {
        const lastAgent = agentNodes[agentNodes.length - 1];
        lastAgentLen = (lastAgent.textContent || '').length;
      }

      let deltaChars = 0;
      if (!isInit) {
        if (lastAgentLen > this.lastAgentTextLen) {
          deltaChars = lastAgentLen - this.lastAgentTextLen;
        }
      }
      this.lastAgentTextLen = lastAgentLen;

      const isWorking = hasBusyUi || deltaChars >= 8;
      if (!isInit) {
        this.catEngine.onAgentState(isWorking, deltaChars);
      }

      // 2. Detect newest conversation message keywords (live reaction + roll!)
      const msgNodes = root.querySelectorAll(
        '[data-testid="user-message"], [data-testid="agent-response"], [data-testid="planner-response-text"], [data-testid="user-message-content"]'
      );
      if (msgNodes.length > 0) {
        const newest = msgNodes[msgNodes.length - 1];
        const txt = (newest.textContent || '').trim();
        const tail = txt.slice(-240);
        const sig = msgNodes.length + ':' + tail.slice(-80);
        if (isInit || !this.msgInitDone) {
          this.lastSeenMsgSig = sig;
          this.msgInitDone = true;
        } else if (sig !== this.lastSeenMsgSig) {
          this.lastSeenMsgSig = sig;
          const now = performance.now();
          if (now - this.lastKeywordAt > 2400) {
            const kw = detectConversationKeyword(tail);
            if (kw) {
              this.lastKeywordAt = now;
              this.catEngine.onConversationKeyword(kw);
            }
          }
        }
      } else if (isInit) {
        this.msgInitDone = true;
      }

      if (!isInit && (isWorking || this.catEngine.isAnimating())) {
        this.scheduleSnowStep();
      }
    }

    handleTextChange() {
      if (this.destroyed || !this.settings.enabled) return;
      const rawText = this.getInputRawText();
      const len = rawText.length;
      const prevLen = this.lastTextLen;
      const prevDraft = this.lastDraftText;
      this.lastTextLen = len;
      if (len > 0) this.lastDraftText = rawText;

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

      // 2. Trigger authentic AGY 2.0 snow puffs & instant catgirl send reaction
      if (!isReducedMotionPreferred(this.settings) && this.isVisible && !document.hidden) {
        const now = performance.now();
        let triggered = false;
        if (len === 0 && prevLen >= 2) {
          if (this.settings.snowEnabled && this.settings.puffsEnabled) {
            this.snowEngine.puff(22, 0.04, false, NaN);
            triggered = true;
          }
          if (this.settings.catEnabled) {
            const kw = detectConversationKeyword(prevDraft);
            if (kw) {
              this.lastKeywordAt = now;
              this.catEngine.onConversationKeyword(kw);
            } else {
              this.catEngine.triggerHop(tr(this.settings, 'bubbleThink'), 'think');
            }
            triggered = true;
            window.setTimeout(() => {
              if (!this.destroyed) this.syncAgentAndConversation(false);
            }, 260);
          }
          this.lastDraftText = '';
          window.setTimeout(() => {
            if (!this.destroyed) this.syncContext(false);
          }, 900);
          window.setTimeout(() => {
            if (!this.destroyed) this.syncContext(false);
          }, 2600);
        } else if (len > 0 && now - this.lastTypePuffAt > 90) {
          this.lastTypePuffAt = now;
          if (this.settings.snowEnabled && this.settings.puffsEnabled) {
            this.snowEngine.puff(5, 0.74, false, NaN);
            triggered = true;
          }
        }
        if (triggered) this.scheduleSnowStep();
      }
    }

    syncContext(forceSnap) {
      const convKey = getConversationKey(this.outerEl);
      const switchedConv = this.lastConvKey !== '' && convKey !== this.lastConvKey;
      this.lastConvKey = convKey;
      if (switchedConv) {
        this.lastAgentTextLen = 0;
        this.msgInitDone = false;
      }

      const prevFraction = this.lastContext ? this.lastContext.fraction : -1;
      const info = readContextState(this.outerEl, this.settings);
      this.lastContext = info;

      const justCompacted = info.compacted && !this.prevCompacted;
      this.prevCompacted = info.compacted;
      const fracChanged = prevFraction < 0 || Math.abs(info.fraction - prevFraction) >= 0.005;

      this.snowHost.setAttribute('data-context-fraction', info.fraction.toFixed(2));
      this.snowHost.setAttribute('data-context-source', info.source);
      this.snowEngine.setContextFraction(info.fraction, {
        compacted: justCompacted,
        snap: Boolean(forceSnap || switchedConv || isReducedMotionPreferred(this.settings) || document.hidden || !this.isVisible),
      });

      if (justCompacted) {
        if (this.settings.catEnabled) {
          this.catEngine.onConversationKeyword('snow');
        }
        this.scheduleSnowStep();
      } else if (isReducedMotionPreferred(this.settings)) {
        this.drawSnowStatic();
      } else if (fracChanged && this.settings.enabled && this.settings.snowEnabled) {
        this.scheduleSnowStep();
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

      const catDrawSize = this.settings.catEnabled
        ? getCatDrawSize(this.settings.catSize, isCompact, this.settings.catStyle)
        : 0;

      const snowChanged =
        force ||
        outerW !== this.lastOuterW ||
        themeOffset !== this.lastThemeOffset ||
        topLeftR !== this.lastRadius ||
        bleedL !== this.lastBleedL ||
        bleedR !== this.lastBleedR ||
        isCompact !== this.lastCompact ||
        catDrawSize !== this.lastCatDrawSize ||
        this.settings.depthScale !== this.lastDepthScale ||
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
        this.lastCatDrawSize = catDrawSize;
        this.lastDepthScale = this.settings.depthScale;

        const canvasW = outerW + bleedL + bleedR;
        const snowHeadroom = Math.round(22 * this.settings.depthScale);
        const ridgeY = Math.max(isCompact ? 80 : 104, catDrawSize + snowHeadroom + 24);
        const canvasH = ridgeY + 26;
        this.lastCanvasW = canvasW;
        this.lastCanvasH = canvasH;
        this.lastRidgeY = ridgeY;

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
      this.isLight = detectIsLightTheme(this.cardEl);
      const activeEl = getElementThemeConfig(this.settings);
      const snowOn = this.settings.enabled && this.settings.snowEnabled;
      const catOn = this.settings.enabled && this.settings.catEnabled;
      const canvasOn = snowOn || catOn;
      const frostOn = this.settings.enabled && this.settings.frostEnabled;

      this.snowCanvas.style.display = canvasOn ? 'block' : 'none';
      this.ridgeHit.style.display = snowOn ? 'block' : 'none';
      this.catHit.style.display = catOn ? 'block' : 'none';
      this.frostHost.style.display = frostOn ? 'block' : 'none';
      this.ctrlBtn.style.display = this.settings.showControlButton ? 'flex' : 'none';
      this.ctrlBtn.setAttribute('data-light', this.isLight ? 'true' : 'false');
      this.ctrlBtn.textContent = activeEl ? activeEl.symbol : '❄';

      this.snowEngine.setDepthScale(this.settings.depthScale);
      if (canvasOn) this.syncGeometry(false);
      if (frostOn) this.drawFrostOnce();
      if (canvasOn) this.drawSnowStatic();
      this.syncVisibilityAndRun();
    }

    drawFrostOnce() {
      if (!this.frostCtx || this.lastCardW <= 0 || this.lastCardH <= 0) return;
      if (!this.settings.enabled || !this.settings.frostEnabled) {
        this.frostCtx.clearRect(0, 0, this.lastCardW, this.lastCardH);
        return;
      }
      resetCanvasTransform(this.frostCtx, this.dpr);
      const pMode = resolveEffectiveParticleStyle(this.settings);
      const pal = FROST_MODE_PALETTES[pMode] || (this.isLight ? FROST_LIGHT : FROST_DARK);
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

    renderCanvasFrame(timeSec, dt, animateSnow) {
      if (!this.snowCtx) return;
      const snowOn = this.settings.snowEnabled;
      const catOn = this.settings.catEnabled;
      if (!snowOn && !catOn) return;

      resetCanvasTransform(this.snowCtx, this.dpr);
      if (snowOn) {
        const pMode = resolveEffectiveParticleStyle(this.settings);
        const pal = resolveSnowPalette(this.isLight, pMode);
        this.snowEngine.stepAndDraw(this.snowCtx, timeSec, dt, pal, animateSnow, pMode);
      } else {
        this.snowCtx.clearRect(0, 0, this.lastCanvasW, this.lastCanvasH);
      }

      if (catOn) {
        this.snowCtx.globalAlpha = 1;
        const activeEl = getElementThemeConfig(this.settings);
        const pos = this.catEngine.stepAndDraw(
          this.snowCtx,
          timeSec,
          dt,
          this.snowEngine.getBounds(),
          this.snowEngine,
          {
            style: this.settings.catStyle,
            catSize: this.settings.catSize,
            bubbles: this.settings.catBubbles,
            snowEnabled: snowOn,
            puffsEnabled: this.settings.puffsEnabled,
            isCompact: Boolean(this.lastCompact),
            isLight: this.isLight,
            elementPalette: activeEl ? activeEl.palette : null,
            onSpriteReady: () => {
              if (!this.destroyed) this.drawSnowStatic();
            },
          }
        );
        this.updateCatHitPosition(pos);
      }
    }

    drawSnowStatic() {
      if (!this.snowCtx || !this.settings.enabled || (!this.settings.snowEnabled && !this.settings.catEnabled)) return;
      this.renderCanvasFrame(performance.now() / 1000, 0, false);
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
      const canvasOn = this.settings.snowEnabled || this.settings.catEnabled;
      if (
        this.destroyed ||
        document.hidden ||
        !this.isVisible ||
        !this.settings.enabled ||
        !canvasOn ||
        isReducedMotionPreferred(this.settings)
      ) {
        return;
      }

      const runFrame = (ts) => {
        this.snowRaf = 0;
        const stillOn = this.settings.snowEnabled || this.settings.catEnabled;
        if (
          this.destroyed ||
          document.hidden ||
          !this.isVisible ||
          !this.settings.enabled ||
          !stillOn ||
          isReducedMotionPreferred(this.settings)
        ) {
          this.lastFrameTs = 0;
          return;
        }

        const dt = this.lastFrameTs > 0 ? Math.min(0.1, (ts - this.lastFrameTs) / 1000) : 0.016;
        this.lastFrameTs = ts;

        if (getDpr() !== this.dpr) this.syncGeometry(true);
        this.renderCanvasFrame(ts / 1000, dt, true);
        this.scheduleSnowStep();
      };

      const needs60fps =
        this.settings.smooth60fps ||
        (this.settings.snowEnabled && this.snowEngine.hasActivePuffs()) ||
        (this.settings.catEnabled && this.catEngine.isAnimating());

      // Authentic AGY 2.0 pacing: 60fps when puffs or catgirl rolling/hopping are active; ~14fps (70ms) when calm
      if (needs60fps) {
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
          if (
            !this.destroyed &&
            !document.hidden &&
            this.isVisible &&
            this.settings.enabled &&
            (this.settings.snowEnabled || this.settings.catEnabled)
          ) {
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
      if (this.settings.snowEnabled || this.settings.catEnabled) {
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
      if (this.settings.catEnabled) {
        this.catEngine.onConversationKeyword('snow');
      }
      this.scheduleSnowStep();
      window.setTimeout(() => {
        if (!this.destroyed) this.syncContext(false);
      }, 2200);
    }

    triggerDemoCatRoll() {
      if (!this.settings.enabled || !this.settings.catEnabled) return;
      this.catEngine.triggerRollDemo();
      this.scheduleSnowStep();
    }

    triggerDemoCatHop() {
      if (!this.settings.enabled || !this.settings.catEnabled) return;
      this.catEngine.triggerHop(tr(this.settings, 'bubbleThink'), 'happy');
      this.scheduleSnowStep();
    }

    destroy() {
      if (this.destroyed) return;
      this.destroyed = true;
      this.stopLoops();
      if (this.contextTimer) window.clearInterval(this.contextTimer);
      if (this.agentTimer) window.clearInterval(this.agentTimer);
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
      this.catHit.removeEventListener('pointerdown', this._onCatPointerDown);
      this.catHit.removeEventListener('pointermove', this._onCatPointerMove);
      this.catHit.removeEventListener('pointerup', this._onCatPointerUp);
      this.catHit.removeEventListener('pointercancel', this._onCatPointerUp);
      document.removeEventListener('scroll', this._onDocScroll, true);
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
  // 8. Settings Popover (v4.1 Compact 3-Tab Bilingual Drawer, zero innerHTML)
  // ============================================================================
  function createSettingsPopover(settings, onSettingsChanged, elementsEngine) {
    let popEl = null;
    let activeAttachment = null;
    let activeAnchor = null;
    let currentTab = 'theme';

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

    function reopen() {
      const attRef = activeAttachment;
      const ancRef = activeAnchor;
      close();
      if (attRef && ancRef) open(attRef, ancRef);
    }

    function onOutsidePointer(ev) {
      if (!popEl) return;
      if (popEl.contains(ev.target)) return;
      if (activeAnchor && activeAnchor.contains(ev.target)) return;
      close();
    }

    function makeToggleRow(label, key, shouldReopen) {
      const cb = createEl('input', {
        type: 'checkbox',
        className: 'agy-us-pop-switch',
      });
      cb.checked = Boolean(settings[key]);
      cb.addEventListener('change', () => {
        settings[key] = cb.checked;
        saveSettings(settings);
        onSettingsChanged();
        if (shouldReopen) reopen();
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
      const lang = resolveLang(settings);
      const t = (k) => tr(settings, k);
      const pMode = resolveEffectiveParticleStyle(settings);
      const peakDriftPx = attachment.snowEngine ? attachment.snowEngine.getPeakDriftHeight() : 0;

      const header = createEl('div', { className: 'agy-us-pop-header' }, [
        createEl('span', { textContent: t('title') }),
        createEl('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } }, [
          createEl('button', {
            type: 'button',
            className: 'agy-us-lang-btn',
            textContent: t('langSwitch'),
            title: lang === 'zh' ? 'Switch to English' : '切换为简体中文',
            onClick: () => {
              settings.lang = lang === 'zh' ? 'en' : 'zh';
              saveSettings(settings);
              onSettingsChanged();
              reopen();
            },
          }),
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
      ]);

      const tabBar = createEl(
        'div',
        { className: 'agy-us-tabs' },
        [
          { id: 'theme', label: t('tabTheme') },
          { id: 'fx', label: t('tabFx') },
          { id: 'pet', label: t('tabPet') },
        ].map((tb) =>
          createEl('button', {
            type: 'button',
            className: 'agy-us-tab',
            textContent: tb.label,
            'data-active': currentTab === tb.id ? 'true' : 'false',
            onClick: () => {
              if (currentTab === tb.id) return;
              currentTab = tb.id;
              reopen();
            },
          })
        )
      );

      const children = [header, tabBar];

      if (currentTab === 'theme') {
        children.push(
          createEl('div', {
            textContent: t('themeBuiltIn'),
            style: { fontSize: '11px', opacity: '0.82', fontWeight: '600', marginBottom: '2px' },
          })
        );

        const elTilesWrap = createEl('div', { className: 'agy-us-el-grid' });
        const elChoices = [
          { key: 'off', sym: '—', name: t('themeOff'), accent: '#60a5fa', bar: 'rgba(148,163,184,0.45)' },
          { key: 'carbon', sym: 'C', name: t('themeCarbon'), accent: '#e2b767', bar: ELEMENTS_THEMES.carbon.palette.spectrum },
          { key: 'neon', sym: 'Ne', name: t('themeNeon'), accent: '#ff626e', bar: ELEMENTS_THEMES.neon.palette.spectrum },
          { key: 'helium', sym: 'He', name: t('themeHelium'), accent: '#3b71dc', bar: ELEMENTS_THEMES.helium.palette.spectrum },
          { key: 'christmas', sym: '🎄', name: t('themeChristmas'), accent: '#f4c44e', bar: ELEMENTS_THEMES.christmas.palette.spectrum },
        ];
        const curKey = settings.elementTheme || 'off';
        for (let i = 0; i < elChoices.length; i++) {
          const ch = elChoices[i];
          elTilesWrap.appendChild(
            createEl(
              'button',
              {
                type: 'button',
                className: 'agy-us-el-tile',
                'data-active': curKey === ch.key ? 'true' : 'false',
                style: { '--tile-accent': ch.accent },
                onClick: () => {
                  settings.elementTheme = ch.key;
                  saveSettings(settings);
                  onSettingsChanged();
                  reopen();
                },
              },
              [
                createEl('span', { className: 'agy-us-el-sym', textContent: ch.sym }),
                createEl('span', { textContent: ch.name }),
                createEl('div', { className: 'agy-us-el-bar', style: { background: ch.bar } }),
              ]
            )
          );
        }
        children.push(elTilesWrap);

        if (settings.elementTheme && settings.elementTheme !== 'off') {
          children.push(
            makePillGroup(
              [
                { label: t('wpAuto'), value: 'auto' },
                { label: t('wpHome'), value: 'home' },
                { label: t('wpChat'), value: 'chat' },
                { label: t('wpOff'), value: 'off' },
              ],
              settings.elementWallpaperMode || 'auto',
              (val) => {
                settings.elementWallpaperMode = val;
                saveSettings(settings);
                onSettingsChanged();
              }
            )
          );
        }

        const customThemeKeys = Object.keys(sharedCustomThemes);
        if (customThemeKeys.length > 0) {
          children.push(
            createEl('div', {
              textContent: t('customLib') + ' (' + customThemeKeys.length + ')',
              style: { fontSize: '11px', opacity: '0.78', marginTop: '4px' },
            })
          );
          const listEl = createEl('div', { className: 'agy-el-custom-list' });
          for (let i = 0; i < customThemeKeys.length; i++) {
            const ck = customThemeKeys[i];
            const ct = sharedCustomThemes[ck];
            listEl.appendChild(
              createEl(
                'div',
                {
                  className: 'agy-el-custom-chip',
                  'data-active': settings.elementTheme === ck ? 'true' : 'false',
                  onClick: () => {
                    settings.elementTheme = ck;
                    saveSettings(settings);
                    onSettingsChanged();
                    reopen();
                  },
                },
                [
                  createEl('span', { className: 'agy-el-swatch', style: { background: ct.palette.brand } }),
                  createEl('span', { textContent: ct.label }),
                  createEl('button', {
                    type: 'button',
                    className: 'agy-el-chip-del',
                    textContent: '×',
                    title: t('delTheme'),
                    onClick: (ev) => {
                      ev.stopPropagation();
                      if (elementsEngine && elementsEngine.deleteCustomTheme) {
                        elementsEngine.deleteCustomTheme(ck);
                      }
                      if (settings.elementTheme === ck) {
                        settings.elementTheme = 'off';
                        saveSettings(settings);
                        onSettingsChanged();
                      }
                      reopen();
                    },
                  }),
                ]
              )
            );
          }
          children.push(listEl);
        }

        const activeThemeCfg = getElementThemeConfig(settings);
        children.push(
          createEl('div', { className: 'agy-el-prompt-row' }, [
            createEl('button', {
              type: 'button',
              className: 'agy-el-prompt-btn',
              textContent: t('genTheme'),
              onClick: () => {
                const res = insertThemePromptIntoComposer(buildAgentThemePromptText(activeThemeCfg, false, lang));
                close();
                if (elementsEngine && elementsEngine.showToast) {
                  elementsEngine.showToast(res === 'inserted' ? t('promptInserted') : t('promptCopied'));
                }
              },
            }),
            createEl('button', {
              type: 'button',
              className: 'agy-el-prompt-btn',
              textContent: t('tweakTheme'),
              onClick: () => {
                const res = insertThemePromptIntoComposer(buildAgentThemePromptText(activeThemeCfg, true, lang));
                close();
                if (elementsEngine && elementsEngine.showToast) {
                  elementsEngine.showToast(res === 'inserted' ? t('tweakInserted') : t('tweakCopied'));
                }
              },
            }),
          ]),
          makeToggleRow(t('syncFullUi'), 'elementSyncUi', false),
          makeToggleRow(t('autoApply'), 'agentAutoApply', false)
        );
      } else if (currentTab === 'fx') {
        const isSnowyMode = pMode === 'snow' || pMode === 'christmas';
        const isSakuraMode = pMode === 'sakura';
        const gaugeLabel = isSnowyMode ? t('gaugeSnow') : isSakuraMode ? t('gaugeSakura') : t('gaugeFx');

        children.push(
          createEl('div', { className: 'agy-us-pop-stat' }, [
            createEl('div', {
              textContent:
                gaugeLabel +
                ': ' +
                ctxInfo.percent +
                '% (' +
                peakDriftPx.toFixed(1) +
                'px) · ' +
                ctxInfo.sourceLabel,
            }),
            createEl('div', { className: 'agy-us-pop-bar' }, [
              createEl('div', {
                className: 'agy-us-pop-bar-fill',
                style: { width: Math.max(2, Math.min(100, ctxInfo.percent)) + '%' },
              }),
            ]),
            createEl('div', {
              textContent:
                ctxInfo.detail +
                ' · ' +
                t('widthLabel') +
                ' ' +
                (attachment.lastOuterW > 0 ? attachment.lastOuterW + 'px' : '--') +
                ' · ' +
                t('radiusLabel') +
                ' ' +
                Math.round(attachment.lastRadius) +
                'px',
            }),
          ]),
          makeToggleRow(t('enableAll'), 'enabled', false),
          makeToggleRow(t('enableParticles'), 'snowEnabled', false),
          createEl('div', {
            textContent: t('particleStyle'),
            style: { marginTop: '4px', fontSize: '11px', opacity: '0.8' },
          }),
          makePillGroup(
            [
              { label: t('pAuto'), value: 'auto' },
              { label: t('pSnow'), value: 'snow' },
              { label: t('pSakura'), value: 'sakura' },
              { label: t('pChristmas'), value: 'christmas' },
            ],
            settings.particleStyle || 'auto',
            (val) => {
              settings.particleStyle = val;
              saveSettings(settings);
              onSettingsChanged();
              reopen();
            }
          ),
          makePillGroup(
            [
              { label: t('pCarbon'), value: 'carbon' },
              { label: t('pNeon'), value: 'neon' },
              { label: t('pHelium'), value: 'helium' },
            ],
            settings.particleStyle || 'auto',
            (val) => {
              settings.particleStyle = val;
              saveSettings(settings);
              onSettingsChanged();
              reopen();
            }
          ),
          makeToggleRow(t('enableFrost'), 'frostEnabled', false),
          makeToggleRow(t('enablePuffs'), 'puffsEnabled', false),
          makeToggleRow(t('smooth60'), 'smooth60fps', false),
          createEl('div', {
            textContent: t('intensity'),
            style: { marginTop: '4px', fontSize: '11px', opacity: '0.8' },
          }),
          makePillGroup(
            [
              { label: t('int1'), value: 1.0 },
              { label: t('int2'), value: 1.6 },
              { label: t('int3'), value: 2.2 },
            ],
            settings.depthScale,
            (val) => {
              settings.depthScale = val;
              saveSettings(settings);
              onSettingsChanged();
            }
          )
        );

        if (ctxInfo.source === 'dom-estimate' || ctxInfo.source === 'agy-steps') {
          children.push(
            createEl('div', {
              textContent: t('ctxCap'),
              style: { marginTop: '4px', fontSize: '11px', opacity: '0.8' },
            }),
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
              textContent: isSnowyMode ? t('btnShakeSnow') : isSakuraMode ? t('btnShakeSakura') : t('btnShakeFx'),
              onClick: () => attachment.triggerDemoShake(),
            }),
            createEl('button', {
              type: 'button',
              className: 'agy-us-action-btn',
              textContent: isSnowyMode ? t('btnResetSnow') : isSakuraMode ? t('btnResetSakura') : t('btnResetFx'),
              onClick: () => attachment.triggerDemoCompact(),
            }),
          ])
        );
      } else {
        children.push(
          makeToggleRow(t('petEnable'), 'catEnabled', false),
          makeToggleRow(t('petRoll'), 'catScrollRoll', false),
          makeToggleRow(t('petBubbles'), 'catBubbles', false),
          createEl('div', {
            textContent: t('petAppearance'),
            style: { marginTop: '4px', fontSize: '11px', opacity: '0.8' },
          }),
          makePillGroup(
            [
              { label: t('petChibi'), value: 'chibi' },
              { label: t('petPixel'), value: 'pixel' },
            ],
            settings.catStyle || 'chibi',
            (val) => {
              settings.catStyle = val;
              saveSettings(settings);
              onSettingsChanged();
            }
          ),
          makePillGroup(
            [
              { label: t('sizeSm'), value: 'sm' },
              { label: t('sizeMd'), value: 'md' },
              { label: t('sizeLg'), value: 'lg' },
            ],
            settings.catSize || 'md',
            (val) => {
              settings.catSize = val;
              saveSettings(settings);
              onSettingsChanged();
            }
          ),
          createEl('div', { className: 'agy-us-pop-actions' }, [
            createEl('button', {
              type: 'button',
              className: 'agy-us-action-btn',
              textContent: t('btnRoll'),
              onClick: () => attachment.triggerDemoCatRoll(),
            }),
            createEl('button', {
              type: 'button',
              className: 'agy-us-action-btn',
              textContent: t('btnHop'),
              onClick: () => attachment.triggerDemoCatHop(),
            }),
          ])
        );
      }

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

    function syncAllAttachments() {
      attachments.forEach((att) => {
        att.settings = settings;
        att.applySettingsVisuals();
      });
    }

    const elementsEngine = createElementsThemeEngine(settings, syncAllAttachments);
    try {
      elementsEngine.apply(settings);
    } catch (_) {}

    const popover = createSettingsPopover(
      settings,
      () => {
        try {
          elementsEngine.apply(settings);
        } catch (_) {}
        syncAllAttachments();
      },
      elementsEngine
    );

    function reconcileComposers() {
      try {
        elementsEngine.refreshScene();
      } catch (_) {}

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
      version: '4.1.0-beta.4',
      reconcile: reconcileComposers,
      parseAgentTheme: parseAndNormalizeAgentTheme,
      listCustomThemes: () => Object.values(sharedCustomThemes),
      applyAgentThemeJson: (raw) => {
        const parsed = parseAndNormalizeAgentTheme(typeof raw === 'string' ? raw : JSON.stringify(raw));
        if (!parsed) return false;
        elementsEngine.applyCustomTheme(parsed, false);
        return true;
      },
      setElementTheme: (key) => {
        if (key !== 'off' && !ELEMENTS_THEMES[key] && !sharedCustomThemes[key]) return;
        settings.elementTheme = key;
        saveSettings(settings);
        elementsEngine.apply(settings);
        syncAllAttachments();
      },
      setParticleStyle: (style) => {
        if (!['auto', 'snow', 'carbon', 'neon', 'helium', 'sakura', 'christmas'].includes(style)) return;
        settings.particleStyle = style;
        saveSettings(settings);
        syncAllAttachments();
      },
      setLang: (lang) => {
        if (lang !== 'auto' && lang !== 'zh' && lang !== 'en') return;
        settings.lang = lang;
        saveSettings(settings);
        elementsEngine.apply(settings);
        syncAllAttachments();
      },
      getLang: () => resolveLang(settings),
      getAttachments: () => Array.from(attachments.values()),
      destroy: () => {
        popover.close();
        rootMo.disconnect();
        elementsEngine.destroy();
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
