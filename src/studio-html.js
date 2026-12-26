// Interactive Visual Theme Studio HTML generator for Cloudflare Worker (/studio)
// Zero external dependencies; renders live animated /themes/*.svg wallpapers + live particle preview

export function buildStudioHtml(origin) {
  const safeOrigin = JSON.stringify(origin);
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>Gemini-chan Elements Studio · 可视化主题工坊</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #14161d;
      --panel: #1b1e28;
      --border: rgba(200, 208, 224, 0.16);
      --ink: #e2e6f0;
      --muted: #939bb0;
      --brand: #e2b767;
      --spectrum: linear-gradient(105deg, #5a8dee, #8ea8e8 36%, #e2b767 74%, #f2d599);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Google Sans Text", system-ui, sans-serif;
      min-height: 100vh;
      padding: 18px 16px calc(28px + env(safe-area-inset-bottom, 0px));
    }
    .shell { max-width: 1180px; margin: 0 auto; }
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 16px;
    }
    .topbar h1 { margin: 0; font-size: 19px; display: flex; align-items: center; gap: 8px; }
    .topbar a {
      color: var(--muted);
      text-decoration: none;
      font-size: 13px;
      padding: 6px 11px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.03);
    }
    .topbar a:hover { color: var(--ink); border-color: var(--brand); }
    .layout {
      display: grid;
      grid-template-columns: minmax(0, 1.45fr) minmax(300px, 380px);
      gap: 16px;
      align-items: start;
    }
    @media (max-width: 900px) {
      .layout { grid-template-columns: 1fr; }
    }
    .stage-card, .ctrl-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 14px;
    }
    .stage-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 12px;
    }
    .seg {
      display: inline-flex;
      background: rgba(0, 0, 0, 0.28);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 3px;
      gap: 3px;
    }
    .seg button {
      border: none;
      background: transparent;
      color: var(--muted);
      font-size: 12px;
      padding: 5px 10px;
      border-radius: 7px;
      cursor: pointer;
      font-weight: 500;
    }
    .seg button[data-active="true"] {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      font-weight: 600;
    }
    .preview-wrap {
      display: flex;
      justify-content: center;
      background: #0d0f14;
      border-radius: 12px;
      padding: 10px;
      border: 1px solid rgba(255,255,255,0.06);
    }
    .preview-frame {
      position: relative;
      width: 100%;
      height: 500px;
      border-radius: 12px;
      overflow: hidden;
      background: var(--pv-bg, #1B1C20);
      color: var(--pv-fg, #C6C8CE);
      transition: width 260ms ease, background-color 280ms ease;
      display: flex;
      border: 1px solid var(--pv-border, rgba(255,255,255,0.12));
    }
    .preview-frame[data-device="mobile"] {
      width: 340px;
      max-width: 100%;
      height: 590px;
      border-radius: 26px;
    }
    .pv-sidebar {
      width: 150px;
      flex-shrink: 0;
      background: var(--pv-sidebar, rgba(28, 29, 34, 0.90));
      border-right: 1px solid var(--pv-border, rgba(200, 208, 224, 0.12));
      padding: 12px 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      z-index: 2;
      backdrop-filter: blur(12px);
    }
    .preview-frame[data-device="mobile"] .pv-sidebar { display: none; }
    .pv-nav-item {
      font-size: 11px;
      padding: 6px 8px;
      border-radius: 7px;
      opacity: 0.78;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .pv-nav-item.active {
      background: color-mix(in srgb, var(--pv-brand, #e2b767) 18%, transparent);
      border: 1px solid var(--pv-card-border, rgba(226,192,125,0.3));
      opacity: 1;
      font-weight: 600;
    }
    .pv-main {
      position: relative;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 16px;
      overflow: hidden;
    }
    .pv-bg-img, .pv-col-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
      pointer-events: none;
      transition: opacity 380ms ease;
    }
    .preview-frame[data-device="mobile"] .pv-bg-img[data-scene="home"] {
      width: calc(590px * 1.3334);
      min-width: 100%;
      left: 50%;
      transform: translateX(-61%);
    }
    .pv-home-greeting {
      position: relative;
      z-index: 2;
      margin: auto auto 24px;
      padding: 10px 18px;
      border-radius: 12px;
      background: var(--pv-card, rgba(33,35,41,0.82));
      border: 1px solid var(--pv-card-border, rgba(226,192,125,0.28));
      backdrop-filter: blur(12px);
      font-size: 14px;
      font-weight: 500;
      text-align: center;
      box-shadow: 0 8px 24px rgba(0,0,0,0.22);
    }
    .pv-chat-body {
      position: relative;
      z-index: 2;
      display: none;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 18px;
      max-width: 520px;
      width: 100%;
      margin-left: auto;
      margin-right: auto;
    }
    .pv-bubble {
      align-self: flex-end;
      padding: 8px 12px;
      border-radius: 12px;
      font-size: 11.5px;
      background: var(--pv-card-strong, rgba(38,40,48,0.88));
      border: 1px solid var(--pv-card-border, rgba(226,192,125,0.26));
      backdrop-filter: blur(10px);
    }
    .pv-code {
      border-radius: 11px;
      padding: 10px 12px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      line-height: 1.5;
      background: var(--pv-code, rgba(22,23,28,0.88));
      border: 1px solid var(--pv-border-strong, rgba(200,208,224,0.22));
      backdrop-filter: blur(10px);
      overflow-x: auto;
    }
    .pv-composer-wrap {
      position: relative;
      z-index: 3;
      max-width: 520px;
      width: 100%;
      margin: 0 auto;
    }
    .pv-particle-canvas {
      position: absolute;
      left: -8px;
      right: -8px;
      top: -66px;
      width: calc(100% + 16px);
      height: 76px;
      pointer-events: none;
    }
    .pv-composer {
      border-radius: 16px;
      padding: 11px 14px;
      background: var(--pv-card, rgba(33,35,41,0.84));
      border: 1px solid var(--pv-card-border-strong, rgba(226,192,125,0.44));
      backdrop-filter: blur(14px);
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: 0 10px 28px rgba(0,0,0,0.24);
    }
    .pv-comp-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
      opacity: 0.78;
    }
    .pv-ctx-bar {
      height: 4px;
      border-radius: 999px;
      background: rgba(148,163,184,0.22);
      overflow: hidden;
    }
    .pv-ctx-fill {
      width: 42%;
      height: 100%;
      background: var(--pv-spectrum, var(--spectrum));
      border-radius: 999px;
    }
    .pv-minipet {
      position: absolute;
      right: 12px;
      bottom: 84px;
      z-index: 4;
      width: 110px;
      padding: 7px;
      border-radius: 12px;
      background: var(--pv-card-strong, rgba(28,30,38,0.92));
      border: 1px solid var(--pv-card-border-strong, rgba(226,192,125,0.42));
      display: none;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      font-size: 10px;
      backdrop-filter: blur(12px);
    }
    .pv-minipet img { width: 48px; height: 48px; object-fit: cover; object-position: 0 0; }
    .section-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      margin: 12px 0 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .section-title:first-child { margin-top: 0; }
    .el-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 7px;
    }
    .el-btn {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 8px 10px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.03);
      color: var(--ink);
      cursor: pointer;
      text-align: left;
    }
    .el-btn[data-active="true"] {
      border-color: var(--c, #e2b767);
      background: color-mix(in srgb, var(--c, #e2b767) 16%, transparent);
    }
    .el-btn b { font-family: ui-monospace, monospace; font-size: 14px; }
    .el-btn span { font-size: 11px; color: var(--muted); }
    .el-bar { height: 3px; width: 100%; border-radius: 99px; margin-top: 4px; }
    .pill-row { display: flex; flex-wrap: wrap; gap: 5px; }
    .pill {
      flex: 1 1 28%;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.03);
      color: var(--ink);
      font-size: 11.5px;
      cursor: pointer;
      text-align: center;
    }
    .pill[data-active="true"] {
      border-color: var(--brand);
      background: color-mix(in srgb, var(--brand) 20%, transparent);
      font-weight: 600;
    }
    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 0;
      font-size: 13px;
    }
    .toggle-row input[type="checkbox"] {
      width: 17px;
      height: 17px;
      accent-color: var(--brand);
      cursor: pointer;
    }
    .out-box {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .url-code {
      display: block;
      padding: 9px 10px;
      border-radius: 9px;
      background: #0e1017;
      border: 1px solid var(--border);
      color: #93c5fd;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11.5px;
      word-break: break-all;
    }
    .btn-row { display: flex; flex-wrap: wrap; gap: 7px; }
    .btn {
      flex: 1 1 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 9px 12px;
      border-radius: 10px;
      border: none;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-primary { background: #3d6cd4; color: #fff; }
    .btn-sec { background: rgba(148,163,184,0.16); color: var(--ink); }
  </style>
</head>
<body>
  <div class="shell">
    <div class="topbar">
      <h1>✦ Gemini-chan Elements Studio <span style="font-size:12px;opacity:.65;font-weight:500;">v4.1 Pre-release · 🎄 Christmas &amp; Agent /theme</span></h1>
      <a href="/">← 返回安装首页</a>
    </div>

    <div class="layout">
      <div class="stage-card">
        <div class="stage-bar">
          <div class="seg" id="sceneSeg">
            <button type="button" data-val="home" data-active="true">新对话主页 (Home)</button>
            <button type="button" data-val="chat" data-active="false">对话写代码 (Chat)</button>
          </div>
          <div class="seg" id="deviceSeg">
            <button type="button" data-val="desktop" data-active="true">桌面 / iPad</button>
            <button type="button" data-val="mobile" data-active="false">iPhone 竖屏</button>
          </div>
        </div>
        <div class="preview-wrap">
          <div class="preview-frame" id="pvFrame" data-device="desktop">
            <div class="pv-sidebar">
              <div style="font-size:11px;font-weight:700;opacity:.75;margin-bottom:4px;">Antigravity</div>
              <div class="pv-nav-item active">+ New Chat</div>
              <div class="pv-nav-item">antigravity-snow-pwa</div>
              <div class="pv-nav-item">Agent /theme Studio</div>
              <div class="pv-nav-item">Cloudflare Workers</div>
            </div>
            <div class="pv-main">
              <img class="pv-bg-img" id="pvBgImg" data-scene="home" alt="" />
              <canvas id="pvProcCanvas" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none;"></canvas>
              <img class="pv-col-img" id="pvColImg" alt="" style="opacity:0;" />
              <div class="pv-home-greeting" id="pvGreeting">Good to see you. What's next?</div>
              <div class="pv-chat-body" id="pvChatBody">
                <div class="pv-bubble">帮我设计一套深海极光动态主题，输出 $agyTheme JSON</div>
                <pre class="pv-code">{
  "$agyTheme": 1,
  "label": "Deep Aurora",
  "mode": "dark",
  "wallpaper": { "bgEffect": "aurora" }
}</pre>
              </div>
              <div class="pv-minipet" id="pvMiniPet">
                <img id="pvPetImg" alt="Gemini Catgirl" />
                <span>Auto · Vibing</span>
              </div>
              <div class="pv-composer-wrap">
                <canvas class="pv-particle-canvas" id="pvCanvas"></canvas>
                <div class="pv-composer">
                  <div style="font-size:12px;opacity:.72;">Ask anything, @ to mention, / for actions</div>
                  <div class="pv-ctx-bar"><div class="pv-ctx-fill"></div></div>
                  <div class="pv-comp-row">
                    <span>✦ Gemini 4 · Context 42%</span>
                    <span id="pvBadge">06 C · Carbon</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
            <strong style="font-size:13px;">🤖 v4.0 Agent <code>/theme</code> JSON 实验室（粘贴任意 AI 输出的主题 JSON 实时试看）</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="pill" id="sampleAurora" style="flex:0 0 auto;padding:4px 8px;">极光样例</button>
              <button type="button" class="pill" id="sampleRain" style="flex:0 0 auto;padding:4px 8px;">赛博雨夜</button>
              <button type="button" class="pill" id="sampleMatcha" style="flex:0 0 auto;padding:4px 8px;">京都抹茶</button>
              <button type="button" class="pill" id="copyPromptBtn" style="flex:0 0 auto;padding:4px 8px;border-color:var(--brand);">复制 /theme 提示词</button>
            </div>
          </div>
          <textarea id="agentJsonInput" rows="5" style="width:100%;border-radius:10px;background:#0e1017;color:#cbd5e1;border:1px solid var(--border);padding:9px 10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;resize:vertical;"></textarea>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;">
            <span id="jsonStatus" style="font-size:11.5px;color:var(--muted);">点击上方样例或粘贴 Agent 输出的 $agyTheme JSON 点击预览</span>
            <button type="button" class="btn btn-primary" id="previewJsonBtn" style="flex:0 0 auto;padding:6px 12px;font-size:12px;">✦ 实时预览 JSON</button>
          </div>
        </div>
      </div>

      <div class="ctrl-card">
        <div class="section-title">1. 选择模块版本</div>
        <div class="pill-row" id="editionPills">
          <button type="button" class="pill" data-val="allinone" data-active="true">All-in-One 旗舰版</button>
          <button type="button" class="pill" data-val="elements" data-active="false">Elements 独立纯主题</button>
        </div>

        <div class="section-title">2. 主题预设（含 🎄 圣诞）</div>
        <div class="el-grid" id="themeGrid">
          <button type="button" class="el-btn" data-val="carbon" data-active="true" style="--c:#e2b767">
            <b>06 C · Carbon</b><span>暗色石墨金 · 晶钻</span>
            <div class="el-bar" style="background:linear-gradient(105deg,#5a8dee,#e2b767,#f2d599)"></div>
          </button>
          <button type="button" class="el-btn" data-val="neon" data-active="false" style="--c:#ff626e">
            <b>10 Ne · Neon</b><span>暗色 640nm 霓虹</span>
            <div class="el-bar" style="background:linear-gradient(105deg,#9b8aff,#ff626e,#ffa86b)"></div>
          </button>
          <button type="button" class="el-btn" data-val="helium" data-active="false" style="--c:#3b71dc">
            <b>02 He · Helium</b><span>浅色鸽灰 · 冰蓝</span>
            <div class="el-bar" style="background:linear-gradient(105deg,#42b4e6,#3b71dc,#e4b457)"></div>
          </button>
          <button type="button" class="el-btn" data-val="christmas" data-active="false" style="--c:#f4c44e">
            <b>🎄 25 Xm · Xmas</b><span>北欧松林 · 暖金彩灯</span>
            <div class="el-bar" style="background:linear-gradient(105deg,#2d8a5e,#f4c44e,#d94348)"></div>
          </button>
          <button type="button" class="el-btn" data-val="off" data-active="false" style="--c:#60a5fa;grid-column:span 2;">
            <b>Default · 原生</b><span>关闭主题壁纸（保留粒子/猫娘）</span>
            <div class="el-bar" style="background:rgba(148,163,184,0.4)"></div>
          </button>
        </div>

        <div class="section-title">3. 界面语言 &amp; 壁纸策略</div>
        <div class="pill-row" id="langPills" style="margin-bottom:6px;">
          <button type="button" class="pill" data-val="auto" data-active="true">自动语言 (Auto)</button>
          <button type="button" class="pill" data-val="zh" data-active="false">简体中文</button>
          <button type="button" class="pill" data-val="en" data-active="false">English</button>
        </div>
        <div class="pill-row" id="wallpaperPills">
          <button type="button" class="pill" data-val="auto" data-active="true">自动退让</button>
          <button type="button" class="pill" data-val="home" data-active="false">常驻立绘</button>
          <button type="button" class="pill" data-val="chat" data-active="false">仅轨道</button>
          <button type="button" class="pill" data-val="off" data-active="false">关壁纸</button>
        </div>
        <label class="toggle-row"><span>Agent 生成主题自动投用 (v4.1)</span><input type="checkbox" id="optAutoApply" checked /></label>

        <div id="allinoneOpts">
          <div class="section-title">4. 输入框粒子风格 (v4.1 模式联动)</div>
          <div class="pill-row" id="particlePills">
            <button type="button" class="pill" data-val="auto" data-active="true">自动跟随</button>
            <button type="button" class="pill" data-val="snow" data-active="false">冬雪</button>
            <button type="button" class="pill" data-val="sakura" data-active="false">樱花</button>
            <button type="button" class="pill" data-val="christmas" data-active="false">🎄 圣诞</button>
            <button type="button" class="pill" data-val="carbon" data-active="false">碳晶 C</button>
            <button type="button" class="pill" data-val="neon" data-active="false">霓虹 Ne</button>
            <button type="button" class="pill" data-val="helium" data-active="false">氦泡 He</button>
          </div>

          <div class="section-title">5. 特效与桌宠开关</div>
          <label class="toggle-row"><span>启用粒子与上下文脊</span><input type="checkbox" id="optSnow" checked /></label>
          <label class="toggle-row"><span>输入框边角光霜</span><input type="checkbox" id="optFrost" checked /></label>
          <label class="toggle-row"><span>6 态 Gemini 猫娘桌宠</span><input type="checkbox" id="optCat" checked /></label>
          <label class="toggle-row"><span>60fps 高帧率模式</span><input type="checkbox" id="optFps" /></label>
        </div>

        <div id="elementsOpts" style="display:none;">
          <div class="section-title">4. 独立版选项</div>
          <label class="toggle-row"><span>开启同色迷你猫娘状态卡</span><input type="checkbox" id="optMiniPet" checked /></label>
        </div>

        <div class="out-box">
          <div class="section-title" style="margin:0;">生成的专属 Shadowrocket 模块链接</div>
          <code class="url-code" id="outUrl"></code>
          <div class="btn-row">
            <a class="btn btn-primary" id="srInstallBtn" href="#">一键安装到 Shadowrocket</a>
            <button type="button" class="btn btn-sec" id="copyBtn">复制链接</button>
          </div>
          <div class="btn-row">
            <a class="btn btn-sec" id="viewModBtn" href="#" target="_blank" rel="noopener">查看 .sgmodule</a>
            <a class="btn btn-sec" id="usBtn" href="#" target="_blank" rel="noopener">下载油猴脚本</a>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const ORIGIN = ${safeOrigin};
      const THEMES = {
        carbon: {
          label: '06 C · Carbon', bg: '#1B1C20', fg: '#C6C8CE', sidebar: 'rgba(28,29,34,0.90)',
          card: 'rgba(33,35,41,0.84)', cardStrong: 'rgba(38,40,48,0.90)', code: 'rgba(22,23,28,0.88)',
          border: '#C8D0E01A', borderStrong: '#C8D0E02E', cardBorder: '#E2C07D26', cardBorderStrong: '#E2C07D44',
          brand: '#E2B767', spectrum: 'linear-gradient(105deg,#5a8dee,#8ea8e8 36%,#e2b767 74%,#f2d599)',
          stops: ['#5A8DEE', '#E2B767', '#F2D599'], bgEffect: 'none'
        },
        neon: {
          label: '10 Ne · Neon', bg: '#1A1C25', fg: '#C6C8D2', sidebar: 'rgba(27,29,39,0.90)',
          card: 'rgba(32,35,48,0.84)', cardStrong: 'rgba(38,41,56,0.90)', code: 'rgba(22,24,34,0.88)',
          border: '#B89CF51C', borderStrong: '#B89CF533', cardBorder: '#EB7C8E2A', cardBorderStrong: '#EB7C8E4C',
          brand: '#FF626E', spectrum: 'linear-gradient(105deg,#9b8aff,#e47eb8 38%,#ff626e 72%,#ffa86b)',
          stops: ['#9B8AFF', '#FF626E', '#FFA86B'], bgEffect: 'none'
        },
        helium: {
          label: '02 He · Helium', bg: '#C4CDDB', fg: '#262D40', sidebar: 'rgba(198,207,221,0.90)',
          card: 'rgba(216,223,233,0.86)', cardStrong: 'rgba(222,228,238,0.92)', code: 'rgba(228,234,243,0.92)',
          border: '#355FA83A', borderStrong: '#355FA856', cardBorder: '#355FA850', cardBorderStrong: '#355FA86C',
          brand: '#3B71DC', spectrum: 'linear-gradient(105deg,#42b4e6,#3b71dc 42%,#8e9bf0 70%,#e4b457)',
          stops: ['#42B4E6', '#3B71DC', '#E4B457'], bgEffect: 'none'
        },
        christmas: {
          label: '🎄 25 Xm · Christmas', bg: '#111D18', fg: '#EAE4D7', sidebar: 'rgba(18,33,27,0.92)',
          card: 'rgba(25,43,36,0.86)', cardStrong: 'rgba(31,52,43,0.92)', code: 'rgba(15,28,23,0.88)',
          border: '#F4C44E22', borderStrong: '#F4C44E3A', cardBorder: '#F4C44E30', cardBorderStrong: '#F4C44E52',
          brand: '#F4C44E', spectrum: 'linear-gradient(105deg,#2d8a5e,#f4c44e 46%,#d94348 80%,#ffdf8e)',
          stops: ['#2D8A5E', '#F4C44E', '#D94348', '#FFDF8E'], bgEffect: 'christmas', chatEffect: 'christmas'
        },
        off: {
          label: 'Default', bg: '#14161d', fg: '#e2e6f0', sidebar: 'rgba(22,24,32,0.92)',
          card: 'rgba(28,31,40,0.90)', cardStrong: 'rgba(34,37,48,0.94)', code: 'rgba(16,18,24,0.92)',
          border: 'rgba(148,163,184,0.2)', borderStrong: 'rgba(148,163,184,0.32)', cardBorder: 'rgba(148,163,184,0.24)',
          cardBorderStrong: 'rgba(96,165,250,0.45)', brand: '#60a5fa',
          spectrum: 'linear-gradient(90deg,#60a5fa,#a78bfa,#f472b6)',
          stops: ['#60A5FA', '#A78BFA'], bgEffect: 'none'
        }
      };

      const SAMPLES = {
        aurora: {
          $agyTheme: 1, id: 'deep-aurora', label: '深海极光', mode: 'dark',
          seeds: { background: '#0E1525', foreground: '#D6E2F5', primary: '#2DD4BF', sidebar: '#10182B', card: '#162238', cardBorder: '#2DD4BF33', cardBorderStrong: '#2DD4BF55' },
          palette: { brand: '#2DD4BF', accent: '#38BDF8', spectrum: ['#2DD4BF', '#38BDF8', '#818CF8', '#C084FC'] },
          wallpaper: { preset: 'none', bgEffect: 'aurora', chatEffect: 'orbitals', opacity: 0.92 },
          particles: 'carbon'
        },
        rain: {
          $agyTheme: 1, id: 'cyber-rain', label: '赛博雨夜', mode: 'dark',
          seeds: { background: '#11121F', foreground: '#E0D9FF', primary: '#F43F5E', sidebar: '#141526', card: '#1B1C33', cardBorder: '#F43F5E38', cardBorderStrong: '#38BDF866' },
          palette: { brand: '#F43F5E', accent: '#38BDF8', spectrum: ['#38BDF8', '#A855F7', '#F43F5E'] },
          wallpaper: { preset: 'none', bgEffect: 'rain', chatEffect: 'orbitals', opacity: 0.9 },
          particles: 'neon'
        },
        matcha: {
          $agyTheme: 1, id: 'kyoto-matcha', label: '京都抹茶', mode: 'light',
          seeds: { background: '#DCE5D7', foreground: '#233326', primary: '#4D8B55', sidebar: '#D2DEC9', card: '#E8EFE4', cardBorder: '#4D8B5544', cardBorderStrong: '#4D8B5570' },
          palette: { brand: '#4D8B55', accent: '#E08DAC', spectrum: ['#7CB67E', '#4D8B55', '#E08DAC'] },
          wallpaper: { preset: 'none', bgEffect: 'sakura', chatEffect: 'orbitals', opacity: 0.95 },
          particles: 'sakura'
        }
      };

      const state = {
        edition: 'allinone',
        scene: 'home',
        device: 'desktop',
        theme: 'carbon',
        lang: 'auto',
        customPreview: null,
        wallpaper: 'auto',
        particles: 'auto',
        autoApply: true,
        snow: true,
        frost: true,
        cat: true,
        fps: false,
        miniPet: true
      };

      const $ = (id) => document.getElementById(id);
      const pvFrame = $('pvFrame');
      const pvBgImg = $('pvBgImg');
      const pvColImg = $('pvColImg');
      const pvProcCanvas = $('pvProcCanvas');
      const pvGreeting = $('pvGreeting');
      const pvChatBody = $('pvChatBody');
      const pvMiniPet = $('pvMiniPet');
      const pvPetImg = $('pvPetImg');
      pvPetImg.src = ORIGIN + '/catgirl-sheet.webp';
      $('agentJsonInput').value = JSON.stringify(SAMPLES.aurora, null, 2);

      function bindGroup(containerId, key) {
        const box = $(containerId);
        box.addEventListener('click', (ev) => {
          const btn = ev.target.closest('button[data-val]');
          if (!btn) return;
          if (key === 'theme') state.customPreview = null;
          state[key] = btn.getAttribute('data-val');
          box.querySelectorAll('button[data-val]').forEach((b) => {
            b.setAttribute('data-active', b === btn ? 'true' : 'false');
          });
          syncAll();
        });
      }

      bindGroup('sceneSeg', 'scene');
      bindGroup('deviceSeg', 'device');
      bindGroup('editionPills', 'edition');
      bindGroup('themeGrid', 'theme');
      bindGroup('langPills', 'lang');
      bindGroup('wallpaperPills', 'wallpaper');
      bindGroup('particlePills', 'particles');

      $('optAutoApply').addEventListener('change', (e) => { state.autoApply = e.target.checked; syncAll(); });
      $('optSnow').addEventListener('change', (e) => { state.snow = e.target.checked; syncAll(); });
      $('optFrost').addEventListener('change', (e) => { state.frost = e.target.checked; syncAll(); });
      $('optCat').addEventListener('change', (e) => { state.cat = e.target.checked; syncAll(); });
      $('optFps').addEventListener('change', (e) => { state.fps = e.target.checked; syncAll(); });
      $('optMiniPet').addEventListener('change', (e) => { state.miniPet = e.target.checked; syncAll(); });

      function applyJsonPreview(rawText) {
        try {
          const obj = JSON.parse(rawText);
          const s = obj.seeds || {};
          const p = obj.palette || {};
          const w = obj.wallpaper || {};
          const stops = Array.isArray(p.spectrum) && p.spectrum.length >= 2 ? p.spectrum : [p.accent || '#38BDF8', p.brand || s.primary || '#2DD4BF'];
          state.customPreview = {
            label: 'AI · ' + (obj.label || obj.id || 'Custom'),
            bg: s.background || '#121826',
            fg: s.foreground || '#D6E2F5',
            sidebar: s.sidebar || s.background || '#121826',
            card: s.card || '#1A2438',
            cardStrong: s.cardStrong || s.card || '#1F2B42',
            code: s.background || '#0E1420',
            border: s.border || 'rgba(148,163,184,0.22)',
            borderStrong: s.borderStrong || 'rgba(148,163,184,0.34)',
            cardBorder: s.cardBorder || 'rgba(96,165,250,0.3)',
            cardBorderStrong: s.cardBorderStrong || 'rgba(96,165,250,0.52)',
            brand: p.brand || s.primary || '#2DD4BF',
            spectrum: 'linear-gradient(105deg,' + stops.join(',') + ')',
            stops: stops,
            preset: w.preset || 'none',
            bgEffect: w.bgEffect || 'aurora',
            chatEffect: w.chatEffect || 'orbitals'
          };
          $('jsonStatus').textContent = '✓ 已解析并预览自定义主题「' + state.customPreview.label + '」';
          syncAll();
        } catch (err) {
          $('jsonStatus').textContent = '✕ JSON 解析失败：' + err.message;
        }
      }

      $('previewJsonBtn').addEventListener('click', () => applyJsonPreview($('agentJsonInput').value));
      $('sampleAurora').addEventListener('click', () => { $('agentJsonInput').value = JSON.stringify(SAMPLES.aurora, null, 2); applyJsonPreview($('agentJsonInput').value); });
      $('sampleRain').addEventListener('click', () => { $('agentJsonInput').value = JSON.stringify(SAMPLES.rain, null, 2); applyJsonPreview($('agentJsonInput').value); });
      $('sampleMatcha').addEventListener('click', () => { $('agentJsonInput').value = JSON.stringify(SAMPLES.matcha, null, 2); applyJsonPreview($('agentJsonInput').value); });
      $('copyPromptBtn').addEventListener('click', () => {
        const fence = String.fromCharCode(96, 96, 96);
        const prompt = '请为我设计一套 Antigravity 动态主题，输出一个包含 "$agyTheme": 1 的 ' + fence + 'json 代码块（支持 bgEffect: aurora | orbitals | starfield | rain | sakura | bubbles | christmas）：\\n' + fence + 'json\\n' + $('agentJsonInput').value + '\\n' + fence;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(prompt).then(() => {
            $('jsonStatus').textContent = '📋 已复制 /theme 提示词，直接发给 Antigravity Agent 即可自动投用！';
          });
        }
      });

      function buildModuleUrl() {
        const q = new URLSearchParams();
        if (state.edition === 'elements') {
          if (state.theme !== 'carbon') q.set('theme', state.theme);
          if (state.lang !== 'auto') q.set('lang', state.lang);
          if (state.wallpaper !== 'auto') q.set('wallpaper', state.wallpaper);
          if (state.miniPet) q.set('pet', '1');
          if (!state.autoApply) q.set('autoApply', '0');
          const qs = q.toString();
          return ORIGIN + '/gemini-elements.sgmodule' + (qs ? '?' + qs : '');
        }
        if (state.theme !== 'off') q.set('theme', state.theme);
        if (state.lang !== 'auto') q.set('lang', state.lang);
        if (state.wallpaper !== 'auto') q.set('wallpaper', state.wallpaper);
        if (state.particles !== 'auto') q.set('particles', state.particles);
        if (!state.autoApply) q.set('autoApply', '0');
        if (!state.snow) q.set('snow', '0');
        if (!state.frost) q.set('frost', '0');
        if (!state.cat) q.set('cat', '0');
        if (state.fps) q.set('fps', '60');
        const qs = q.toString();
        return ORIGIN + '/antigravity-snow.sgmodule' + (qs ? '?' + qs : '');
      }

      function syncAll() {
        const t = state.customPreview || THEMES[state.theme] || THEMES.carbon;
        pvFrame.setAttribute('data-device', state.device);
        const setVar = (k, v) => pvFrame.style.setProperty(k, v);
        setVar('--pv-bg', t.bg);
        setVar('--pv-fg', t.fg);
        setVar('--pv-sidebar', t.sidebar);
        setVar('--pv-card', t.card);
        setVar('--pv-card-strong', t.cardStrong);
        setVar('--pv-code', t.code);
        setVar('--pv-border', t.border);
        setVar('--pv-border-strong', t.borderStrong);
        setVar('--pv-card-border', t.cardBorder);
        setVar('--pv-card-border-strong', t.cardBorderStrong);
        setVar('--pv-brand', t.brand);
        setVar('--pv-spectrum', t.spectrum);
        document.documentElement.style.setProperty('--brand', t.brand);

        const effScene = state.wallpaper === 'auto' ? state.scene : state.wallpaper;
        pvGreeting.style.display = state.scene === 'home' ? 'block' : 'none';
        pvChatBody.style.display = state.scene === 'chat' ? 'flex' : 'none';
        $('pvBadge').textContent = t.label;

        const svgThemeKey = state.customPreview
          ? (t.preset !== 'none' && t.preset !== 'christmas' ? t.preset : 'off')
          : (state.theme === 'christmas' ? 'off' : state.theme);
        if (svgThemeKey === 'off' || effScene === 'off') {
          pvBgImg.style.opacity = '0';
          pvColImg.style.opacity = '0';
        } else if (effScene === 'home') {
          pvBgImg.setAttribute('data-scene', 'home');
          pvBgImg.src = ORIGIN + '/themes/home-' + svgThemeKey + '.svg';
          pvBgImg.style.opacity = svgThemeKey === 'helium' ? '1' : '0.92';
          pvColImg.style.opacity = '0';
        } else {
          pvBgImg.setAttribute('data-scene', 'chat');
          pvBgImg.src = ORIGIN + '/themes/chat-' + svgThemeKey + '.svg';
          pvBgImg.style.opacity = '0.95';
          pvColImg.src = ORIGIN + '/themes/chatcol-' + svgThemeKey + '.svg';
          pvColImg.style.opacity = '0.92';
        }

        const activeProc = effScene !== 'off'
          ? (effScene === 'home' ? (t.bgEffect || 'none') : (t.chatEffect || 'none'))
          : 'none';
        pvProcCanvas.style.display = activeProc && activeProc !== 'none' ? 'block' : 'none';

        $('allinoneOpts').style.display = state.edition === 'allinone' ? 'block' : 'none';
        $('elementsOpts').style.display = state.edition === 'elements' ? 'block' : 'none';
        pvMiniPet.style.display = (state.edition === 'elements' && state.miniPet && state.theme !== 'off') ? 'flex' : 'none';

        const modUrl = buildModuleUrl();
        $('outUrl').textContent = modUrl;
        $('srInstallBtn').href = 'shadowrocket://install?module=' + encodeURIComponent(modUrl);
        $('viewModBtn').href = modUrl;
        $('usBtn').href = ORIGIN + (state.edition === 'elements' ? '/gemini-chan-elements.user.js' : '/antigravity-remote-snow.user.js');
      }

      $('copyBtn').addEventListener('click', () => {
        const text = $('outUrl').textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => {
            $('copyBtn').textContent = '已复制 ✓';
            setTimeout(() => { $('copyBtn').textContent = '复制链接'; }, 1400);
          });
        }
      });

      const canvas = $('pvCanvas');
      const ctx = canvas.getContext('2d');
      const pCtx = pvProcCanvas.getContext('2d');
      const pts = Array.from({ length: 28 }, (_, i) => ({
        x: Math.random(), y: Math.random(), r: 1.3 + Math.random() * 2.2, vy: 0.14 + Math.random() * 0.24, ph: i * 0.9
      }));

      function drawLoop(ts) {
        const tSec = ts / 1000;
        const activeT = state.customPreview || THEMES[state.theme] || THEMES.carbon;
        // 1. Procedural wallpaper preview for Christmas & custom Agent JSON
        if (pvProcCanvas.style.display === 'block') {
          const pw = pvProcCanvas.clientWidth || 500;
          const ph = pvProcCanvas.clientHeight || 500;
          if (pvProcCanvas.width !== pw || pvProcCanvas.height !== ph) { pvProcCanvas.width = pw; pvProcCanvas.height = ph; }
          pCtx.clearRect(0, 0, pw, ph);
          const effScene = state.wallpaper === 'auto' ? state.scene : state.wallpaper;
          const eff = effScene === 'home' ? (activeT.bgEffect || 'none') : (activeT.chatEffect || 'none');
          const stops = activeT.stops || ['#2DD4BF', '#38BDF8'];
          pCtx.save();
          pCtx.globalAlpha = effScene === 'chat' ? 0.42 : 0.88;
          if (eff === 'christmas') {
            const cols = ['#F4C44E', '#E05258', '#3EB87B', '#FFF0B8'];
            for (let i = 1; i < 12; i++) {
              const lx = (i / 12) * pw;
              const ly = 14 + Math.sin((i / 12) * Math.PI) * 16 + Math.sin(tSec + i) * 2;
              const tw = 0.5 + 0.5 * Math.sin(tSec * 2.2 + i * 1.3);
              pCtx.fillStyle = cols[i % cols.length];
              pCtx.globalAlpha = 0.35 + 0.65 * tw;
              pCtx.beginPath(); pCtx.arc(lx, ly, 3.2, 0, Math.PI * 2); pCtx.fill();
            }
            pCtx.globalAlpha = 0.72;
            for (let i = 0; i < pts.length; i++) {
              const sx = ((pts[i].x + Math.sin(tSec + pts[i].ph) * 0.02) % 1 + 1) % 1 * pw;
              const sy = ((pts[i].y + tSec * 0.07) % 1) * ph;
              pCtx.fillStyle = i % 5 === 0 ? '#F4C44E' : '#FFFBF0';
              pCtx.beginPath(); pCtx.arc(sx, sy, i % 5 === 0 ? 2.4 : 1.5, 0, Math.PI * 2); pCtx.fill();
            }
          } else if (eff === 'aurora') {
            for (let b = 0; b < 3; b++) {
              const g = pCtx.createLinearGradient(0, ph * (0.15 + b * 0.14), 0, ph * (0.45 + b * 0.14));
              g.addColorStop(0, 'transparent');
              g.addColorStop(0.5, stops[b % stops.length] + '55');
              g.addColorStop(1, 'transparent');
              pCtx.fillStyle = g;
              pCtx.beginPath();
              pCtx.moveTo(0, ph);
              for (let x = 0; x <= pw; x += 24) {
                pCtx.lineTo(x, ph * (0.24 + b * 0.14) + Math.sin(x * 0.008 + tSec * (0.6 + b * 0.2) + b) * 32);
              }
              pCtx.lineTo(pw, ph);
              pCtx.closePath();
              pCtx.fill();
            }
          } else if (eff === 'rain') {
            pCtx.lineWidth = 1.2;
            for (let i = 0; i < pts.length; i++) {
              const rx = ((pts[i].x + tSec * 0.08) % 1) * pw;
              const ry = ((pts[i].y + tSec * 0.5) % 1) * ph;
              pCtx.strokeStyle = stops[i % stops.length];
              pCtx.beginPath(); pCtx.moveTo(rx, ry); pCtx.lineTo(rx + 4, ry + 22); pCtx.stroke();
            }
          } else {
            for (let k = 0; k < 2; k++) {
              pCtx.strokeStyle = stops[k % stops.length];
              pCtx.beginPath();
              pCtx.ellipse(pw * 0.65, ph * 0.38, 120 + k * 55, 42 + k * 20, -0.35 + k * 0.5, 0, Math.PI * 2);
              pCtx.stroke();
            }
          }
          pCtx.restore();
        }

        // 2. Composer particle preview
        const w = canvas.clientWidth || 400;
        const h = canvas.clientHeight || 76;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        ctx.clearRect(0, 0, w, h);

        if (state.edition === 'allinone' && state.snow) {
          const mode = state.particles === 'auto'
            ? (['carbon', 'neon', 'helium', 'christmas'].includes(state.theme) ? state.theme : 'snow')
            : state.particles;
          const rising = mode === 'carbon' || mode === 'neon' || mode === 'helium';
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i];
            if (rising) {
              p.y -= p.vy * 0.012;
              if (p.y < 0) { p.y = 1; p.x = Math.random(); }
            } else {
              p.y += p.vy * 0.014;
              if (p.y > 1) { p.y = 0; p.x = Math.random(); }
            }
            const px = (p.x * w + Math.sin(tSec * 1.4 + p.ph) * 8 + w) % w;
            const py = p.y * h;
            ctx.globalAlpha = Math.max(0.05, Math.sin(p.y * Math.PI) * 0.85);
            if (mode === 'carbon') {
              ctx.fillStyle = i % 2 === 0 ? '#F2D99B' : '#B8CCFF';
              ctx.beginPath(); ctx.moveTo(px, py - p.r * 1.6); ctx.lineTo(px + p.r, py); ctx.lineTo(px, py + p.r * 1.6); ctx.lineTo(px - p.r, py); ctx.closePath(); ctx.fill();
            } else if (mode === 'neon') {
              ctx.fillStyle = i % 3 === 0 ? '#FF626E' : i % 3 === 1 ? '#B89CF5' : '#FFA86B';
              ctx.fillRect(px, py - p.r * 1.4, 1.4, p.r * 2.8);
            } else if (mode === 'helium') {
              ctx.strokeStyle = i % 3 === 0 ? '#D89B32' : '#3B71DC';
              ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, p.r * 1.3, 0, Math.PI * 2); ctx.stroke();
            } else if (mode === 'sakura') {
              ctx.fillStyle = i % 2 === 0 ? '#FFC2DA' : '#FFF0F6';
              ctx.beginPath(); ctx.ellipse(px, py, p.r * 1.4, p.r * 0.8, tSec + p.ph, 0, Math.PI * 2); ctx.fill();
            } else if (mode === 'christmas') {
              ctx.fillStyle = i % 4 === 0 ? '#F4C44E' : i % 4 === 1 ? '#E05258' : i % 4 === 2 ? '#3EB87B' : '#FFFBF0';
              ctx.beginPath(); ctx.arc(px, py, p.r * (i % 4 === 0 ? 1.25 : 0.95), 0, Math.PI * 2); ctx.fill();
            } else {
              ctx.fillStyle = state.theme === 'helium' ? '#7EAEE2' : '#FFFFFF';
              ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2); ctx.fill();
            }
          }
          ctx.globalAlpha = 1;
        }
        requestAnimationFrame(drawLoop);
      }

      syncAll();
      requestAnimationFrame(drawLoop);
    })();
  </script>
</body>
</html>`;
}
