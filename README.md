# 番茄时钟 Pomodoro Timer

[English](README.en.md) | **中文（简体）**

一个给 macOS 用的极简番茄钟桌面应用：Electron + 原生 HTML/CSS/JS，固定 280×320 小窗，**8 套纯 CSS 皮肤**，无任何外部字体、图片、CDN 或第三方 UI 库，断网可用。适合放在屏幕角落或画中画旁边学习计时。

设置面板内可一键切换 **中文（简体）/ English**，界面文案、状态、按钮、皮肤名与系统通知全部随之翻译。

## 界面预览（中文界面）

| 极简白（默认） | 磁带机 | 翻页钟 | 沙漏 |
|---|---|---|---|
| ![极简白](shots/final-minimal.png) | ![磁带机](shots/final-cassette.png) | ![翻页钟](shots/final-flip.png) | ![沙漏](shots/final-hourglass.png) |

> 上面 4 张是中文界面的实际截图（`shots/final-*.png`）。其余皮肤与英文界面截图见 `shots/`：`final-*.png` 为中文界面，`en-*.png` 为英文界面（含 `en-set.png` 英文设置面板）。

## 功能

- **番茄节奏**：25 分钟专注 / 5 分钟短休息 / 20 分钟长休息，设置里可改为 1–99 分钟；每完成 4 个番茄进入长休息。
- **计时准确优先**：用 `Date.now()` 记录本轮起点 `baseAt` 与起点剩余 `baseRemain`，每次 tick 用 `(baseRemain*1000 - (now - baseAt))/1000` 向上取整反算剩余，不做 `+= 1` 累加；`webPreferences.backgroundThrottling: false` 防止窗口在后台被降频；主进程监听 `powerMonitor.on('resume')`，页面监听 `visibilitychange`，睡眠唤醒或重新可见时立即按时间戳重新对齐。
- **操作**：开始 / 暂停、重置、跳过休息（专注中点击会跳到短休息并暂停，不计入完成数）、设置。四个操作始终可用。
- **状态**：专注中 / 短休息 / 长休息。
- **计数**：统计已完成番茄数（部分皮肤有本地化文案：通关 / 能量节点）。
- **通知**：时间到弹系统通知（可在设置里关闭）。
- **窗口**：固定 280×320，不可缩放、不可最大化；**默认置顶**，可在设置中关闭；记住上次窗口位置（`userData/window.json`），下次打开回到原处。
- **设置持久化**：专注/短休/长休时长、通知开关、窗口置顶、当前皮肤、语言全部写入 `localStorage`，重启后保持。
- **语言**：设置面板内分段单选 `中文（简体） | English`，点击即时切换且持久化；8 套皮肤、按钮、状态、计数、皮肤名、系统通知全部翻译。
- **8 套皮肤共用同一套 DOM**，只切换 `body` 上的 `theme-*` class；**按钮在 8 套皮肤下位置和热区完全一致**（右上「设置」最小 46×32，底部「开始 72×36 / 重置 60×36 / 跳过休息 88×36」），切换皮肤不改窗口尺寸、不抖动。

## 8 套皮肤

| 皮肤 | 母题 / 独有的计时表现 |
|---|---|
| 极简白 Minimal | 纯数字 + 细线进度条 |
| 磨砂玻璃 Frosted | 仅此皮肤开启 macOS 原生 `vibrancy: under-window`（深色外观、透明背景），叠加环形进度圈 |
| 复古掌机 Handheld | 灰绿机身 + LCD 屏（60px 等宽数字、网格噪点、DOT MATRIX 印字、电源灯） |
| 战甲 HUD Armor HUD | 金红分段弧仪表 + 放射刻度圈 + 数字两侧刻度尺 + 切角按钮 |
| 磁带机 Cassette | 磁带外壳 + 标签上的数字，两个卷带盘半径随剩余比例变化（左减右增） |
| 沙漏 Hourglass | 上下玻璃腔沙量随进度变化，仅运行中显示流沙线 |
| 翻页钟 Flip Clock | 四张独立 48px 数字卡，数字变化时触发翻页动画 |
| 机械秒表 Stopwatch | 表盘 60+12 刻度、红秒针按剩余比例旋转、分针、表冠、数字窗口 |

> 全部皮肤的进度表现都由同一个隐藏 CSS 变量 `--p`（剩余比例 0–1，由 JS 写入 `body`）驱动。
> 磨砂玻璃的真实通透来自系统 vibrancy，`capturePage()` 截不到；截图时在玻璃皮肤下垫了一层桌面渐变模拟透出效果，真机以窗口实际效果为准。

## 技术栈与结构

- Electron `^37.0.0` + 原生 HTML / CSS / JS，打包用 `electron-builder ^26.0.0`（仅 devDependencies）。
- CSS 用变量分层：一套基础变量（尺寸、间距、字号、颜色）+ 每皮肤一组变量覆盖；皮肤专属装饰（仪表、卷轴、沙漏、指针、翻页卡）用伪元素与 `.deco` 里的隐藏节点实现，不参与主布局流。

```
.
├── main.js            # 主进程：280×320 窗口、位置记忆、notify/top/glass IPC、backgroundThrottling:false、powerMonitor resume
├── index.html         # 共用 DOM + 计时/通知/设置持久化/皮肤与语言切换（约 190 行）+ i18n 字典 T.zh / T.en
├── styles.css         # 基础变量 + 共用布局 + 8 套皮肤 + 设置面板
├── package.json
├── scripts/
│   ├── shot.js        # 用 webContents.capturePage() 批量导出 2x PNG 到 shots/（SHOT_LANG=en 拍英文）
│   ├── check.js       # 溢出/裁剪/热区自检：2 语言 × 8 皮肤 ×（主界面+设置面板）
│   └── build.js       # 打包 DMG → ad-hoc 签名 → 覆盖安装 /Applications/番茄时钟.app
├── shots/             # final-*.png（中文界面）、en-*.png（英文界面）、check-output.txt
├── report.md          # 中文优化报告
├── report.en.md       # English optimization report
├── README.md
└── README.en.md
```

## 运行

需要 macOS（Apple Silicon）与 Node.js 18+：

```bash
npm install
npm start
```

## 自检与截图

```bash
npm run check   # 期望输出：PASS: 0 issues (2 langs x 8 skins x main+settings)
npm run shot    # 导出 shots/r1-<skin>.png；可加参数：electron scripts/shot.js final minimal,hud
SHOT_LANG=en npx electron scripts/shot.js en   # 英文界面截图
```

## 打包

```bash
npm run build
```

`scripts/build.js` 会依次：`electron-builder --mac` 生成 `dist/mac-arm64/番茄时钟.app` → `codesign --force --deep --sign -` 做 ad-hoc 签名（无开发者证书）→ 用已签名的 app 重新封装 `dist/番茄时钟-2.0.0-arm64.dmg` → `ditto` 覆盖安装到 `/Applications/番茄时钟.app` 并校验签名。

注意：

- 会**直接覆盖本机 `/Applications/番茄时钟.app`**，仅适用于 macOS arm64。
- DMG 未公证；若经 AirDrop 等途径被系统隔离提示「已损坏」，执行 `xattr -cr /Applications/番茄时钟.app` 即可。
- DMG 约 110MB，超过 GitHub 单文件 100MB 限制，不要提交进仓库；如需分发请放到 Release 附件（v2.0.0 的安装包已挂在 Release 里）。

## 已知局限

- 磨砂玻璃的 vibrancy 只能在真机窗口看到，截图用渐变模拟。
- 翻页钟为 4 张数字卡（MM:SS），时长上限 99 分钟。
- 磁带机在剩余时间接近满值时左右卷盘差异较含蓄。
- 沙漏暂停/未开始时隐藏流沙线；上腔满沙时是一整块金色三角。
- 仅翻页钟在数字变化时播放 0.28s 翻页动作，其余皮肤无动画/过渡。
- 计时剩余秒数与已完成番茄数不跨进程持久化（退出重开回到 25:00 / 0）；设置、语言与窗口位置持久化。
- 专注中按「跳过休息」直接进入短休息（暂停态），不计入完成数。

## License

[MIT](LICENSE) © crywrldEVater
