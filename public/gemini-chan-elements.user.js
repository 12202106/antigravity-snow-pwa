// ==UserScript==
// @name         Gemini-chan Elements & Agent /theme Studio (Carbon / Neon / Helium / Christmas + AI Auto-Theme)
// @namespace    https://antigravity.google.com/
// @version      2.1.0-beta.4
// @description  v4.1 Pre-release: 复刻 @OrangeOrcaDraws 的 Gemini-chan Elements（Carbon 06 C / Neon 10 Ne / Helium 02 He）并新增 🎄 Christmas（25 Xm）圣诞主题、全站跨深浅色面板自适应（背景/侧边栏/右侧文件栏/工具栏/Automations/Plugins/Remote Control）、中英双语（EN/中文）、紧凑双标签菜单与 Agent /theme 实时编辑自动投用引擎。
// @author       Antigravity (Ported from OrangeOrcaDraws/gemini-chan-theme)
// @match        https://antigravity.google.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const INSTANCE_KEY = '__AGY_GEMINI_ELEMENTS_V1__';
  if (window[INSTANCE_KEY] || window.__AGY_REMOTE_SNOW_FX_V1__) return;

  // ============================================================================
  // 1. Official Gemini-chan Elements + Christmas Theme Definitions
  //    Artwork & SVG animations credit: @OrangeOrcaDraws (CC BY-NC-SA 4.0 / MIT)
  // ============================================================================
  const UPSTREAM_THEME_SHA = 'fad15d41dc73d6e315b0587d6baaf5e14ee1464c';
  const FALLBACK_ASSET_BASE =
    'https://raw.githubusercontent.com/OrangeOrcaDraws/gemini-chan-theme/' + UPSTREAM_THEME_SHA + '/assets';
  const FALLBACK_CATGIRL_SHEET_URL =
    'https://raw.githubusercontent.com/12202106/antigravity-snow-pwa/main/assets/catgirl-sheet.webp';

  const STORAGE_KEY = 'agy_gemini_elements_settings_v1';
  const CUSTOM_THEMES_STORAGE_KEY = 'agy_custom_agent_themes_v1';

  const DEFAULT_SETTINGS = {
    lang: 'auto', // 'auto' | 'zh' | 'en'
    theme: 'carbon', // 'carbon' | 'neon' | 'helium' | 'christmas' | 'custom:<id>' | 'off'
    wallpaperMode: 'auto', // 'auto' (Home art -> Chat orbital) | 'home' | 'chat' | 'off'
    wallpaperOpacity: 1.0, // multiplier 0.4 .. 1.0
    showChatColumnEmblem: true,
    syncUiPalette: true,
    syncContextAccent: true,
    agentAutoApply: true,
    showMiniPet: false,
    showFloatingTrigger: true,
    respectReducedMotion: true,
  };

  const I18N = Object.freeze({
    zh: {
      title: '✦ Elements & /theme v4.1',
      tabTheme: '🎨 主题',
      tabOptions: '⚙ 选项',
      langSwitch: 'EN',
      customLib: '自定义主题库',
      delTheme: '删除此自定义主题',
      genTheme: '✨ AI 生成主题',
      tweakTheme: '🎨 微调主题',
      wpPolicy: '壁纸显示策略',
      wpAuto: '自动退让',
      wpHome: '常驻立绘',
      wpChat: '仅轨道',
      wpOff: '关壁纸',
      wpOpacity: '壁纸透明度',
      autoApply: 'Agent 生成主题自动投用',
      chatEmblem: '对话原子轨道徽标',
      syncUi: '全站跨深浅色自适应',
      syncCtx: '同步上下文进度光环',
      miniPet: '迷你同色猫娘状态卡',
      resetOn: '恢复原生默认',
      resetOff: '已恢复默认',
      sceneHome: '主页 · 动态壁纸激活',
      sceneChat: '对话 / 子页 · 退让模式',
      sceneOff: '壁纸已关闭',
      statusPrefix: '状态: ',
      ctxSpectrum: '上下文光谱 · ',
      applyBtn: '✦ 一键投用',
      savedBtn: '★ 已收藏',
      saveBtn: '☆ 收藏',
      copyBtn: '复制 JSON',
      copiedToast: '📋 已复制主题 JSON',
      savedToast: '★ 已收藏到自定义主题库：',
      undo: '撤销',
      autoApplied: '✦ 已自动投用 Agent 主题「',
      applied: '✦ 已应用主题「',
      promptInserted: '✨ 已填入 /theme 提示词，补充风格直接发送即可自动投用！',
      promptCopied: '📋 已复制 /theme 提示词，粘贴到对话框发送即可！',
      tweakInserted: '🎨 已附带当前主题 JSON，写明修改需求发送即可！',
      tweakCopied: '📋 已复制微调提示词与当前主题 JSON！',
      modeLight: '浅',
      modeDark: '深',
      petTapTitle: '轻点切换 Gemini 酱动作',
      fabTitle: 'Gemini-chan Elements & Agent /theme 设置',
    },
    en: {
      title: '✦ Elements & /theme v4.1',
      tabTheme: '🎨 Theme',
      tabOptions: '⚙ Options',
      langSwitch: '中',
      customLib: 'Custom Library',
      delTheme: 'Delete custom theme',
      genTheme: '✨ AI Theme',
      tweakTheme: '🎨 Tweak Theme',
      wpPolicy: 'Wallpaper Mode',
      wpAuto: 'Auto',
      wpHome: 'Full Art',
      wpChat: 'Subtle',
      wpOff: 'No BG',
      wpOpacity: 'Wallpaper Opacity',
      autoApply: 'Auto-Apply Agent /theme',
      chatEmblem: 'Chat Orbital Emblem',
      syncUi: 'Full-App Cross-Mode Sync',
      syncCtx: 'Sync Context Ring Accent',
      miniPet: 'Synced Mini Pet Card',
      resetOn: 'Reset to Native',
      resetOff: 'Native Active',
      sceneHome: 'Home · Live Backdrop',
      sceneChat: 'Chat / Subpage · Subtle',
      sceneOff: 'Wallpaper Off',
      statusPrefix: 'Scene: ',
      ctxSpectrum: 'Context · ',
      applyBtn: '✦ Apply',
      savedBtn: '★ Saved',
      saveBtn: '☆ Save',
      copyBtn: 'Copy JSON',
      copiedToast: '📋 Theme JSON copied',
      savedToast: '★ Saved to custom library: ',
      undo: 'Undo',
      autoApplied: '✦ Auto-applied Agent theme "',
      applied: '✦ Applied theme "',
      promptInserted: '✨ /theme prompt inserted — describe your style and send!',
      promptCopied: '📋 /theme prompt copied — paste into chat and send!',
      tweakInserted: '🎨 Current theme JSON attached — describe tweaks and send!',
      tweakCopied: '📋 Tweak prompt & theme JSON copied!',
      modeLight: 'Light',
      modeDark: 'Dark',
      petTapTitle: 'Tap to switch Gemini-chan pose',
      fabTitle: 'Gemini-chan Elements & Agent /theme Settings',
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

  const ELEMENTS = Object.freeze({
    carbon: Object.freeze({
      key: 'carbon',
      id: 'gemini-carbon',
      label: 'Gemini · Carbon',
      shortLabel: 'Carbon',
      cnLabel: '碳 · Carbon',
      num: '06',
      symbol: 'C',
      name: 'CARBON',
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
        success: '#53B986',
        warning: '#DFB864',
        error: '#DE6E6A',
        sidebarStrong: '#191A1F',
        cardStrong: '#262830',
        borderStrong: '#C8D0E02E',
        cardBorderStrong: '#E2C07D44',
      }),
      palette: Object.freeze({
        brand: '#E2B767',
        accent: '#5A8DEE',
        secondary: '#9FB4E8',
        system: '#7BC4A8',
        spectrum: 'linear-gradient(105deg, #5a8dee, #8ea8e8 36%, #e2b767 74%, #f2d599)',
        rim: 'conic-gradient(from -45deg, #e2b767 0 24%, #5a8dee 34% 58%, #9fb4e8 68% 82%, #e2b767)',
        cardGlass: 'rgba(33, 35, 41, 0.84)',
        cardStrongGlass: 'rgba(38, 40, 48, 0.90)',
        sidebarGlass: 'rgba(28, 29, 34, 0.90)',
        codeGlass: 'rgba(22, 23, 28, 0.86)',
        popoverBg: 'rgba(25, 26, 31, 0.94)',
        mutedInk: '#8F95A6',
        spectrumStops: ['#5A8DEE', '#8EA8E8', '#E2B767', '#F2D599'],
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
      label: 'Gemini · Neon',
      shortLabel: 'Neon',
      cnLabel: '氖 · Neon',
      num: '10',
      symbol: 'Ne',
      name: 'NEON',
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
        success: '#56BD8E',
        warning: '#E6B966',
        error: '#E86F7D',
        sidebarStrong: '#181A23',
        cardStrong: '#262938',
        borderStrong: '#B89CF533',
        cardBorderStrong: '#EB7C8E4C',
      }),
      palette: Object.freeze({
        brand: '#FF626E',
        accent: '#EB7C8E',
        secondary: '#9B8AFF',
        system: '#E47EB8',
        spectrum: 'linear-gradient(105deg, #9b8aff, #e47eb8 38%, #ff626e 72%, #ffa86b)',
        rim: 'conic-gradient(from -45deg, #ff626e 0 26%, #ffa86b 34% 50%, #9b8aff 62% 84%, #ff626e)',
        cardGlass: 'rgba(32, 35, 48, 0.84)',
        cardStrongGlass: 'rgba(38, 41, 56, 0.90)',
        sidebarGlass: 'rgba(27, 29, 39, 0.90)',
        codeGlass: 'rgba(22, 24, 34, 0.88)',
        popoverBg: 'rgba(24, 26, 35, 0.94)',
        mutedInk: '#9799AE',
        spectrumStops: ['#9B8AFF', '#E47EB8', '#FF626E', '#FFA86B'],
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
      label: 'Gemini · Helium',
      shortLabel: 'Helium',
      cnLabel: '氦 · Helium',
      num: '02',
      symbol: 'He',
      name: 'HELIUM',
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
        success: '#1F8A62',
        warning: '#B87D14',
        error: '#C94A5A',
        sidebarStrong: '#BCC6D6',
        cardStrong: '#DEE4EE',
        borderStrong: '#355FA856',
        cardBorderStrong: '#355FA86C',
      }),
      palette: Object.freeze({
        brand: '#3B71DC',
        accent: '#3B71DC',
        secondary: '#D89B32',
        system: '#7E8CE0',
        spectrum: 'linear-gradient(105deg, #42b4e6, #3b71dc 42%, #8e9bf0 70%, #e4b457)',
        rim: 'conic-gradient(from -45deg, #3b71dc 0 28%, #42b4e6 38% 58%, #e4b457 68% 86%, #3b71dc)',
        cardGlass: 'rgba(216, 223, 233, 0.84)',
        cardStrongGlass: 'rgba(222, 228, 238, 0.92)',
        sidebarGlass: 'rgba(198, 207, 221, 0.90)',
        codeGlass: 'rgba(228, 234, 243, 0.90)',
        popoverBg: 'rgba(224, 231, 240, 0.95)',
        mutedInk: '#53607B',
        spectrumStops: ['#42B4E6', '#3B71DC', '#8E9BF0', '#E4B457'],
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
      label: 'Holiday · Christmas',
      shortLabel: 'Christmas',
      cnLabel: '圣诞 · Xmas',
      num: '25',
      symbol: 'Xm',
      name: 'NOEL',
      mass: '12.25',
      config: 'PINE · HOLLY · WARM GOLD',
      spectrumLabel: 'FESTIVE LIGHTS · DEC 25',
      mode: 'dark',
      seeds: Object.freeze({
        background: '#111D18',
        foreground: '#EAE4D7',
        primary: '#C9383E',
        primaryForeground: '#FFFFFF',
        sidebar: '#13221C',
        card: '#192B24',
        homeGlow: '#F4C44E20',
        border: '#F4C44E22',
        cardBorder: '#F4C44E30',
        success: '#3EB87B',
        warning: '#F4C44E',
        error: '#E05258',
        sidebarStrong: '#0F1B16',
        cardStrong: '#1F342B',
        borderStrong: '#F4C44E3A',
        cardBorderStrong: '#F4C44E52',
      }),
      palette: Object.freeze({
        brand: '#F4C44E',
        accent: '#D94348',
        secondary: '#3EB87B',
        system: '#F4C44E',
        spectrum: 'linear-gradient(105deg, #2d8a5e, #f4c44e 46%, #d94348 80%, #ffdf8e)',
        rim: 'conic-gradient(from -45deg, #f4c44e 0 28%, #d94348 36% 62%, #2d8a5e 72% 88%, #f4c44e)',
        cardGlass: 'rgba(25, 43, 36, 0.86)',
        cardStrongGlass: 'rgba(31, 52, 43, 0.92)',
        sidebarGlass: 'rgba(18, 33, 27, 0.92)',
        codeGlass: 'rgba(15, 28, 23, 0.88)',
        popoverBg: 'rgba(17, 30, 24, 0.95)',
        mutedInk: '#A8B7AE',
        spectrumStops: ['#2D8A5E', '#F4C44E', '#D94348', '#FFDF8E'],
      }),
      wallpapers: Object.freeze({
        preset: 'none',
        bgEffect: 'christmas',
        chatEffect: 'christmas',
        home: '',
        chat: '',
        chatColumn: '',
        homeOpacity: 0.96,
        chatOpacity: 0.9,
        chatColumnOpacity: 0.85,
      }),
    }),
  });

  const ELEMENT_ORDER = ['carbon', 'neon', 'helium', 'christmas'];

  // ============================================================================
  // 2. Trusted-Types Safe DOM & Settings Helpers
  // ============================================================================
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

  function clamp(v, lo, hi) {
    return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo;
  }

  function loadSettings() {
    const edgeDefaults =
      typeof window.__AGY_ELEMENTS_EDGE_DEFAULTS__ === 'object' && window.__AGY_ELEMENTS_EDGE_DEFAULTS__
        ? window.__AGY_ELEMENTS_EDGE_DEFAULTS__
        : null;
    const base = Object.assign({}, DEFAULT_SETTINGS, edgeDefaults || {});
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          Object.assign(base, parsed);
        }
      }
    } catch (_) {}
    if (base.theme !== 'off' && !ELEMENTS[base.theme] && !String(base.theme || '').startsWith('custom:')) {
      base.theme = 'carbon';
    }
    if (!['auto', 'home', 'chat', 'off'].includes(base.wallpaperMode)) base.wallpaperMode = 'auto';
    base.wallpaperOpacity = clamp(Number(base.wallpaperOpacity), 0.35, 1.0);
    return base;
  }

  function saveSettings(settings) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (_) {}
  }

  function getAssetBase() {
    if (typeof window.__AGY_THEME_ASSET_BASE__ === 'string' && window.__AGY_THEME_ASSET_BASE__) {
      return window.__AGY_THEME_ASSET_BASE__.replace(/\/+$/, '');
    }
    return FALLBACK_ASSET_BASE;
  }

  function getCatgirlSheetUrl() {
    if (typeof window.__AGY_CATGIRL_SHEET_URL__ === 'string' && window.__AGY_CATGIRL_SHEET_URL__) {
      return window.__AGY_CATGIRL_SHEET_URL__;
    }
    return FALLBACK_CATGIRL_SHEET_URL;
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
  // 3. CSP-Safe SVG Blob Cache (CORS fetch + immutable memory cache + fallback)
  // ============================================================================
  const svgBlobUrlCache = new Map();
  const svgPendingMap = new Map();

  function loadSvgAssetUrl(filename) {
    if (!filename) return Promise.resolve('');
    if (svgBlobUrlCache.has(filename)) {
      return Promise.resolve(svgBlobUrlCache.get(filename));
    }
    if (svgPendingMap.has(filename)) {
      return svgPendingMap.get(filename);
    }

    const primaryUrl = getAssetBase() + '/' + filename;
    const fallbackUrl = FALLBACK_ASSET_BASE + '/' + filename;

    const fetchAsBlobUrl = (url) =>
      window
        .fetch(url, { mode: 'cors', credentials: 'omit' })
        .then((res) => {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then((svgText) => {
          if (!svgText || svgText.indexOf('<svg') === -1) throw new Error('Invalid SVG');
          const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
          return URL.createObjectURL(blob);
        });

    const p = fetchAsBlobUrl(primaryUrl)
      .catch(() => (primaryUrl !== fallbackUrl ? fetchAsBlobUrl(fallbackUrl) : Promise.reject(new Error('No fallback'))))
      .catch(() => primaryUrl)
      .then((resolved) => {
        svgBlobUrlCache.set(filename, resolved);
        svgPendingMap.delete(filename);
        return resolved;
      });

    svgPendingMap.set(filename, p);
    return p;
  }

  // ============================================================================
  // 4. Scene Detection (Home / New Chat vs Active Coding Conversation)
  //    + Live Context Usage Reader (read-only)
  // ============================================================================
  const CHAT_MESSAGE_SELECTOR = [
    '[data-testid="user-message"]',
    '[data-testid="user-message-bubble"]',
    '[data-testid="user-message-content"]',
    '[data-testid="agent-response"]',
    '[data-testid="planner-response-text"]',
    '[data-testid="live-user-turn"]',
    '[data-testid="live-agent-turn"]',
    '[data-testid="teammate-message-bubble"]',
    '[data-testid="tool-group-collapsible"]',
    '[data-testid="thinking-collapsible-trigger"]',
    '[data-testid="worked-for-collapsible"]',
  ].join(', ');

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 4 && rect.height > 4;
  }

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

  function detectScene() {
    if (isNonHomeSubpage()) return 'chat';
    const msgs = document.querySelectorAll(CHAT_MESSAGE_SELECTOR);
    for (let i = 0; i < msgs.length; i++) {
      if (isElementVisible(msgs[i])) return 'chat';
    }
    const turnContainer = document.querySelector(
      '[data-testid="turn-cards-container"], [data-testid="session-chat-messages"]'
    );
    if (turnContainer && turnContainer.children && turnContainer.children.length > 0) {
      const textLen = (turnContainer.textContent || '').trim().length;
      if (textLen > 24 && isElementVisible(turnContainer)) return 'chat';
    }
    if (isNavListOccupyingViewport()) return 'chat';
    return 'home';
  }

  function detectAgentBusy() {
    return Boolean(
      document.querySelector(
        '[data-testid="input-cancel-button"], [data-testid="stop-button"], [data-testid="status-loading-spinner"], [data-testid="status-task-running"]'
      )
    );
  }

  function readContextPercent() {
    const btn = document.querySelector('[data-testid="context-usage-indicator"]');
    if (btn) {
      const label = btn.getAttribute('aria-label') || btn.getAttribute('title') || '';
      const pctMatch = label.match(/(\d+(?:\.\d+)?)\s*%/);
      if (pctMatch) {
        return {
          percent: Math.round(clamp(Number.parseFloat(pctMatch[1]), 0, 100)),
          detail: label.slice(0, 48),
        };
      }
      const circles = btn.querySelectorAll('svg circle');
      for (let i = circles.length - 1; i >= 0; i--) {
        const c = circles[i];
        const da = Number.parseFloat(c.getAttribute('stroke-dasharray') || '');
        const doff = Number.parseFloat(c.getAttribute('stroke-dashoffset') || '');
        if (Number.isFinite(da) && da > 0 && Number.isFinite(doff)) {
          const frac = clamp(1 - doff / da, 0, 1);
          return { percent: Math.round(frac * 100), detail: 'Live SVG Ring' };
        }
      }
    }
    // Lightweight DOM fallback
    const msgs = document.querySelectorAll(CHAT_MESSAGE_SELECTOR);
    if (msgs.length === 0) return { percent: 0, detail: 'New Session' };
    let chars = 0;
    for (let i = 0; i < msgs.length; i++) chars += (msgs[i].textContent || '').length;
    const estTokens = Math.round(chars / 3.4) + msgs.length * 140;
    const pct = Math.round(clamp(estTokens / 128000, 0.02, 1) * 100);
    return { percent: pct, detail: '~' + (estTokens >= 1000 ? (estTokens / 1000).toFixed(1) + 'k' : estTokens) + ' tok' };
  }

  // ============================================================================
  // 4B. v4.1 Agent /theme Protocol, Custom Theme Library & Procedural Wallpapers
  //     Strictly whitelisted colors/numbers only — zero raw CSS/JS/HTML injection
  // ============================================================================
  const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
  const RGB_COLOR_RE = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/;
  const VALID_BG_EFFECTS = new Set(['none', 'orbitals', 'aurora', 'starfield', 'rain', 'sakura', 'bubbles', 'christmas']);
  const VALID_PRESETS = new Set(['none', 'carbon', 'neon', 'helium', 'christmas']);
  const VALID_PARTICLES = new Set(['auto', 'snow', 'carbon', 'neon', 'helium', 'sakura', 'christmas']);

  function safeColor(v, fallback) {
    if (typeof v !== 'string') return fallback;
    const t = v.trim();
    return HEX_COLOR_RE.test(t) || RGB_COLOR_RE.test(t) ? t : fallback;
  }

  function colorToRgba(color, alpha) {
    const a = clamp(Number(alpha), 0, 1).toFixed(3);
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

  function safeShortText(v, maxLen, fallback) {
    if (typeof v !== 'string') return fallback;
    const cleaned = v.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
    return cleaned || fallback;
  }

  function slugifyThemeId(v) {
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
    const basePreset = mode === 'light' ? ELEMENTS.helium : ELEMENTS.carbon;
    const rawSeeds = obj.seeds && typeof obj.seeds === 'object' ? obj.seeds : {};
    const rawPal = obj.palette && typeof obj.palette === 'object' ? obj.palette : {};
    const rawWp = obj.wallpaper && typeof obj.wallpaper === 'object' ? obj.wallpaper : {};
    const rawCard = obj.elementCard && typeof obj.elementCard === 'object' ? obj.elementCard : {};

    const bg = safeColor(rawSeeds.background, basePreset.seeds.background);
    const fg = safeColor(rawSeeds.foreground, basePreset.seeds.foreground);
    const primary = safeColor(rawSeeds.primary, basePreset.seeds.primary);
    const primaryFg = safeColor(rawSeeds.primaryForeground, '#FFFFFF');
    const sidebar = safeColor(rawSeeds.sidebar, bg);
    const card = safeColor(rawSeeds.card, basePreset.seeds.card);
    const brand = safeColor(rawPal.brand, primary);
    const accent = safeColor(rawPal.accent, primary);
    const secondary = safeColor(rawPal.secondary, accent);

    let stops = Array.isArray(rawPal.spectrum)
      ? rawPal.spectrum.map((c) => safeColor(c, '')).filter(Boolean).slice(0, 5)
      : [];
    if (stops.length < 2) stops = [accent, brand, secondary !== accent ? secondary : primary];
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
    const wpOpacity = clamp(Number.isFinite(Number(rawWp.opacity)) ? Number(rawWp.opacity) : 0.92, 0.35, 1.0);
    const particles = VALID_PARTICLES.has(obj.particles) ? obj.particles : 'auto';

    const slug = slugifyThemeId(obj.id || obj.label);
    const key = 'custom:' + slug;
    const label = safeShortText(obj.label || obj.name, 28, slug);
    const sym = safeShortText(rawCard.symbol, 4, label.slice(0, 2).toUpperCase());
    const num = safeShortText(rawCard.num, 4, 'AI');
    const name = safeShortText(rawCard.name, 16, label.toUpperCase());
    const mass = safeShortText(rawCard.mass, 10, 'v4.0');
    const config = safeShortText(rawCard.config, 32, 'AGENT · ' + bgEffect.toUpperCase());
    const spectrumLabel = safeShortText(rawCard.spectrumLabel, 34, 'CUSTOM THEME · ' + mode.toUpperCase());

    const presetWp = preset !== 'none' && ELEMENTS[preset] ? ELEMENTS[preset].wallpapers : null;

    const normalized = {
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
        homeGlow: safeColor(rawSeeds.homeGlow, colorToRgba(brand, 0.16)),
        border: safeColor(rawSeeds.border, colorToRgba(fg, mode === 'light' ? 0.22 : 0.14)),
        cardBorder: safeColor(rawSeeds.cardBorder, colorToRgba(brand, 0.26)),
        success: safeColor(rawSeeds.success, basePreset.seeds.success),
        warning: safeColor(rawSeeds.warning, basePreset.seeds.warning),
        error: safeColor(rawSeeds.error, basePreset.seeds.error),
        sidebarStrong: safeColor(rawSeeds.sidebarStrong, sidebar),
        cardStrong: safeColor(rawSeeds.cardStrong, card),
        borderStrong: safeColor(rawSeeds.borderStrong, colorToRgba(fg, mode === 'light' ? 0.34 : 0.24)),
        cardBorderStrong: safeColor(rawSeeds.cardBorderStrong, colorToRgba(brand, 0.44)),
      },
      palette: {
        brand,
        accent,
        secondary,
        system: safeColor(rawPal.system, basePreset.palette.system),
        spectrum: spectrumCss,
        rim: 'conic-gradient(from -45deg, ' + stops.join(', ') + ', ' + stops[0] + ')',
        cardGlass: colorToRgba(card, mode === 'light' ? 0.85 : 0.84),
        cardStrongGlass: colorToRgba(safeColor(rawSeeds.cardStrong, card), mode === 'light' ? 0.92 : 0.90),
        sidebarGlass: colorToRgba(sidebar, 0.90),
        codeGlass: colorToRgba(bg, mode === 'light' ? 0.90 : 0.88),
        popoverBg: colorToRgba(sidebar, 0.95),
        mutedInk: colorToRgba(fg, 0.68),
        spectrumStops: stops,
        sparkleColors: stops.slice(0, 4),
        bubbleBg: colorToRgba(card, 0.94),
        bubbleBorder: colorToRgba(brand, 0.56),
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
            homeGlow: safeColor(rawSeeds.homeGlow, colorToRgba(brand, 0.16)),
            border: safeColor(rawSeeds.border, colorToRgba(fg, mode === 'light' ? 0.22 : 0.14)),
            cardBorder: safeColor(rawSeeds.cardBorder, colorToRgba(brand, 0.26)),
            cardBorderStrong: safeColor(rawSeeds.cardBorderStrong, colorToRgba(brand, 0.44)),
          },
          palette: { brand, accent, spectrum: stops },
          wallpaper: { preset, bgEffect, chatEffect, opacity: wpOpacity },
          particles,
        },
        null,
        2
      ),
    };
    return normalized;
  }

  function loadCustomThemeMap() {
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

  function persistCustomThemeMap(map) {
    try {
      const list = Object.keys(map)
        .slice(-16)
        .map((k) => JSON.parse(map[k].rawJson));
      window.localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function buildAgentThemePrompt(activeThemeObj, isEdit, lang) {
    const isEn = lang === 'en';
    if (isEdit && activeThemeObj) {
      const baseJson = activeThemeObj.rawJson || JSON.stringify(
        {
          $agyTheme: 1,
          id: activeThemeObj.key + '-remix',
          label: activeThemeObj.label + ' Remix',
          mode: activeThemeObj.mode,
          elementCard: {
            num: activeThemeObj.num,
            symbol: activeThemeObj.symbol,
            name: activeThemeObj.name,
            mass: activeThemeObj.mass,
            config: activeThemeObj.config,
            spectrumLabel: activeThemeObj.spectrumLabel,
          },
          seeds: activeThemeObj.seeds,
          palette: {
            brand: activeThemeObj.palette.brand,
            accent: activeThemeObj.palette.accent,
            spectrum: activeThemeObj.palette.spectrumStops || [activeThemeObj.palette.accent, activeThemeObj.palette.brand],
          },
          wallpaper: {
            preset: ELEMENTS[activeThemeObj.key] && ELEMENTS[activeThemeObj.key].wallpapers.home ? activeThemeObj.key : 'none',
            bgEffect: activeThemeObj.wallpapers.bgEffect || 'aurora',
            chatEffect: activeThemeObj.wallpapers.chatEffect || 'orbitals',
            opacity: 0.92,
          },
          particles: activeThemeObj.key === 'christmas' ? 'christmas' : 'auto',
        },
        null,
        2
      );
      if (isEn) {
        return (
          'Please tweak my current Antigravity theme (keep "$agyTheme": 1 inside a ```json block so my client auto-applies it).\n' +
          'Changes I want: [describe your tweaks here, e.g., deeper emerald night, warmer gold lights]\n\n' +
          'Current theme JSON:\n```json\n' +
          baseJson +
          '\n```'
        );
      }
      return (
        '请帮我微调当前 Antigravity 主题（保持 JSON 代码块里 "$agyTheme": 1 格式，修改后我的客户端会自动投用）。\n' +
        '我想要调整的方向：【在这里输入你的想法，例如：背景再偏深紫一点，极光改青金色】\n\n' +
        '当前主题 JSON：\n```json\n' +
        baseJson +
        '\n```'
      );
    }
    if (isEn) {
      return (
        'Please design an Antigravity live theme in this style: [describe your style, e.g. Cyber Rain / Matcha Light / Nordic Christmas].\n' +
        'Output a ```json code block containing "$agyTheme": 1 and my extension will auto-apply it:\n' +
        '```json\n' +
        '{\n' +
        '  "$agyTheme": 1,\n' +
        '  "id": "deep-aurora",\n' +
        '  "label": "Deep Aurora",\n' +
        '  "mode": "dark",\n' +
        '  "elementCard": { "num": "79", "symbol": "Au", "name": "AURORA", "config": "POLAR · 557.7 nm", "spectrumLabel": "EMISSION · 428–630 nm" },\n' +
        '  "seeds": { "background": "#0E1525", "foreground": "#D6E2F5", "primary": "#2DD4BF", "sidebar": "#10182B", "card": "#162238", "cardBorder": "#2DD4BF33", "cardBorderStrong": "#2DD4BF55" },\n' +
        '  "palette": { "brand": "#2DD4BF", "accent": "#38BDF8", "spectrum": ["#2DD4BF", "#38BDF8", "#818CF8", "#C084FC"] },\n' +
        '  "wallpaper": { "preset": "none", "bgEffect": "aurora", "chatEffect": "orbitals", "opacity": 0.92 },\n' +
        '  "particles": "auto"\n' +
        '}\n' +
        '```\n' +
        'Supported bgEffect / chatEffect: none | orbitals | aurora | starfield | rain | sakura | bubbles | christmas.'
      );
    }
    return (
      '请为我设计一套 Antigravity 动态主题，风格是：【在这里输入风格，例如：赛博雨夜 / 京都抹茶浅色 / 北欧圣诞】。\n' +
      '请直接输出一个 ```json 代码块（包含 "$agyTheme": 1），我的插件检测到后会自动渲染并投用：\n' +
      '```json\n' +
      '{\n' +
      '  "$agyTheme": 1,\n' +
      '  "id": "deep-aurora",\n' +
      '  "label": "深海极光",\n' +
      '  "mode": "dark",\n' +
      '  "elementCard": { "num": "79", "symbol": "Au", "name": "AURORA", "config": "POLAR · 557.7 nm", "spectrumLabel": "EMISSION · 428–630 nm" },\n' +
      '  "seeds": { "background": "#0E1525", "foreground": "#D6E2F5", "primary": "#2DD4BF", "sidebar": "#10182B", "card": "#162238", "cardBorder": "#2DD4BF33", "cardBorderStrong": "#2DD4BF55" },\n' +
      '  "palette": { "brand": "#2DD4BF", "accent": "#38BDF8", "spectrum": ["#2DD4BF", "#38BDF8", "#818CF8", "#C084FC"] },\n' +
      '  "wallpaper": { "preset": "none", "bgEffect": "aurora", "chatEffect": "orbitals", "opacity": 0.92 },\n' +
      '  "particles": "auto"\n' +
      '}\n' +
      '```\n' +
      '说明：bgEffect / chatEffect 支持 none | orbitals | aurora | starfield | rain | sakura | bubbles | christmas；preset 可选 none | carbon | neon | helium | christmas。'
    );
  }

  function insertPromptIntoComposer(text) {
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

  function createProceduralBackdropRenderer(canvasEl) {
    let rafId = 0;
    let timerId = null;
    let running = false;
    let activeEffect = 'none';
    let activeTheme = null;
    let isChatScene = false;
    let opacityMul = 1;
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
      const stops = (activeTheme.palette && activeTheme.palette.spectrumStops) || ['#5A8DEE', '#E2B767'];
      const intensity = (isChatScene ? 0.36 : 0.92) * opacityMul;
      ctx.save();
      ctx.globalAlpha = clamp(intensity, 0.08, 1);

      if (activeEffect === 'aurora') {
        for (let band = 0; band < 3; band++) {
          const col = stops[band % stops.length];
          const baseY = h * (0.18 + band * 0.16);
          const grad = ctx.createLinearGradient(0, baseY - 120, 0, baseY + 180);
          grad.addColorStop(0, colorToRgba(col, 0));
          grad.addColorStop(0.45, colorToRgba(col, isChatScene ? 0.16 : 0.28));
          grad.addColorStop(1, colorToRgba(col, 0));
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
        rg.addColorStop(0, colorToRgba(stops[0], 0.24));
        rg.addColorStop(0.5, colorToRgba(stops[1 % stops.length], 0.08));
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
          ctx.strokeStyle = colorToRgba(stops[k % stops.length], 0.36);
          ctx.lineWidth = k === 1 ? 1.4 : 1.0;
          if (k === 1) ctx.setLineDash([6, 10]);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          const ang = t * (0.48 - k * 0.1) * (k % 2 === 0 ? 1 : -1) + k * 2.1;
          const ex = Math.cos(ang) * rx;
          const ey = Math.sin(ang) * ry;
          ctx.fillStyle = stops[k % stops.length];
          ctx.beginPath();
          ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeEffect === 'starfield') {
        for (let i = 0; i < seeds.length; i++) {
          const s = seeds[i];
          const py = ((s.y - t * s.sp * 0.04) % 1 + 1) % 1 * h;
          const px = s.x * w + Math.sin(t * 0.5 + s.ph) * 10;
          const blink = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.4 + s.ph), 3);
          const sz = s.r * (1.2 + blink * 1.4);
          ctx.globalAlpha = clamp(intensity * blink, 0.05, 1);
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
          ctx.strokeStyle = colorToRgba(stops[i % stops.length], 0.42);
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
          ctx.fillStyle = colorToRgba(stops[i % stops.length], 0.65);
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
          const py = ((s.y - t * s.sp * 0.08) % 1.1 + 1.1) % 1.1 * h - 20;
          const px = s.x * w + Math.sin(t * 0.9 + s.ph) * 14;
          const br = 5 + s.r * 4.5;
          const col = stops[i % stops.length];
          ctx.fillStyle = colorToRgba(col, 0.14);
          ctx.strokeStyle = colorToRgba(col, 0.44);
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
        const aurora = ctx.createRadialGradient(w * 0.55, h * 0.16, 10, w * 0.55, h * 0.26, Math.max(w, h) * 0.55);
        aurora.addColorStop(0, 'rgba(244,196,78,0.16)');
        aurora.addColorStop(0.42, 'rgba(45,138,94,0.14)');
        aurora.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aurora;
        ctx.fillRect(0, 0, w, h);

        // Top swaying festive fairy-light garland
        const lightColors = ['#F4C44E', '#E05258', '#3EB87B', '#FFF0B8'];
        const count = Math.max(8, Math.min(20, Math.round(w / 62)));
        ctx.strokeStyle = 'rgba(244,196,78,0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i <= count; i++) {
          const lx = (i / count) * w;
          const sag = Math.sin((i / count) * Math.PI) * 18 + Math.sin(t * 0.8 + i * 0.7) * 2.2;
          const ly = 8 + sag;
          if (i === 0) ctx.moveTo(lx, ly);
          else ctx.lineTo(lx, ly);
        }
        ctx.stroke();

        for (let i = 1; i < count; i++) {
          const lx = (i / count) * w;
          const sag = Math.sin((i / count) * Math.PI) * 18 + Math.sin(t * 0.8 + i * 0.7) * 2.2;
          const ly = 11 + sag;
          const twinkle = 0.52 + 0.48 * Math.sin(t * 2.1 + i * 1.4);
          const col = lightColors[i % lightColors.length];
          const lg = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, 12);
          lg.addColorStop(0, colorToRgba(col, 0.75 * twinkle));
          lg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(lx, ly, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(lx, ly, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Gentle falling snow & 4-point warm gold Bethlehem stars
        for (let i = 0; i < 40; i++) {
          const s = seeds[i];
          const py = ((s.y + t * s.sp * 0.085) % 1.08 - 0.04) * h;
          const px = s.x * w + Math.sin(t * 0.9 + s.ph) * 14;
          if (i % 7 === 0) {
            const blink = 0.45 + 0.55 * Math.sin(t * 2.2 + s.ph);
            const sz = 3.2 + s.r * 1.2;
            ctx.fillStyle = colorToRgba('#F4C44E', 0.78 * blink);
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
          } else {
            ctx.fillStyle = 'rgba(255,250,240,0.68)';
            ctx.beginPath();
            ctx.arc(px, py, 1.0 + s.r * 0.55, 0, Math.PI * 2);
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
      configure(themeObj, effectName, chatMode, opMul, reducedMotion) {
        activeTheme = themeObj;
        activeEffect = effectName || 'none';
        isChatScene = Boolean(chatMode);
        opacityMul = clamp(Number(opMul) || 1, 0.35, 1.0);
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

  // ============================================================================
  // 5. Global Styles (Theme Tokens + Wallpaper Stage + HUD + Popover)
  // ============================================================================
  function injectStyles() {
    if (document.getElementById('agy-el-styles')) return;
    const css = [
      '/* === Gemini-chan Elements Backdrop Stage === */',
      '#agy-el-backdrop {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: -1;',
      '  pointer-events: none;',
      '  overflow: hidden;',
      '  background-color: var(--agy-el-bg, #1B1C20);',
      '  transition: background-color 320ms ease;',
      '}',
      '#agy-el-backdrop[data-hidden="true"] {',
      '  display: none !important;',
      '}',
      '.agy-el-glow {',
      '  position: absolute;',
      '  inset: 0;',
      '  pointer-events: none;',
      '  background: radial-gradient(ellipse 72% 52% at 62% 18%, var(--agy-el-home-glow, transparent), transparent 74%);',
      '  transition: opacity 420ms ease;',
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
      '  user-select: none;',
      '  -webkit-user-drag: none;',
      '}',
      '/* Narrow portrait framing: keep Gemini-chan & catalyst centered on iPhone screens with zero right-edge gap */',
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

      '/* === Mobile Portrait Periodic Table Micro-HUD (placed safely below top app navbar) === */',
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
      '  opacity: 0;',
      '  transition: opacity 360ms ease;',
      '}',
      '#agy-el-mobile-hud[data-show="true"] {',
      '  display: flex;',
      '  opacity: 0.9;',
      '}',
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
      ':root[data-agy-element-mode="light"] .agy-el-hud-tile {',
      '  background: rgba(255, 255, 255, 0.36);',
      '}',
      '.agy-el-hud-num {',
      '  position: absolute;',
      '  top: 2px;',
      '  left: 4px;',
      '  font-size: 8px;',
      '  opacity: 0.72;',
      '}',
      '.agy-el-hud-sym {',
      '  font-size: 16px;',
      '  font-weight: 700;',
      '  margin-top: 4px;',
      '}',
      '.agy-el-hud-mass {',
      '  font-size: 7.5px;',
      '  opacity: 0.65;',
      '}',
      '.agy-el-hud-meta {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 3px;',
      '  min-width: 112px;',
      '}',
      '.agy-el-hud-cfg {',
      '  font-size: 9px;',
      '  letter-spacing: 0.4px;',
      '  opacity: 0.85;',
      '}',
      '.agy-el-hud-spec {',
      '  height: 4px;',
      '  border-radius: 999px;',
      '  background: var(--agy-el-spectrum);',
      '  opacity: 0.9;',
      '}',
      '.agy-el-hud-sub {',
      '  font-size: 7.5px;',
      '  letter-spacing: 0.6px;',
      '  opacity: 0.62;',
      '}',

      '/* === Host UI Surface Harmonization (safe non-destructive scoping; never overrides host CSS vars or body child positioning) === */',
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
      '  color: var(--agy-el-fg);',
      '  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14), inset 0 1px 0 var(--agy-el-border) !important;',
      '  outline: none !important;',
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
      '  backdrop-filter: blur(12px);',
      '  -webkit-backdrop-filter: blur(12px);',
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
      ':root[data-agy-element-ui="1"] ::-webkit-scrollbar {',
      '  width: 6px;',
      '  height: 6px;',
      '}',
      ':root[data-agy-element-ui="1"] ::-webkit-scrollbar-track {',
      '  background: transparent;',
      '}',
      ':root[data-agy-element-ui="1"] ::-webkit-scrollbar-thumb {',
      '  background: var(--agy-el-card-border-strong);',
      '  border-radius: 999px;',
      '}',
      ':root[data-agy-element-ui="1"] ::-webkit-scrollbar-thumb:hover {',
      '  background: var(--agy-el-brand);',
      '}',
      ':root[data-agy-element-ui="1"] ::selection {',
      '  background: color-mix(in srgb, var(--agy-el-brand) 34%, transparent);',
      '}',
      ':root[data-agy-element-ui="1"] main,',
      ':root[data-agy-element-ui="1"] .surface-composer,',
      ':root[data-agy-element-ui="1"] .surface-composer-card,',
      ':root[data-agy-element-ui="1"] [data-testid="user-message-bubble"],',
      ':root[data-agy-element-ui="1"] [data-testid="agent-response"],',
      ':root[data-agy-element-ui="1"] [data-testid="planner-response-text"] {',
      '  color: var(--agy-el-fg);',
      '}',
      '/* Synced Context Usage Ring Accent */',
      ':root[data-agy-element-ctx="1"] [data-testid="context-usage-indicator"] svg circle:last-of-type {',
      '  stroke: var(--agy-el-brand) !important;',
      '  transition: stroke 260ms ease;',
      '}',

      '/* === Floating Element Trigger Pill === */',
      '#agy-el-fab {',
      '  position: fixed;',
      '  right: calc(14px + env(safe-area-inset-right, 0px));',
      '  bottom: calc(14px + env(safe-area-inset-bottom, 0px));',
      '  z-index: 2147482900;',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 5px 10px 5px 8px;',
      '  border-radius: 999px;',
      '  border: 1px solid var(--agy-el-card-border-strong, rgba(148, 163, 184, 0.35));',
      '  background: var(--agy-el-popover-bg, rgba(24, 26, 34, 0.88));',
      '  color: var(--agy-el-fg, #e5e7eb);',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;',
      '  font-size: 11px;',
      '  font-weight: 600;',
      '  letter-spacing: 0.4px;',
      '  cursor: pointer;',
      '  opacity: 0.72;',
      '  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);',
      '  backdrop-filter: blur(14px);',
      '  -webkit-backdrop-filter: blur(14px);',
      '  transition: opacity 160ms ease, transform 160ms ease, border-color 220ms ease;',
      '  -webkit-tap-highlight-color: transparent;',
      '}',
      '#agy-el-fab:hover, #agy-el-fab[data-open="true"] {',
      '  opacity: 1;',
      '  transform: translateY(-1px);',
      '}',
      '.agy-el-fab-dot {',
      '  width: 9px;',
      '  height: 9px;',
      '  border-radius: 50%;',
      '  background: var(--agy-el-spectrum, linear-gradient(135deg, #5a8dee, #e2b767));',
      '  box-shadow: 0 0 8px var(--agy-el-brand, #e2b767);',
      '  flex-shrink: 0;',
      '}',

      '/* === Optional Synced Mini Pet Floating Card === */',
      '#agy-el-minipet {',
      '  position: fixed;',
      '  right: calc(14px + env(safe-area-inset-right, 0px));',
      '  bottom: calc(52px + env(safe-area-inset-bottom, 0px));',
      '  z-index: 2147482890;',
      '  width: 158px;',
      '  border-radius: 14px;',
      '  padding: 9px 10px;',
      '  background: var(--agy-el-popover-bg, rgba(24, 26, 35, 0.92));',
      '  border: 1px solid var(--agy-el-card-border-strong, rgba(226, 192, 125, 0.35));',
      '  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.32);',
      '  backdrop-filter: blur(16px);',
      '  -webkit-backdrop-filter: blur(16px);',
      '  color: var(--agy-el-fg, #e5e7eb);',
      '  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;',
      '  display: none;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '}',
      '#agy-el-minipet[data-show="true"] { display: flex; }',
      '.agy-el-pet-stage {',
      '  height: 82px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--agy-el-card-border, rgba(255,255,255,0.1));',
      '  background: radial-gradient(circle at 50% 62%, var(--agy-el-home-glow, rgba(226,192,125,0.14)), transparent 75%);',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  position: relative;',
      '  overflow: hidden;',
      '  cursor: pointer;',
      '}',
      '.agy-el-pet-sprite {',
      '  width: 68px;',
      '  height: 68px;',
      '  background-repeat: no-repeat;',
      '  background-size: 408px 68px;',
      '  background-position: 0 0;',
      '  animation: agy-el-pet-float 3.2s ease-in-out infinite;',
      '  filter: drop-shadow(0 4px 10px rgba(0,0,0,0.28));',
      '}',
      '@keyframes agy-el-pet-float {',
      '  0%, 100% { transform: translateY(0px); }',
      '  50% { transform: translateY(-4px); }',
      '}',
      '.agy-el-pet-status {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  font-size: 10.5px;',
      '  color: var(--agy-el-muted, #9aa0b4);',
      '}',
      '.agy-el-pet-bar {',
      '  height: 4px;',
      '  border-radius: 999px;',
      '  background: rgba(148, 163, 184, 0.22);',
      '  overflow: hidden;',
      '}',
      '.agy-el-pet-bar-fill {',
      '  height: 100%;',
      '  border-radius: 999px;',
      '  background: var(--agy-el-spectrum);',
      '  transition: width 260ms ease;',
      '}',

      '/* === Theme Switcher Popover === */',
      '.agy-el-popover {',
      '  position: fixed;',
      '  right: calc(14px + env(safe-area-inset-right, 0px));',
      '  bottom: calc(52px + env(safe-area-inset-bottom, 0px));',
      '  z-index: 2147483050;',
      '  width: 296px;',
      '  max-width: calc(100vw - 24px);',
      '  max-height: 78vh;',
      '  overflow-y: auto;',
      '  -webkit-overflow-scrolling: touch;',
      '  border-radius: 16px;',
      '  padding: 13px 14px;',
      '  background: var(--agy-el-popover-bg, rgba(24, 26, 34, 0.94));',
      '  border: 1px solid var(--agy-el-card-border-strong, rgba(148, 163, 184, 0.28));',
      '  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.42);',
      '  backdrop-filter: blur(20px);',
      '  -webkit-backdrop-filter: blur(20px);',
      '  color: var(--agy-el-fg, #e5e7eb);',
      '  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Google Sans Text", system-ui, sans-serif;',
      '  font-size: 12.5px;',
      '  line-height: 1.4;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '}',
      '.agy-el-popover[data-sheet="true"] {',
      '  left: 10px;',
      '  right: 10px;',
      '  bottom: calc(12px + env(safe-area-inset-bottom, 0px));',
      '  width: auto;',
      '  max-width: none;',
      '  border-radius: 18px;',
      '  padding: 14px 16px;',
      '}',
      '.agy-el-pop-hd {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  margin-bottom: 8px;',
      '  font-weight: 600;',
      '  font-size: 13px;',
      '}',
      '.agy-el-lang-btn {',
      '  padding: 2px 7px;',
      '  border-radius: 999px;',
      '  border: 1px solid var(--agy-el-border-strong, rgba(148, 163, 184, 0.34));',
      '  background: rgba(148, 163, 184, 0.12);',
      '  color: inherit;',
      '  font-size: 10.5px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '}',
      '.agy-el-tabs {',
      '  display: grid;',
      '  grid-template-columns: repeat(2, 1fr);',
      '  gap: 5px;',
      '  margin: 0 0 8px;',
      '  padding: 3px;',
      '  border-radius: 10px;',
      '  background: rgba(148, 163, 184, 0.12);',
      '}',
      '.agy-el-tab {',
      '  padding: 5px 6px;',
      '  border-radius: 7px;',
      '  border: 1px solid transparent;',
      '  background: transparent;',
      '  color: inherit;',
      '  font-size: 11.5px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  opacity: 0.78;',
      '}',
      '.agy-el-tab[data-active="true"] {',
      '  opacity: 1;',
      '  border-color: var(--agy-el-brand, #5a8dee);',
      '  background: color-mix(in srgb, var(--agy-el-brand, #5a8dee) 22%, transparent);',
      '}',
      '.agy-el-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(2, 1fr);',
      '  gap: 6px;',
      '  margin-bottom: 8px;',
      '}',
      '.agy-el-tile-btn {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: flex-start;',
      '  padding: 8px 8px 7px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--agy-el-border-strong, rgba(148, 163, 184, 0.26));',
      '  background: rgba(148, 163, 184, 0.08);',
      '  color: inherit;',
      '  cursor: pointer;',
      '  text-align: left;',
      '  transition: transform 120ms ease, border-color 160ms ease, background-color 160ms ease;',
      '  position: relative;',
      '  overflow: hidden;',
      '}',
      '.agy-el-tile-btn[data-active="true"] {',
      '  border-color: var(--tile-accent, #e2b767);',
      '  background: color-mix(in srgb, var(--tile-accent, #e2b767) 16%, transparent);',
      '  box-shadow: 0 0 0 1px var(--tile-accent, #e2b767);',
      '}',
      '.agy-el-tile-btn:active { transform: scale(0.97); }',
      '.agy-el-tile-num { font-family: ui-monospace, monospace; font-size: 9px; opacity: 0.68; }',
      '.agy-el-tile-sym { font-family: ui-monospace, monospace; font-size: 18px; font-weight: 700; line-height: 1.1; margin: 2px 0; }',
      '.agy-el-tile-name { font-size: 10px; opacity: 0.85; }',
      '.agy-el-tile-bar { width: 100%; height: 3px; border-radius: 99px; margin-top: 5px; }',
      '.agy-el-status-box {',
      '  padding: 7px 9px;',
      '  border-radius: 9px;',
      '  background: rgba(148, 163, 184, 0.10);',
      '  border: 1px solid var(--agy-el-border, rgba(148, 163, 184, 0.16));',
      '  font-size: 11px;',
      '  margin-bottom: 9px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 4px;',
      '}',
      '.agy-el-pills {',
      '  display: flex;',
      '  gap: 5px;',
      '  margin: 4px 0 9px;',
      '}',
      '.agy-el-pill {',
      '  flex: 1;',
      '  padding: 4px 6px;',
      '  font-size: 11px;',
      '  border-radius: 7px;',
      '  border: 1px solid var(--agy-el-border-strong, rgba(148, 163, 184, 0.28));',
      '  background: transparent;',
      '  color: inherit;',
      '  cursor: pointer;',
      '  text-align: center;',
      '}',
      '.agy-el-pill[data-active="true"] {',
      '  border-color: var(--agy-el-brand, #5a8dee);',
      '  background: color-mix(in srgb, var(--agy-el-brand, #5a8dee) 20%, transparent);',
      '  font-weight: 600;',
      '}',
      '.agy-el-row {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  padding: 4.5px 0;',
      '}',
      '.agy-el-switch {',
      '  appearance: none;',
      '  -webkit-appearance: none;',
      '  width: 34px;',
      '  height: 20px;',
      '  border-radius: 999px;',
      '  background: rgba(148, 163, 184, 0.35);',
      '  position: relative;',
      '  cursor: pointer;',
      '  border: none;',
      '  flex-shrink: 0;',
      '  transition: background-color 150ms ease;',
      '}',
      '.agy-el-switch::after {',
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
      '.agy-el-switch:checked { background: var(--agy-el-brand, #5a8dee); }',
      '.agy-el-switch:checked::after { transform: translateX(14px); }',
      '.agy-el-range {',
      '  width: 112px;',
      '  accent-color: var(--agy-el-brand, #5a8dee);',
      '}',
      '.agy-el-foot {',
      '  margin-top: 8px;',
      '  padding-top: 7px;',
      '  border-top: 1px solid var(--agy-el-border, rgba(148, 163, 184, 0.2));',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  font-size: 10.5px;',
      '  opacity: 0.72;',
      '}',
      '.agy-el-reset-btn {',
      '  padding: 4px 9px;',
      '  border-radius: 7px;',
      '  border: 1px solid var(--agy-el-border-strong, rgba(148, 163, 184, 0.28));',
      '  background: rgba(148, 163, 184, 0.12);',
      '  color: inherit;',
      '  font-size: 11px;',
      '  cursor: pointer;',
      '}',
      '.agy-el-proc-canvas {',
      '  position: absolute;',
      '  inset: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '  pointer-events: none;',
      '  display: none;',
      '}',
      '.agy-el-agent-bar {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  padding: 7px 11px;',
      '  margin: 0 0 6px;',
      '  border-radius: 10px;',
      '  background: var(--agy-el-popover-bg, rgba(24, 26, 35, 0.92));',
      '  border: 1px solid var(--agy-el-card-border-strong, rgba(226, 192, 125, 0.4));',
      '  color: var(--agy-el-fg, #e5e7eb);',
      '  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;',
      '  font-size: 12px;',
      '  backdrop-filter: blur(12px);',
      '  -webkit-backdrop-filter: blur(12px);',
      '}',
      '.agy-el-agent-meta {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  font-weight: 600;',
      '}',
      '.agy-el-swatches {',
      '  display: inline-flex;',
      '  gap: 3px;',
      '}',
      '.agy-el-swatch {',
      '  width: 11px;',
      '  height: 11px;',
      '  border-radius: 50%;',
      '  border: 1px solid rgba(255,255,255,0.28);',
      '}',
      '.agy-el-agent-btns {',
      '  display: flex;',
      '  gap: 5px;',
      '  flex-wrap: wrap;',
      '}',
      '.agy-el-abtn {',
      '  padding: 4px 9px;',
      '  border-radius: 7px;',
      '  border: 1px solid var(--agy-el-border-strong, rgba(148,163,184,0.32));',
      '  background: rgba(148,163,184,0.14);',
      '  color: inherit;',
      '  font-size: 11px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '}',
      '.agy-el-abtn.primary {',
      '  background: var(--agy-el-primary, #3d6cd4);',
      '  border-color: transparent;',
      '  color: var(--agy-el-primary-fg, #fff);',
      '}',
      '.agy-el-toast {',
      '  position: fixed;',
      '  top: calc(14px + env(safe-area-inset-top, 0px));',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  z-index: 2147483100;',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 9px;',
      '  max-width: calc(100vw - 24px);',
      '  padding: 8px 13px;',
      '  border-radius: 999px;',
      '  background: var(--agy-el-popover-bg, rgba(24, 26, 35, 0.96));',
      '  border: 1px solid var(--agy-el-card-border-strong, rgba(226, 192, 125, 0.5));',
      '  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);',
      '  color: var(--agy-el-fg, #e5e7eb);',
      '  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;',
      '  font-size: 12px;',
      '  backdrop-filter: blur(16px);',
      '  -webkit-backdrop-filter: blur(16px);',
      '}',
      '.agy-el-custom-list {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 5px;',
      '  margin: 4px 0 8px;',
      '}',
      '.agy-el-custom-chip {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '  padding: 4px 7px;',
      '  border-radius: 8px;',
      '  border: 1px solid var(--agy-el-border-strong, rgba(148,163,184,0.28));',
      '  background: rgba(148,163,184,0.09);',
      '  color: inherit;',
      '  font-size: 11px;',
      '  cursor: pointer;',
      '}',
      '.agy-el-custom-chip[data-active="true"] {',
      '  border-color: var(--agy-el-brand, #e2b767);',
      '  background: color-mix(in srgb, var(--agy-el-brand, #e2b767) 20%, transparent);',
      '  font-weight: 600;',
      '}',
      '.agy-el-chip-del {',
      '  border: none;',
      '  background: transparent;',
      '  color: inherit;',
      '  opacity: 0.6;',
      '  cursor: pointer;',
      '  padding: 0 2px;',
      '  font-size: 11px;',
      '}',
      '.agy-el-prompt-row {',
      '  display: flex;',
      '  gap: 6px;',
      '  margin: 6px 0 8px;',
      '}',
      '.agy-el-prompt-btn {',
      '  flex: 1;',
      '  padding: 6px 8px;',
      '  border-radius: 8px;',
      '  border: 1px solid var(--agy-el-card-border-strong, rgba(148,163,184,0.32));',
      '  background: color-mix(in srgb, var(--agy-el-brand, #5a8dee) 14%, transparent);',
      '  color: inherit;',
      '  font-size: 11px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  text-align: center;',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  .agy-el-pet-sprite { animation: none !important; }',
      '}',
    ].join('\n');

    const styleEl = document.createElement('style');
    styleEl.id = 'agy-el-styles';
    styleEl.textContent = css;
    (document.head || document.documentElement).appendChild(styleEl);
  }

  // ============================================================================
  // 6. Core Gemini-chan Elements & Agent /theme Controller
  // ============================================================================
  function createElementsController(settings) {
    let destroyed = false;
    let currentScene = detectScene();
    let activeLoadSeq = 0;
    let markedTransparentNodes = [];
    let harmonizedNodes = [];
    let lastHarmonizeAt = 0;
    let origThemeColorMeta = null;
    let petPoseIndex = 0;
    let petLastTapAt = 0;
    let customThemes = loadCustomThemeMap();
    let previousThemeKey = settings.theme;
    let toastEl = null;
    let toastTimer = null;
    const seenAutoApplySigs = new Set();
    const pendingAutoApplyTimers = new Map();
    let initialAgentScanDone = false;

    function resolveTheme(key) {
      if (!key || key === 'off') return null;
      if (ELEMENTS[key]) return ELEMENTS[key];
      if (customThemes[key]) return customThemes[key];
      return null;
    }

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

    function applyCustomAgentTheme(themeObj, isAuto) {
      if (!themeObj || !themeObj.key) return;
      const prevKey = settings.theme;
      customThemes[themeObj.key] = themeObj;
      persistCustomThemeMap(customThemes);
      previousThemeKey = prevKey;
      settings.theme = themeObj.key;
      saveSettings(settings);
      applyAll();
      showToast(
        (isAuto ? tr(settings, 'autoApplied') : tr(settings, 'applied')) +
          themeObj.label +
          (resolveLang(settings) === 'en' ? '"' : '」'),
        prevKey !== themeObj.key
          ? () => {
              settings.theme = prevKey;
              saveSettings(settings);
              applyAll();
            }
          : null
      );
    }

    // 6.1 Backdrop layers (SVG wallpapers + procedural Canvas 2D)
    const homeImg = createEl('img', { alt: '', decoding: 'async', 'aria-hidden': 'true' });
    const chatImg = createEl('img', { alt: '', decoding: 'async', 'aria-hidden': 'true' });
    const chatColImg = createEl('img', { alt: '', decoding: 'async', 'aria-hidden': 'true' });
    const procCanvas = createEl('canvas', { className: 'agy-el-proc-canvas', 'aria-hidden': 'true' });
    const procRenderer = createProceduralBackdropRenderer(procCanvas);

    const glowEl = createEl('div', { className: 'agy-el-glow' });
    const homeLayer = createEl('div', { className: 'agy-el-layer agy-el-layer-home' }, [homeImg]);
    const chatLayer = createEl('div', { className: 'agy-el-layer agy-el-layer-chat' }, [chatImg]);
    const chatColLayer = createEl('div', { className: 'agy-el-layer-chatcol' }, [chatColImg]);

    const backdropEl = createEl('div', { id: 'agy-el-backdrop', 'aria-hidden': 'true' }, [
      glowEl,
      homeLayer,
      chatLayer,
      procCanvas,
      chatColLayer,
    ]);

    // 6.2 Periodic Table micro-HUD (mobile portrait for 2K art, or Home for custom procedural themes)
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

    // 6.3 Optional Synced Mini Pet Card
    const petSpriteEl = createEl('div', { className: 'agy-el-pet-sprite' });
    const petModeText = createEl('span', { textContent: 'Auto · Idle' });
    const petCtxText = createEl('span', { textContent: '0%' });
    const petBarFill = createEl('div', { className: 'agy-el-pet-bar-fill', style: { width: '4%' } });
    const miniPetEl = createEl('div', { id: 'agy-el-minipet' }, [
      createEl(
        'div',
        {
          className: 'agy-el-pet-stage',
          title: tr(settings, 'petTapTitle'),
          onClick: () => {
            petPoseIndex = (petPoseIndex + 1) % 6;
            petLastTapAt = Date.now();
            updateMiniPetVisuals();
          },
        },
        [petSpriteEl]
      ),
      createEl('div', { className: 'agy-el-pet-status' }, [petModeText, petCtxText]),
      createEl('div', { className: 'agy-el-pet-bar' }, [petBarFill]),
    ]);

    // 6.4 Floating Element Pill Trigger
    const fabDot = createEl('span', { className: 'agy-el-fab-dot' });
    const fabLabel = createEl('span', { textContent: '06 C' });
    const fabBtn = createEl(
      'button',
      {
        id: 'agy-el-fab',
        type: 'button',
        title: tr(settings, 'fabTitle'),
        'aria-label': tr(settings, 'fabTitle'),
      },
      [fabDot, fabLabel]
    );

    function mountRoots() {
      if (!document.body) return;
      if (!backdropEl.isConnected) document.body.prepend(backdropEl);
      if (!mobileHudEl.isConnected) document.body.appendChild(mobileHudEl);
      if (!miniPetEl.isConnected) document.body.appendChild(miniPetEl);
      if (!fabBtn.isConnected) document.body.appendChild(fabBtn);
    }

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

    function clearTransparentTags() {
      for (let i = 0; i < markedTransparentNodes.length; i++) {
        try {
          markedTransparentNodes[i].removeAttribute('data-agy-el-transparent');
        } catch (_) {}
      }
      markedTransparentNodes = [];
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
      if (cls.indexOf('agy-el-') !== -1) return true;
      if (el.closest && el.closest('#agy-el-backdrop, #agy-el-mobile-hud, #agy-el-minipet, #agy-el-fab, .agy-el-popover, .agy-el-agent-bar, .agy-el-toast')) {
        return true;
      }
      return false;
    }

    function tagStageAncestorsTransparent(forceHarmonize) {
      const activeEl = resolveTheme(settings.theme);
      if (!activeEl || !settings.syncUiPalette) {
        clearTransparentTags();
        return;
      }
      const now = performance.now ? performance.now() : Date.now();
      if (!forceHarmonize && now - lastHarmonizeAt < 320) return;
      lastHarmonizeAt = now;

      clearTransparentTags();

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
          const isProtected =
            tag === 'aside' ||
            tag === 'nav' ||
            tag === 'header' ||
            role === 'dialog' ||
            role === 'menu' ||
            role === 'navigation' ||
            cls.indexOf('surface-composer') !== -1;
          if (!isProtected) {
            const rect = cur.getBoundingClientRect();
            if (rect.width >= window.innerWidth * 0.45 && rect.height >= window.innerHeight * 0.45) {
              cur.setAttribute('data-agy-el-transparent', '1');
              markedTransparentNodes.push(cur);
            }
          }
          cur = cur.parentElement;
        }
      }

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

        // 0. Clear opaque white/dark scroll-edge gradient fade masks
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

    function getEffectiveScene() {
      if (settings.wallpaperMode === 'off') return 'off';
      if (settings.wallpaperMode === 'home') return 'home';
      if (settings.wallpaperMode === 'chat') return 'chat';
      return currentScene;
    }

    function syncBackdropRectAndAspect() {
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

      const activeEl = resolveTheme(settings.theme);
      const effectiveScene = getEffectiveScene();
      const hasHomeArt = Boolean(activeEl && activeEl.wallpapers && activeEl.wallpapers.home);
      const navListOpen = isNavListOccupyingViewport();
      const showHud = Boolean(
        activeEl &&
          effectiveScene === 'home' &&
          !navListOpen &&
          settings.wallpaperMode !== 'off' &&
          (isPortrait || !hasHomeArt)
      );
      mobileHudEl.setAttribute('data-show', showHud ? 'true' : 'false');
      procRenderer.resize();
    }

    function applyCssTokens(el) {
      const root = document.documentElement;
      const body = document.body;
      if (!el) {
        root.removeAttribute('data-agy-element');
        root.removeAttribute('data-agy-element-mode');
        root.removeAttribute('data-agy-element-ui');
        root.removeAttribute('data-agy-element-ctx');
        if (body && body.hasAttribute('data-agy-theme-owner')) {
          body.removeAttribute('data-agy-theme');
          body.removeAttribute('data-agy-theme-owner');
        }
        syncThemeColorMeta(null);
        clearTransparentTags();
        return;
      }

      const s = el.seeds;
      const p = el.palette;
      const vars = {
        '--agy-el-bg': s.background,
        '--agy-el-fg': s.foreground,
        '--agy-el-primary': s.primary,
        '--agy-el-primary-fg': s.primaryForeground,
        '--agy-el-sidebar': s.sidebar,
        '--agy-el-sidebar-strong': s.sidebarStrong,
        '--agy-el-card': s.card,
        '--agy-el-card-strong': s.cardStrong,
        '--agy-el-home-glow': s.homeGlow,
        '--agy-el-border': s.border,
        '--agy-el-border-strong': s.borderStrong,
        '--agy-el-card-border': s.cardBorder,
        '--agy-el-card-border-strong': s.cardBorderStrong,
        '--agy-el-success': s.success,
        '--agy-el-warning': s.warning,
        '--agy-el-error': s.error,
        '--agy-el-brand': p.brand,
        '--agy-el-accent': p.accent,
        '--agy-el-secondary': p.secondary,
        '--agy-el-spectrum': p.spectrum,
        '--agy-el-rim': p.rim,
        '--agy-el-card-glass': p.cardGlass,
        '--agy-el-card-strong-glass': p.cardStrongGlass,
        '--agy-el-sidebar-glass': colorToRgba(s.sidebar, el.mode === 'light' ? 0.68 : 0.62),
        '--agy-el-row-glass': colorToRgba(s.card, el.mode === 'light' ? 0.44 : 0.36),
        '--agy-el-code-glass': p.codeGlass,
        '--agy-el-popover-bg': p.popoverBg,
        '--agy-el-muted': p.mutedInk,
      };
      for (const k of Object.keys(vars)) {
        root.style.setProperty(k, vars[k]);
      }

      root.setAttribute('data-agy-element', el.key);
      root.setAttribute('data-agy-element-mode', el.mode);
      root.setAttribute('data-agy-element-ui', settings.syncUiPalette ? '1' : '0');
      root.setAttribute('data-agy-element-ctx', settings.syncContextAccent ? '1' : '0');
      if (body && body.hasAttribute('data-agy-theme-owner')) {
        body.removeAttribute('data-agy-theme');
        body.removeAttribute('data-agy-theme-owner');
      }
      syncThemeColorMeta(s.background);

      hudNum.textContent = el.num;
      hudSym.textContent = el.symbol;
      hudMass.textContent = el.mass;
      hudCfg.textContent = el.config;
      hudSub.textContent = el.spectrumLabel;
    }

    function updateWallpapers() {
      const el = resolveTheme(settings.theme);
      const effectiveScene = getEffectiveScene();

      if (!el || effectiveScene === 'off') {
        backdropEl.setAttribute('data-hidden', 'true');
        homeLayer.style.opacity = '0';
        chatLayer.style.opacity = '0';
        chatColLayer.style.opacity = '0';
        mobileHudEl.setAttribute('data-show', 'false');
        procRenderer.configure(null, 'none', false, 1, true);
        return;
      }

      backdropEl.setAttribute('data-hidden', 'false');
      const mul = clamp(Number(settings.wallpaperOpacity) || 1, 0.35, 1.0);
      const seq = ++activeLoadSeq;

      const wantHome = effectiveScene === 'home';
      const wantChat = effectiveScene === 'chat';
      const wp = el.wallpapers || {};

      // Procedural canvas effect (for Agent custom themes or layered effects)
      const procEffect = wantHome ? wp.bgEffect || 'none' : wp.chatEffect || 'none';
      procRenderer.configure(el, procEffect, wantChat, mul, isReducedMotionPreferred(settings));

      if (wantHome) {
        if (wp.home) {
          loadSvgAssetUrl(wp.home).then((url) => {
            if (destroyed || seq !== activeLoadSeq) return;
            if (homeImg.src !== url) homeImg.src = url;
            homeLayer.style.opacity = String(((wp.homeOpacity || 0.92) * mul).toFixed(3));
          });
        } else {
          homeLayer.style.opacity = '0';
        }
        chatLayer.style.opacity = '0';
        chatColLayer.style.opacity = '0';
      } else if (wantChat) {
        homeLayer.style.opacity = '0';
        if (wp.chat) {
          loadSvgAssetUrl(wp.chat).then((url) => {
            if (destroyed || seq !== activeLoadSeq) return;
            if (chatImg.src !== url) chatImg.src = url;
            chatLayer.style.opacity = String(((wp.chatOpacity || 0.95) * mul).toFixed(3));
          });
        } else {
          chatLayer.style.opacity = '0';
        }
        if (settings.showChatColumnEmblem && wp.chatColumn) {
          loadSvgAssetUrl(wp.chatColumn).then((url) => {
            if (destroyed || seq !== activeLoadSeq) return;
            if (chatColImg.src !== url) chatColImg.src = url;
            chatColLayer.style.opacity = String(((wp.chatColumnOpacity || 0.92) * mul).toFixed(3));
          });
        } else {
          chatColLayer.style.opacity = '0';
        }
      }

      if (wantHome && wp.chat) {
        loadSvgAssetUrl(wp.chat);
        if (settings.showChatColumnEmblem && wp.chatColumn) loadSvgAssetUrl(wp.chatColumn);
      } else if (wantChat && wp.home) {
        loadSvgAssetUrl(wp.home);
      }

      syncBackdropRectAndAspect();
    }

    function updateMiniPetVisuals() {
      const el = resolveTheme(settings.theme);
      const show = Boolean(settings.showMiniPet && el);
      miniPetEl.setAttribute('data-show', show ? 'true' : 'false');
      if (!show) return;

      const sheetUrl = getCatgirlSheetUrl();
      if (petSpriteEl.getAttribute('data-sheet') !== sheetUrl) {
        petSpriteEl.setAttribute('data-sheet', sheetUrl);
        petSpriteEl.style.backgroundImage = 'url("' + sheetUrl.replace(/"/g, '') + '")';
      }

      const busy = detectAgentBusy();
      const recentTap = Date.now() - petLastTapAt < 4500;
      const poseNames = ['Idle', 'Happy', 'Thinking', 'Pout', 'Napping', 'Spin'];
      let pose = petPoseIndex;
      if (!recentTap) {
        if (busy) pose = 2;
        else if (currentScene === 'home') pose = 0;
        else pose = 1;
      }
      petSpriteEl.style.backgroundPosition = -pose * 68 + 'px 0px';

      const ctx = readContextPercent();
      petModeText.textContent = (busy ? 'Working' : 'Auto') + ' · ' + poseNames[pose];
      petCtxText.textContent = ctx.percent + '%';
      petBarFill.style.width = Math.max(4, Math.min(100, ctx.percent)) + '%';
    }

    function updateFabVisuals() {
      const el = resolveTheme(settings.theme);
      fabBtn.style.display = settings.showFloatingTrigger ? 'flex' : 'none';
      if (el) {
        fabLabel.textContent = el.num + ' ' + el.symbol;
      } else {
        fabLabel.textContent = 'Elements';
      }
    }

    // 6.5 Live Agent /theme Code Block Scanner + Action Bar + Auto-Apply
    function mountAgentThemeBar(preEl, themeObj, sig) {
      if (!preEl || !preEl.parentElement) return;
      const existing = preEl.previousElementSibling;
      if (existing && existing.getAttribute('data-agy-theme-bar') === sig) return;
      if (existing && existing.hasAttribute('data-agy-theme-bar')) existing.remove();

      const swatches = [
        themeObj.seeds.background,
        themeObj.seeds.card,
        themeObj.seeds.primary,
        themeObj.palette.brand,
      ].map((c) => createEl('span', { className: 'agy-el-swatch', style: { background: c } }));

      const isSaved = Boolean(customThemes[themeObj.key]);
      const saveBtn = createEl('button', {
        type: 'button',
        className: 'agy-el-abtn',
        textContent: isSaved ? tr(settings, 'savedBtn') : tr(settings, 'saveBtn'),
        onClick: () => {
          customThemes[themeObj.key] = themeObj;
          persistCustomThemeMap(customThemes);
          saveBtn.textContent = tr(settings, 'savedBtn');
          showToast(tr(settings, 'savedToast') + themeObj.label);
        },
      });

      const bar = createEl(
        'div',
        {
          className: 'agy-el-agent-bar',
          'data-agy-theme-bar': sig,
        },
        [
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
              onClick: () => applyCustomAgentTheme(themeObj, false),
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
        ]
      );
      preEl.parentElement.insertBefore(bar, preEl);
    }

    function scanAgentThemeBlocks(isInitial) {
      if (destroyed) return;
      const codeNodes = document.querySelectorAll(
        '[data-testid="agent-response"] pre code, [data-testid="planner-response-text"] pre code, main pre code'
      );
      const busy = detectAgentBusy();
      for (let i = 0; i < codeNodes.length; i++) {
        const codeEl = codeNodes[i];
        const raw = codeEl.textContent || '';
        if (raw.indexOf('$agyTheme') === -1 && raw.indexOf('"seeds"') === -1) continue;
        const parsed = parseAndNormalizeAgentTheme(raw);
        if (!parsed) continue;

        const sig = parsed.key + ':' + parsed.rawJson.length + ':' + parsed.palette.brand;
        const preEl = codeEl.closest('pre');
        if (preEl) mountAgentThemeBar(preEl, parsed, sig);

        if (isInitial) {
          seenAutoApplySigs.add(sig);
          continue;
        }
        if (settings.agentAutoApply && !seenAutoApplySigs.has(sig) && !busy) {
          if (!pendingAutoApplyTimers.has(sig)) {
            const tid = window.setTimeout(() => {
              pendingAutoApplyTimers.delete(sig);
              if (destroyed || seenAutoApplySigs.has(sig)) return;
              const latest = parseAndNormalizeAgentTheme(codeEl.textContent || '');
              if (!latest) return;
              seenAutoApplySigs.add(sig);
              applyCustomAgentTheme(latest, true);
            }, 380);
            pendingAutoApplyTimers.set(sig, tid);
          }
        }
      }
      if (isInitial) initialAgentScanDone = true;
    }

    function applyAll() {
      mountRoots();
      const el = resolveTheme(settings.theme);
      applyCssTokens(el);
      try {
        tagStageAncestorsTransparent(true);
      } catch (_) {}
      updateWallpapers();
      updateFabVisuals();
      updateMiniPetVisuals();
    }

    function refreshScene() {
      if (destroyed) return;
      const next = detectScene();
      if (next !== currentScene) {
        currentScene = next;
        updateWallpapers();
      }
      try {
        tagStageAncestorsTransparent(false);
      } catch (_) {}
      syncBackdropRectAndAspect();
      updateMiniPetVisuals();
      scanAgentThemeBlocks(!initialAgentScanDone);
    }

    // ============================================================================
    // 7. Interactive Compact 2-Tab Bilingual Switcher Popover
    // ============================================================================
    let popEl = null;
    let currentTab = 'theme';

    function closePopover() {
      if (popEl) {
        popEl.remove();
        popEl = null;
      }
      fabBtn.removeAttribute('data-open');
      document.removeEventListener('pointerdown', onOutsideClick, true);
    }

    function reopenPopover() {
      closePopover();
      openPopover();
    }

    function onOutsideClick(ev) {
      if (!popEl) return;
      if (popEl.contains(ev.target) || fabBtn.contains(ev.target)) return;
      closePopover();
    }

    function makeToggleRow(label, key) {
      const cb = createEl('input', { type: 'checkbox', className: 'agy-el-switch' });
      cb.checked = Boolean(settings[key]);
      cb.addEventListener('change', () => {
        settings[key] = cb.checked;
        saveSettings(settings);
        applyAll();
      });
      return createEl('label', { className: 'agy-el-row' }, [
        createEl('span', { textContent: label }),
        cb,
      ]);
    }

    function openPopover() {
      if (popEl) {
        closePopover();
        return;
      }
      fabBtn.setAttribute('data-open', 'true');
      const ctx = readContextPercent();
      const effScene = getEffectiveScene();
      const activeThemeObj = resolveTheme(settings.theme);
      const lang = resolveLang(settings);
      const t = (k) => tr(settings, k);

      const header = createEl('div', { className: 'agy-el-pop-hd' }, [
        createEl('span', { textContent: t('title') }),
        createEl('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } }, [
          createEl('button', {
            type: 'button',
            className: 'agy-el-lang-btn',
            textContent: t('langSwitch'),
            title: lang === 'zh' ? 'Switch to English' : '切换为简体中文',
            onClick: () => {
              settings.lang = lang === 'zh' ? 'en' : 'zh';
              saveSettings(settings);
              applyAll();
              reopenPopover();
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
              opacity: '0.7',
              fontSize: '13px',
            },
            onClick: closePopover,
          }),
        ]),
      ]);

      const tabBar = createEl('div', { className: 'agy-el-tabs' }, [
        createEl('button', {
          type: 'button',
          className: 'agy-el-tab',
          textContent: t('tabTheme'),
          'data-active': currentTab === 'theme' ? 'true' : 'false',
          onClick: () => {
            if (currentTab === 'theme') return;
            currentTab = 'theme';
            reopenPopover();
          },
        }),
        createEl('button', {
          type: 'button',
          className: 'agy-el-tab',
          textContent: t('tabOptions'),
          'data-active': currentTab === 'options' ? 'true' : 'false',
          onClick: () => {
            if (currentTab === 'options') return;
            currentTab = 'options';
            reopenPopover();
          },
        }),
      ]);

      const popChildren = [header, tabBar];

      if (currentTab === 'theme') {
        const tileGrid = createEl('div', { className: 'agy-el-grid' });
        for (let i = 0; i < ELEMENT_ORDER.length; i++) {
          const key = ELEMENT_ORDER[i];
          const info = ELEMENTS[key];
          tileGrid.appendChild(
            createEl(
              'button',
              {
                type: 'button',
                className: 'agy-el-tile-btn',
                'data-active': settings.theme === key ? 'true' : 'false',
                style: { '--tile-accent': info.palette.brand },
                onClick: () => {
                  settings.theme = key;
                  saveSettings(settings);
                  applyAll();
                  reopenPopover();
                },
              },
              [
                createEl('span', {
                  className: 'agy-el-tile-num',
                  textContent: info.num + ' · ' + (info.mode === 'light' ? t('modeLight') : t('modeDark')),
                }),
                createEl('span', {
                  className: 'agy-el-tile-sym',
                  textContent: key === 'christmas' ? '🎄 ' + info.symbol : info.symbol,
                }),
                createEl('span', {
                  className: 'agy-el-tile-name',
                  textContent: lang === 'zh' ? info.cnLabel : info.shortLabel,
                }),
                createEl('div', { className: 'agy-el-tile-bar', style: { background: info.palette.spectrum } }),
              ]
            )
          );
        }
        popChildren.push(tileGrid);

        const customKeys = Object.keys(customThemes);
        if (customKeys.length > 0) {
          popChildren.push(
            createEl('div', {
              textContent: t('customLib') + ' (' + customKeys.length + ')',
              style: { fontSize: '11px', opacity: '0.78', marginTop: '2px' },
            })
          );
          const listEl = createEl('div', { className: 'agy-el-custom-list' });
          for (let i = 0; i < customKeys.length; i++) {
            const ck = customKeys[i];
            const ct = customThemes[ck];
            listEl.appendChild(
              createEl(
                'div',
                {
                  className: 'agy-el-custom-chip',
                  'data-active': settings.theme === ck ? 'true' : 'false',
                  onClick: () => {
                    settings.theme = ck;
                    saveSettings(settings);
                    applyAll();
                    reopenPopover();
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
                      delete customThemes[ck];
                      persistCustomThemeMap(customThemes);
                      if (settings.theme === ck) {
                        settings.theme = 'carbon';
                        saveSettings(settings);
                        applyAll();
                      }
                      reopenPopover();
                    },
                  }),
                ]
              )
            );
          }
          popChildren.push(listEl);
        }

        popChildren.push(
          createEl('div', { className: 'agy-el-prompt-row' }, [
            createEl('button', {
              type: 'button',
              className: 'agy-el-prompt-btn',
              textContent: t('genTheme'),
              onClick: () => {
                const res = insertPromptIntoComposer(buildAgentThemePrompt(activeThemeObj, false, lang));
                closePopover();
                showToast(res === 'inserted' ? t('promptInserted') : t('promptCopied'));
              },
            }),
            createEl('button', {
              type: 'button',
              className: 'agy-el-prompt-btn',
              textContent: t('tweakTheme'),
              onClick: () => {
                const res = insertPromptIntoComposer(buildAgentThemePrompt(activeThemeObj, true, lang));
                closePopover();
                showToast(res === 'inserted' ? t('tweakInserted') : t('tweakCopied'));
              },
            }),
          ]),
          makeToggleRow(t('syncUi'), 'syncUiPalette'),
          makeToggleRow(t('autoApply'), 'agentAutoApply')
        );
      } else {
        const sceneDesc = effScene === 'home' ? t('sceneHome') : effScene === 'chat' ? t('sceneChat') : t('sceneOff');
        const modeOpts = [
          { label: t('wpAuto'), value: 'auto' },
          { label: t('wpHome'), value: 'home' },
          { label: t('wpChat'), value: 'chat' },
          { label: t('wpOff'), value: 'off' },
        ];
        const modePills = createEl('div', { className: 'agy-el-pills' });
        const modeBtns = [];
        for (let i = 0; i < modeOpts.length; i++) {
          const opt = modeOpts[i];
          const b = createEl('button', {
            type: 'button',
            className: 'agy-el-pill',
            textContent: opt.label,
            'data-active': settings.wallpaperMode === opt.value ? 'true' : 'false',
            onClick: () => {
              settings.wallpaperMode = opt.value;
              saveSettings(settings);
              for (let j = 0; j < modeBtns.length; j++) {
                modeBtns[j].setAttribute('data-active', modeBtns[j] === b ? 'true' : 'false');
              }
              applyAll();
            },
          });
          modeBtns.push(b);
          modePills.appendChild(b);
        }

        const opacityValEl = createEl('span', {
          textContent: Math.round(settings.wallpaperOpacity * 100) + '%',
          style: { fontSize: '11px', opacity: '0.78', marginRight: '6px' },
        });
        const opacityRange = createEl('input', {
          type: 'range',
          className: 'agy-el-range',
          min: '0.4',
          max: '1',
          step: '0.05',
          value: String(settings.wallpaperOpacity),
        });
        opacityRange.addEventListener('input', () => {
          settings.wallpaperOpacity = clamp(Number.parseFloat(opacityRange.value), 0.4, 1.0);
          opacityValEl.textContent = Math.round(settings.wallpaperOpacity * 100) + '%';
          saveSettings(settings);
          updateWallpapers();
        });

        popChildren.push(
          createEl('div', { className: 'agy-el-status-box' }, [
            createEl('div', { textContent: t('statusPrefix') + sceneDesc }),
            createEl('div', { style: { display: 'flex', justifyContent: 'space-between', opacity: '0.82' } }, [
              createEl('span', { textContent: t('ctxSpectrum') + ctx.detail }),
              createEl('span', { textContent: ctx.percent + '%' }),
            ]),
            createEl('div', { className: 'agy-el-pet-bar' }, [
              createEl('div', {
                className: 'agy-el-pet-bar-fill',
                style: { width: Math.max(4, Math.min(100, ctx.percent)) + '%' },
              }),
            ]),
          ]),
          createEl('div', { textContent: t('wpPolicy'), style: { fontSize: '11px', opacity: '0.78' } }),
          modePills,
          createEl('div', { className: 'agy-el-row' }, [
            createEl('span', { textContent: t('wpOpacity') }),
            createEl('div', { style: { display: 'flex', alignItems: 'center' } }, [opacityValEl, opacityRange]),
          ]),
          makeToggleRow(t('chatEmblem'), 'showChatColumnEmblem'),
          makeToggleRow(t('syncCtx'), 'syncContextAccent'),
          makeToggleRow(t('miniPet'), 'showMiniPet')
        );
      }

      popChildren.push(
        createEl('div', { className: 'agy-el-foot' }, [
          createEl('span', { textContent: 'Art: @OrangeOrcaDraws' }),
          createEl('button', {
            type: 'button',
            className: 'agy-el-reset-btn',
            textContent: settings.theme === 'off' ? t('resetOff') : t('resetOn'),
            onClick: () => {
              settings.theme = 'off';
              saveSettings(settings);
              applyAll();
              closePopover();
            },
          }),
        ])
      );

      const vpW = (window.visualViewport && window.visualViewport.width) || window.innerWidth;
      const useSheet = vpW <= 480;

      popEl = createEl(
        'div',
        {
          className: 'agy-el-popover',
          'data-sheet': useSheet ? 'true' : 'false',
        },
        popChildren
      );

      document.body.appendChild(popEl);
      window.setTimeout(() => {
        document.addEventListener('pointerdown', onOutsideClick, true);
      }, 0);
    }

    fabBtn.addEventListener('click', openPopover);

    // ============================================================================
    // 8. SPA & Viewport Observers
    // ============================================================================
    let scanTimer = null;
    function scheduleRefresh() {
      if (destroyed || scanTimer !== null) return;
      scanTimer = window.setTimeout(() => {
        scanTimer = null;
        refreshScene();
      }, 220);
    }

    const mo = new MutationObserver(scheduleRefresh);
    mo.observe(document.documentElement, { childList: true, subtree: true });

    const onResize = () => {
      if (!destroyed) syncBackdropRectAndAspect();
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
    window.addEventListener('popstate', scheduleRefresh);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onResize, { passive: true });
    }
    const petTimer = window.setInterval(() => {
      if (!destroyed && !document.hidden) updateMiniPetVisuals();
    }, 2200);

    applyAll();
    scanAgentThemeBlocks(true);

    return {
      version: '2.1.0-beta.4',
      getSettings: () => Object.assign({}, settings),
      parseAgentTheme: parseAndNormalizeAgentTheme,
      listCustomThemes: () => Object.values(customThemes),
      applyAgentThemeJson: (raw) => {
        const parsed = parseAndNormalizeAgentTheme(typeof raw === 'string' ? raw : JSON.stringify(raw));
        if (!parsed) return false;
        applyCustomAgentTheme(parsed, false);
        return true;
      },
      setTheme: (key) => {
        if (key !== 'off' && !resolveTheme(key)) return;
        settings.theme = key;
        saveSettings(settings);
        applyAll();
      },
      setLang: (lang) => {
        if (lang !== 'auto' && lang !== 'zh' && lang !== 'en') return;
        settings.lang = lang;
        saveSettings(settings);
        applyAll();
      },
      getLang: () => resolveLang(settings),
      refresh: refreshScene,
      destroy: () => {
        if (destroyed) return;
        destroyed = true;
        closePopover();
        if (toastEl) toastEl.remove();
        if (toastTimer) window.clearTimeout(toastTimer);
        pendingAutoApplyTimers.forEach((tid) => window.clearTimeout(tid));
        pendingAutoApplyTimers.clear();
        mo.disconnect();
        procRenderer.destroy();
        window.clearInterval(petTimer);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('orientationchange', onResize);
        window.removeEventListener('popstate', scheduleRefresh);
        if (window.visualViewport) {
          window.visualViewport.removeEventListener('resize', onResize);
        }
        applyCssTokens(null);
        backdropEl.remove();
        mobileHudEl.remove();
        miniPetEl.remove();
        fabBtn.remove();
        delete window[INSTANCE_KEY];
      },
    };
  }

  function bootstrap() {
    injectStyles();
    const settings = loadSettings();
    window[INSTANCE_KEY] = createElementsController(settings);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
