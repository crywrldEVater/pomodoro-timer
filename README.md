# 番茄时钟

一个 macOS 上的小番茄钟。Electron + 原生 HTML/CSS/JS，界面全部由 CSS 实现，没有外部字体、图片、CDN 或第三方 UI 库，**断网也能用**。

窗口固定 **280×320**（内容区 280×292），默认置顶、不挡屏幕其他内容，适合放在屏幕角落或画中画旁边学习用。打开时自动回到上次的位置。

## 8 套皮肤

8 套皮肤共用同一套 DOM，只切换 `body` 上的 `theme-*` class，按钮位置和点击区域完全一致（右上「设置」46×32，底部「开始」72×36 /「重置」60×36 /「跳过休息」88×36）。剩余比例由 JS 写入隐藏 CSS 变量 `--p`（0–1），各皮肤的进度表现都由它驱动。

| 皮肤 | 母题与独有的计时表现 | 截图 |
| --- | --- | --- |
| 极简白 `theme-minimal` | 纯数字 + 细线进度条 | ![](shots/final-minimal.png) |
| 磨砂玻璃 `theme-glass` | macOS 原生 vibrancy（under-window）+ 环形进度圈 | ![](shots/final-glass.png) |
| 复古掌机 `theme-pixel` | 灰绿机身 + LCD 屏（60px 等宽数字、网格噪点、DOT MATRIX 印字）+ 掌机配色按键 | ![](shots/final-pixel.png) |
| 战甲 HUD `theme-hud` | 金红分段弧仪表 + 放射刻度圈 + 刻度尺 + 切角按钮 | ![](shots/final-hud.png) |
| 磁带机 `theme-cassette` | 磁带外壳 + 标签上的数字 + 两个卷带盘半径随剩余比例变化 | ![](shots/final-cassette.png) |
| 沙漏 `theme-hourglass` | 上下玻璃腔沙量随进度变化，仅运行中显示流沙线 | ![](shots/final-hourglass.png) |
| 翻页钟 `theme-flip` | 四张独立数字卡，数字变化时触发翻页动画 | ![](shots/final-flip.png) |
| 机械秒表 `theme-stopwatch` | 表盘刻度 + 红秒针按剩余比例旋转 + 分针 + 表冠 + 数字窗口 | ![](shots/final-stopwatch.png) |

## 功能

- **计时**：25 分钟专注 / 5 分钟短休息 / 20 分钟长休息，设置里可改为 1–99 分钟；每完成 4 个番茄进入长休息。
- **时间戳基准计时**：记录 `Date.now()` 起点，每次 tick 用差值反算剩余时间，不做计数累加；`webPreferences.backgroundThrottling: false`，主进程 `powerMonitor.on('resume')` 和页面 `visibilitychange` 都会在唤醒 / 恢复可见后立即对齐剩余时间，睡眠和后台都不会漂移。
- **操作**：开始 / 暂停、重置、跳过休息（专注中点击会跳到短休息并暂停）、状态显示「专注中 / 短休息 / 长休息」、完成番茄计数、到时系统通知、窗口置顶开关。
- **设置持久化**：时长、通知、置顶、当前皮肤全部存 `localStorage`；窗口位置写入 `userData/window.json`，下次打开自动恢复（并校验显示器范围，换屏幕不会跑到画面外）。
- **设置面板**为覆盖式面板，不改变窗口尺寸。

## 技术栈

| 项 | 内容 |
| --- | --- |
| 运行时 | Electron 37（macOS arm64） |
| 界面 | 原生 HTML / CSS / JS，纯 CSS 绘制全部界面 |
| 进程通信 | `ipcRenderer` → `notify` / `top` / `glass` / `resume` |
| 打包 | electron-builder 26 + ad-hoc codesign |

## 目录结构

```
.
├── main.js               # Electron 主进程：280×320 窗口、窗口位置记忆、IPC、powerMonitor
├── index.html            # 共用 DOM + 全部渲染逻辑（计时、通知、设置、皮肤切换、--p、翻页动画）
├── styles.css            # 基础变量 + 共用布局 + 8 套皮肤 + 设置面板
├── package.json          # 脚本与 electron-builder 配置
├── scripts/
│   ├── shot.js           # 批量导出 2x 截图到 shots/
│   ├── check.js          # 溢出 / 越界 / 热区自检（8 皮肤 × 主界面+设置面板）
│   └── build.js          # 打包 → ad-hoc 签名 → 重封 DMG → 覆盖安装 → 校验
├── shots/                # 8 套皮肤最终截图 + check 输出
└── report.md             # 优化报告（截图、母题说明、自检结果、已知问题）
```

## 运行

需要 Node.js 18+。

```bash
npm install
npm start
```

## 检查与截图

```bash
npm run check                 # 输出 PASS: 0 issues (8 skins x main+settings)
npm run shot -- final         # 导出 8 套皮肤截图到 shots/
npm run shot -- final pixel   # 只导出指定皮肤，第三个参数 set 连设置面板一起截
```

## 打包

```bash
npm run build
```

`scripts/build.js` 会依次执行 electron-builder 打包 → `codesign --force --deep --sign -` ad-hoc 签名 → 用已签名的 app 重新封装 DMG → 用 `ditto` **覆盖安装到 `/Applications/番茄时钟.app`** → 校验签名。

> ⚠️ 只适用于 **macOS arm64（Apple Silicon）**，并且会覆盖本机已安装的 `/Applications/番茄时钟.app`。DMG 产物在 `dist/番茄时钟-<version>-arm64.dmg`。

### 未公证说明

DMG 是 ad-hoc 签名、未做公证的，首次打开若提示「已损坏」或「无法验证开发者」，执行：

```bash
xattr -cr /Applications/番茄时钟.app
```

再打开即可。

## 已知局限

- **磨砂玻璃**的真实 vibrancy 依赖系统，`capturePage()` 截不到，`scripts/shot.js` 截图时在玻璃皮肤下垫了一层桌面渐变模拟透出效果。
- **翻页钟**是 4 张数字卡（MM:SS），因此时长上限为 99 分钟。
- **计时状态不跨重启持久化**：剩余秒数和番茄计数在退出后回到 25:00 / 0；设置项和窗口位置会持久化。
- **专注中按「跳过休息」**会直接进入短休息（暂停态），且不计入完成番茄数。
- 翻页动画只在数字变化时触发，其余皮肤没有动画 / 过渡。

## 许可

[MIT](LICENSE)
