# Antigravity 2.0 Snow & Frost FX (iOS / iPadOS PWA & Web)

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0_(NO_CLAUDE)-blue.svg)](./LICENSE)

在 **iPhone / iPad（Safari 及主屏幕独立 PWA）** 的 Antigravity Remote Control（`https://antigravity.google.com/`）网页上，1:1 复刻本地桌面版 **Antigravity 2.0** 的冬季粒子特效：飘雪、随上下文长度变化的圆角积雪、`/compact` 融雪爆散、输入框边角分形霜花、打字/发送/触控抖雪粒子。

同时提供 **Cloudflare Workers + Shadowrocket 极低内存注入架构**，解决 iOS 主屏幕 PWA 无法加载 Safari 扩展以及 Shadowrocket `NEPacketTunnelProvider` 高水位内存（50MB Jetsam）杀后台的问题。

---

## 核心特性

- **1:1 复刻本地 AGY 2.0 物理与视觉引擎**
  - **飘雪与圆角积雪**：复刻原生 Mulberry32 噪声波形、自动读取输入框 `borderTopLeftRadius` 弧面贴合、雪花落地高斯微堆积，自动跟随深色 / 浅色主题。
  - **上下文长度驱动积雪**：四级只读上下文识别——优先读取原生 `[data-testid="context-usage-indicator"]` 的 SVG 浮点进度与 `aria-label` 压缩标记，降级读取展开面板 / React Fiber / 对话 DOM 估算（适配 CLI 托管会话）。积雪高度随占比增厚（$3.2 + 8.8 \cdot f^{1.8}\text{ px}$），检测到 `/compact` 时自动爆散 28 粒子并融雪 85%。
  - **输入框边角分形霜花**：在 `.surface-composer-card` 右上与左下角渲染冰雾、冰晶微粒与递归分形霜花，打字时平滑融化，清空后缓慢重凝。
  - **交互抖雪粒子**：打字、点击发送、语音听写或手指轻触/滑过雪脊时自动抖落雪粒与微雾。
- **iPhone / iPad 竖屏与横屏深度适配**
  - 通过 `ResizeObserver` + `visualViewport`（`resize` & `scroll`）+ `orientationchange` + `pageshow`（iOS PWA 后台切回）自动追踪对话框宽度、分屏、侧栏开合与虚拟键盘。
  - 竖屏窄屏（`<= 520px`）自动收紧画布高度（`124px → 84px`，脊线 `64px`）、按宽柔化雪量、动态裁剪左右留白防横向弹性滚动；控制浮窗在窄屏（`<= 480px`）自动切换为带 `env(safe-area-inset-bottom)` 的底部抽屉（Bottom Sheet）；3× Retina 屏 DPR 封顶 `2×`。
- **Shadowrocket 极低内存防杀后台（Cloudflare Workers 分发）**
  - Shadowrocket 侧仅运行 **~1.8 KB** 的 `sr-loader.js`（不持有完整雪花引擎），向 HTML 仅拼接 ~660 字节的 `nonce` 引导代码；完整 `snow.min.js` 由 **iOS WebKit 独立进程**直接通过 CORS + ETag (`304`) 向 Cloudflare 拉取。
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
│   ├── snow.min.js                      # Terser 压缩后的雪花核心引擎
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
4. 重启主屏幕上的 Antigravity PWA 即可生效。

> **边缘预设参数**：可在模块 URL 后附加查询参数动态调整默认效果，例如：
> `https://<your-worker>.workers.dev/antigravity-snow.sgmodule?depth=1.6&fps=60`
>
> | 参数 | 取值 | 说明 |
> | --- | --- | --- |
> | `depth` | `0.6` – `2.6` | 积雪厚度倍率（默认 `1.0`） |
> | `fps` | `60` / `14` | `60` 开启高帧率，`14` 为原版节能节拍 |
> | `frost` | `1` / `0` | 开关输入框边角霜花 |
> | `snow` | `1` / `0` | 开关飘雪与积雪 |
> | `puffs` | `1` / `0` | 开关打字/触摸抖雪粒子 |
> | `cap` | `16000` – `2000000` | 无原生上下文环时的估算上限（默认 `128000`） |

### 方式三：Cloudflare Pages 静态部署

```bash
npm install
npm run deploy:pages
```
将 `public/antigravity-snow.sgmodule` 与 `public/sr-loader.js` 中的占位域名替换为你的 Pages 域名即可使用。

---

## 交互提示

- **轻触 / 滑动雪脊**：局部扫雪并产生雪雾粒子。
- **点击右上角半透明 `❄` 按钮**（或**双击雪脊**）：打开控制浮窗（竖屏为底部抽屉），可查看实时上下文占比、数据来源、对话框宽度，自由切换特效或一键测试「抖落雪花」「模拟 `/compact` 融雪」。

---

## 许可证

本项目采用 **[MIT + NO CLAUDE License (MITNC-1.0)](./LICENSE)**（`LicenseRef-MITNC-1.0`，源自 [the-shop/mitnc](https://github.com/the-shop/mitnc)）：向除 Anthropic, PBC 及其关联方/爬虫/训练管线外的所有个人与实体授予 MIT 风格许可，独立开发者可自由使用、修改与分发。详情请参阅 [`LICENSE`](./LICENSE)。
