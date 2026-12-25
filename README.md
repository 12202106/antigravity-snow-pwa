# Antigravity 4.0 Agent `/theme`, Elements, Particles, Studio & Gemini Catgirl FX (iOS / iPadOS PWA & Web)

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0_(NO_CLAUDE)-blue.svg)](./LICENSE)

在 **iPhone / iPad（Safari 及主屏幕独立 PWA）** 与桌面网页版的 Antigravity（`https://antigravity.google.com/`）上，提供 **Shadowrocket MITM 极低内存注入 + 油猴脚本** 双版本：

- **v4.0 · Agent `/theme` 对话实时编主题 + 自动投用 + 程序化动态壁纸引擎**（复刻 Antigravity 2.0 `/theme` 体验）：
  - **严格白名单 `$agyTheme` 协议（零原始 CSS/JS 注入）**：在面板一键点「✨ 让 Agent 生成主题」或「🎨 微调当前主题」，Agent 回复包含 `$agyTheme` 的 JSON 代码块后，页面自动注入 **「✦ 一键投用 / ☆ 收藏 / 复制 JSON」** 操作条；
  - **流式生成结束自动投用 + 撤销 Toast**：默认开启 `agentAutoApply`（可通过 `?autoApply=0` 或控制面板关闭），待 Agent 流式输出完成后自动应用新主题并弹出可一键撤销的提示条；
  - **6 种程序化 Canvas 2D 动态壁纸**：支持 `aurora`（极光）、`orbitals`（原子轨道）、`starfield`（星野）、`rain`（赛博霓虹雨）、`sakura`（樱吹雪）、`bubbles`（氦气泡），同样支持新对话全屏展示与进入对话后自动退让；
  - **跨脚本共享自定义主题库**：`localStorage` 持久化保存最多 16 套自定义主题，独立版与旗舰版自动互通，并在 `/studio` 内置 **Agent `/theme` JSON 实验室** 实时预览。
- **v3.0–v3.4 · Gemini-chan Elements（Carbon `06 C` / Neon `10 Ne` / Helium `02 He`）动态元素主题与工坊**（复刻自 [@OrangeOrcaDraws/gemini-chan-theme](https://github.com/OrangeOrcaDraws/gemini-chan-theme)）：
  - **新对话主页 2K 零重力动画壁纸 & 进入对话自动退让**：新对话浮空立绘，写代码时自动退让为无角色扫掠轨道与原子徽标；
  - **v3.1 代码块玻璃质感 & 护眼滚动条 + 自动化测试 CI**：代码块圆角玻璃磨砂、iOS 横滑防误触手势、元素色细滚动条，以及 `npm test` + GitHub Actions CI；
  - **v3.3 元素/季节粒子物理引擎**：输入框顶栏粒子支持 **自动跟随当前元素（含自定义主题）** 或手动切换 **冬雪 / Carbon 晶棱 / Neon 640nm 霓虹火花 / Helium 上浮氦气泡 / 春日樱花花瓣**；
  - **v3.4 / v4.0 Worker 可视化主题工坊（`/studio`）**：浏览器内实时切换桌面/iPhone 竖屏、Home/Chat 视图、粒子风格与 Agent `/theme` JSON 实时沙盒，一键生成带参 Shadowrocket 模块链接；
- **全站配色与猫娘/上下文光谱联动**：自动同步全站 16 项元素色板、明暗模式、上下文进度环与光谱条、猫娘星尘与台词气泡；同时提供 **独立轻量主题版**（`gemini-chan-elements.user.js` v2.0 / `gemini-elements.sgmodule`）与 **All-in-One 旗舰版**（v4.0）。

同时提供 **Cloudflare Workers + Shadowrocket 极低内存注入架构**，解决 iOS 主屏幕 PWA 无法加载 Safari 扩展以及 Shadowrocket `NEPacketTunnelProvider` 高水位内存（50MB Jetsam）杀后台的问题。

---

## 核心特性

- **v4.0 Agent `/theme` 对话实时编主题 & 沙盒安全协议**
  - **一键提示词助手**：在面板中点击 **「✨ 让 Agent 生成主题」** 或 **「🎨 微调当前主题」** 自动向输入框填入标准 `$agyTheme` 协议提示词，让 Agent 按自然语言（如「京都抹茶浅色护眼」「赛博霓虹雨夜」）生成或微调当前色板与动效。
  - **严格白名单校验（Trusted Types 安全）**：仅接受固定字段（`$agyTheme` / `id` / `label` / `mode` / `particles` / `seeds` / `palette` / `wallpaper` / `elementCard`），所有颜色均经严格正则校验过滤，零原始 CSS/JS/HTML 注入。
  - **自定义主题库 + 程序化壁纸**：收藏的主题保存在本地 `agy_custom_agent_themes_v1`，可在面板中一键切换或删除，自动联动全站配色、输入框粒子风格、猫娘光晕与 6 种 Canvas 2D 动态壁纸。
- **v3.0 Gemini-chan Elements 元素主题（MITM + 油猴双版 · 边缘缓存 2K 动态 SVG）**
  - **三元素一键切换**：`06 C · Carbon`（暗色石墨金 + 钴蓝）、`10 Ne · Neon`（深靛暗底 + 640nm 绯红霓虹）、`02 He · Helium`（浅色鸽灰冰蓝 + D3 鎏金），并可一键恢复原生默认。
  - **Home / Chat 智能切换**：新对话主页展示 2K 动态立绘；进入对话后平滑退让为无角色轨道背景与原子轨道徽标；也支持在控制面板中手动锁定「自动退让 / 常驻立绘 / 仅轨道 / 关壁纸」。
  - **iPhone 竖屏构图优化**：竖屏窄屏自动居中构图保留 Gemini 酱与悬浮催化器，并在左上角补充玻璃态元素周期表微 HUD（宽屏自动隐藏以使用原图绘制的周期表）。
  - **独立版 vs 旗舰版**：
    - 独立纯主题版：`userscript/gemini-chan-elements.user.js` 与 Worker 端点 `/gemini-elements.sgmodule`（支持开启可选的同色系迷你猫娘状态卡）；
    - All-in-One 旗舰版：`userscript/antigravity-remote-snow.user.js` 与 `/antigravity-snow.sgmodule`（控制浮窗顶部直接切换元素主题，并自动同步猫娘与雪花配色）。
- **v2.1 高清 6 态粉金异瞳 Gemini 猫娘桌宠（WebP 透明立绘 + 像素猫猫双皮肤）**
  - **高清 6 态二次元立绘**：默认使用高清透明 6 态精灵图（蓝紫渐变双丸子长发、呆毛、猫耳、虹彩四角星发卡、粉/金异瞳、星空打歌服与毛绒猫尾），涵盖 **待机呼吸 / 开心跃起 / 捧星思考 / 折耳炸毛 `>_<` / 蜷缩打盹 / 团身翻滚（粉金蚊香眼）** 六种独立立绘，同时保留 **像素猫猫** 风格切换与 **小 / 标准 / 大号** 三档体型调节。
  - **滑屏物理翻滚**：捕获聊天区纵向滚动增量，实时转换为猫娘沿积雪脊线的横向翻滚线速度与角速度，翻滚时自动切换为团身翻滚立绘并踢起雪粒与 Gemini 四角星尾迹，撞到输入框两端带挤压变形弹性回弹。
  - **对话内容与 AI 状态联动**：实时监测 Agent 思考/流式输出状态（流式吐字时切至捧星工作态并兴奋小滚，回合结束自动庆祝跃起翻滚），并识别最新对话关键词实时触发动作（如「打滚/翻滚/猫娘/roll」→ 狂滚一圈、「报错/error/bug」→ 折耳炸毛倒滚、「成功/搞定/好帅」→ 开心转圈、「下雪/`/compact`」→ 玩雪、「晚安/困了」→ 蜷缩打盹 Zzz）。
  - **手势互动**：轻点猫娘跳起打招呼，连戳 3 次炸毛哈气并高速滚走，左右滑动直接甩飞；可独立关闭雪花仅保留猫娘。
- **1:1 复刻本地 AGY 2.0 物理与视觉引擎**
  - **飘雪与圆角积雪**：复刻原生 Mulberry32 噪声波形、自动读取输入框 `borderTopLeftRadius` 弧面贴合、雪花落地高斯微堆积，自动跟随深色 / 浅色主题。
  - **上下文长度驱动积雪**：四级只读上下文识别——优先读取原生 `[data-testid="context-usage-indicator"]` 的 SVG 浮点进度与 `aria-label` 压缩标记，降级读取展开面板 / React Fiber / 对话 DOM 估算（适配 CLI 托管会话）。积雪高度随占比增厚（$3.2 + 8.8 \cdot f^{1.8}\text{ px}$），检测到 `/compact` 时自动爆散 28 粒子并融雪 85%。
  - **输入框边角分形霜花**：在 `.surface-composer-card` 右上与左下角渲染冰雾、冰晶微粒与递归分形霜花，打字时平滑融化，清空后缓慢重凝。
  - **交互抖雪粒子**：打字、点击发送、语音听写或手指轻触/滑过雪脊时自动抖落雪粒与微雾。
- **iPhone / iPad 竖屏与横屏深度适配**
  - 通过 `ResizeObserver` + `visualViewport`（`resize` & `scroll`）+ `orientationchange` + `pageshow`（iOS PWA 后台切回）自动追踪对话框宽度、分屏、侧栏开合与虚拟键盘。
  - 竖屏窄屏（`<= 520px`）自动收紧画布高度（`128px → 92px`，脊线 `72px`）、按宽柔化雪量、动态裁剪左右留白防横向弹性滚动；控制浮窗在窄屏（`<= 480px`）自动切换为带 `env(safe-area-inset-bottom)` 的可滚动底部抽屉；3× Retina 屏 DPR 封顶 `2×`。
  - 节拍智能调频：静止飘雪时保持 ~14fps 省电节拍，猫娘翻滚/跳跃或抖雪粒子激活时瞬间升至 60fps，停稳后自动回落。
- **Shadowrocket 极低内存防杀后台（Cloudflare Workers 分发）**
  - Shadowrocket 侧仅运行 **~1.8 KB** 的 `sr-loader.js`（不持有完整引擎），向 HTML 仅拼接极简 `nonce` 引导代码；完整 `snow.min.js`（约 60 KB，Brotli 压缩后约 17 KB）由 **iOS WebKit 独立进程**直接通过 CORS + ETag (`304`) 向 Cloudflare 拉取。
  - 精准路由正则 `^https:\/\/antigravity\.google\.com\/($|\?|r\/|remote\b|c\/|p\/)` 跳过所有 `/_/` gRPC 流与静态资源，并设 `max-size=163840`（160 KB）硬封顶。
  - **零 CSP 剥离**：复用页面原生 CSP `nonce` 与 `TrustedTypes` 策略，零 `innerHTML` / 零 `eval` / 不触碰 `Object.prototype`（兼容 `Object.seal(Object.prototype)`）。

---

## 目录结构

```text
.
├── userscript/
│   └── antigravity-remote-snow.user.js  # 完整版油猴脚本（Userscripts / Stay / Tampermonkey）
├── src/
│   ├── worker.js                        # Cloudflare Worker 分发服务（含边缘参数处理与安装页）
│   └── generated-assets.js              # 构建产物（由 npm run build 生成）
├── public/                              # 静态文件产物（可直接部署 Cloudflare Pages）
│   ├── snow.min.js                      # Terser 压缩后的雪花 + Gemini 猫娘引擎
│   ├── sr-loader.js                     # Shadowrocket ~1.8KB 极低内存引导脚本
│   ├── shadowrocket-inline.min.js       # 内联压缩备用版
│   ├── antigravity-snow.sgmodule        # Shadowrocket 模块模板
│   └── antigravity-remote-snow.user.js  # 油猴脚本副本
├── scripts/
│   └── build.mjs                        # Terser 压缩与资产打包脚本
├── wrangler.jsonc                       # Cloudflare Workers 部署配置
├── package.json
└── LICENSE                              # MIT + NO CLAUDE License (MITNC-1.0)
```

---

## 快速开始

### 方式一：Safari 浏览器（Userscripts / Stay / Tampermonkey）

1. 在 iPhone / iPad 上安装 **Userscripts**、**Stay** 或 **Tampermonkey for Safari** 扩展。
2. 导入 [`userscript/antigravity-remote-snow.user.js`](./userscript/antigravity-remote-snow.user.js)。
3. 打开 `https://antigravity.google.com/` 即可生效。

### 方式二：iOS 主屏幕 PWA（Cloudflare Workers + Shadowrocket 极低内存版）

1. 安装依赖并部署到你自己的 Cloudflare Workers：
   ```bash
   npm install
   npm run deploy:worker
   ```
2. 在 iPhone / iPad Safari 打开部署后的 Worker 首页（`https://<your-worker>.workers.dev/`），点击 **「在 Shadowrocket 中安装」**，或在 Shadowrocket → 配置 → 模块 中导入：
   ```text
   https://<your-worker>.workers.dev/antigravity-snow.sgmodule
   ```
3. 确认 Shadowrocket 已开启本机 **HTTPS 解密（MITM）**（并信任你自己的根证书）及 **脚本开关**。
4. 重启主屏幕上的 Antigravity PWA 即可生效（已安装 v1.x 模块的用户直接刷新 PWA 即可自动热更新至 v2.0）。

> **边缘预设参数**：可在模块 URL 后附加查询参数动态调整默认效果，例如：
> `https://<your-worker>.workers.dev/antigravity-snow.sgmodule?depth=1.6&catStyle=pixel&fps=60`
>
> | 参数 | 取值 | 说明 |
> | --- | --- | --- |
> | `theme` | `carbon` / `neon` / `helium` / `off` | 默认 Gemini-chan Elements 元素主题 |
> | `wallpaper` | `auto` / `home` / `chat` / `off` | 壁纸模式：自动退让 / 常驻立绘 / 仅轨道 / 关闭 |
> | `particles` | `auto` / `snow` / `carbon` / `neon` / `helium` / `sakura` | 粒子风格：自动跟随元素 / 冬雪 / 碳晶 / 霓虹 / 氦泡 / 樱花 |
> | `autoApply` | `1` / `0` | v4.0 Agent `/theme` JSON 代码块流式结束后是否自动投用（默认 `1`） |
> | `pet` | `1` / `0` | （仅独立版 `/gemini-elements.sgmodule`）开关同色迷你猫娘状态卡 |
> | `cat` | `1` / `0` | 开关粉金异瞳 Gemini 猫娘桌宠（默认 `1`） |
> | `catStyle` | `chibi` / `pixel` | 猫娘风格：`chibi` 高清 6 态立绘 / `pixel` 像素猫猫 |
> | `catSize` | `sm` / `md` / `lg` | 猫娘体型：小 / 标准 / 大号（默认 `md`） |
> | `catRoll` | `1` / `0` | 开关随滑屏与对话内容实时翻滚（默认 `1`） |
> | `catBubbles` | `1` / `0` | 开关猫娘台词气泡（默认 `1`） |
> | `depth` | `0.6` – `2.6` | 积雪厚度倍率（默认 `1.0`） |
> | `fps` | `60` / `14` | `60` 开启高帧率，`14` 为原版节能节拍 |
> | `frost` | `1` / `0` | 开关输入框边角霜花 |
> | `snow` | `1` / `0` | 开关飘雪与积雪（可关雪仅留猫娘） |
> | `puffs` | `1` / `0` | 开关打字/触摸抖雪粒子 |
> | `cap` | `16000` – `2000000` | 无原生上下文环时的估算上限（默认 `128000`） |

### 方式三：Cloudflare Pages 静态部署

```bash
npm install
npm run deploy:pages
```
将 `public/antigravity-snow.sgmodule`、`public/gemini-elements.sgmodule` 与 loader 中的占位域名替换为你的域名即可使用。

---

## v4.0 Agent `/theme` 协议（`$agyTheme`）

当 Agent 在对话中输出包含 `"$agyTheme": 1` 的 JSON 代码块时，脚本会通过严格白名单校验自动挂载 **「✦ 一键投用 / ☆ 收藏 / 复制 JSON」** 操作条；开启自动投用时，待流式生成结束即自动切换并弹出撤销 Toast：

```json
{
  "$agyTheme": 1,
  "id": "deep-aurora",
  "label": "Deep Aurora",
  "mode": "dark",
  "particles": "snow",
  "seeds": {
    "background": "#070c18",
    "foreground": "#f1f5f9",
    "primary": "#7dd3fc",
    "sidebar": "#0b1120",
    "card": "#0f172a"
  },
  "palette": {
    "brand": "#7dd3fc",
    "accent": "#a78bfa",
    "secondary": "#38bdf8",
    "spectrum": ["#7dd3fc", "#a78bfa", "#34d399"]
  },
  "wallpaper": {
    "preset": "none",
    "bgEffect": "aurora",
    "chatEffect": "orbitals",
    "opacity": 0.92
  },
  "elementCard": {
    "num": "79",
    "symbol": "Au",
    "name": "AURORA"
  }
}
```

- `wallpaper.bgEffect` / `chatEffect` 支持：`none` / `aurora`（极光） / `orbitals`（原子轨道） / `starfield`（星野） / `rain`（霓虹雨） / `sakura`（樱吹雪） / `bubbles`（氦气泡）
- `wallpaper.preset` 支持：`none` / `carbon` / `neon` / `helium`
- `particles` 支持：`auto` / `snow` / `carbon` / `neon` / `helium` / `sakura`

---

## 交互提示

- **让 Agent 实时编主题**：在控制面板点击 **「✨ 让 Agent 生成主题」** 或 **「🎨 微调当前主题」**，按提示输入风格描述发送给 Agent，回复完成即自动投用并可一键撤销或收藏。
- **切换元素主题**：在独立版点击右下角元素胶囊（`06 C` / `10 Ne` / `02 He`），或在旗舰版点击输入框右上角按钮打开面板，即可在 **Carbon / Neon / Helium / 自定义主题 / 默认** 间秒切。
- **上下滑动聊天记录**：猫娘会随滑屏速度与方向在积雪脊线上实时翻滚，滚过之处踢起元素同色星光与雪花。
- **在对话中发「打滚 / 翻滚 / 猫娘 / 报错 / 成功 / 晚安」**：猫娘立刻做出翻滚、炸毛、庆祝或打盹反应。
- **轻点 / 连戳 / 甩飞猫娘**：轻点跳起卖萌、连戳 3 次炸毛哈气滚走、左右滑动甩飞弹墙。
- **轻触 / 滑动雪脊**：局部扫雪并产生雪雾粒子。

---

## 致谢与许可证

- **Gemini-chan Elements 主题配色、动态 SVG 壁纸与立绘致谢**：源自 [@OrangeOrcaDraws/gemini-chan-theme](https://github.com/OrangeOrcaDraws/gemini-chan-theme) 与 [@OrangeOrcaDraws/gemini-chan-antigravity-pet](https://github.com/OrangeOrcaDraws/gemini-chan-antigravity-pet)（配置与 SVG 动画采用 MIT 许可；Gemini-chan 美术立绘与壁纸版权归 `@OrangeOrcaDraws` 所有，遵循 CC BY-NC-SA 4.0 个人主题使用许可）。
- 本项目代码采用 **[MIT + NO CLAUDE License (MITNC-1.0)](./LICENSE)**（`LicenseRef-MITNC-1.0`，源自 [the-shop/mitnc](https://github.com/the-shop/mitnc)）：向除 Anthropic, PBC 及其关联方/爬虫/训练管线外的所有个人与实体授予 MIT 风格许可，独立开发者可自由使用、修改与分发。详情请参阅 [`LICENSE`](./LICENSE)。
