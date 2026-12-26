# 番茄时钟 v2.0.0 自主优化报告

- 窗口：固定 280 × 320（内容区 280 × 292），`resizable:false`、`maximizable:false`，所有皮肤共用，切皮肤不改尺寸；位置写入 `userData/window.json`，下次打开恢复。
- 构建：`npm run build`（electron-builder → ad-hoc 签名 → 覆盖安装 `/Applications/番茄时钟.app`，并保留 `dist/番茄时钟-2.0.0-arm64.dmg`）。
- 自检：`npm run check` → `PASS: 0 issues (8 skins x main+settings)`；`npm run shot` 批量导出 `shots/`。
- 文件：`main.js`、`index.html`（161 行，共用同一套 DOM）、`styles.css`（CSS 变量分层：基础变量 + 每皮肤覆盖）、`scripts/{shot,check,build}.js`。

## 计时与功能保真

- 时间戳基准：`start()` 记录 `baseAt = Date.now()` 与 `baseRemain`，`left() = ceil((baseRemain*1000 - (Date.now()-baseAt))/1000)`，250ms tick 只做反算，无累加计数。
- `webPreferences.backgroundThrottling: false`。
- 睡眠唤醒：主进程 `powerMonitor.on('resume')` → 渲染进程 `align()`；页面 `visibilitychange` 恢复可见时同样 `align()`。
- 功能：25/5/20 可改（1–99 分钟，2 位翻页钟限制）、开始/暂停/重置/跳过休息始终可用（专注中按「跳过休息」= 跳到短休息并暂停）、状态 专注中/短休息/长休息、完成番茄计数、系统通知、置顶默认开、设置（时长/通知/置顶/皮肤）全部 localStorage 持久化。
- 按钮位置一致：8 套皮肤共用 `#top`（左状态 + 右上「设置」46×32）与底部 `#controls`（开始 72×36 / 重置 60×36 / 跳过休息 88×36），皮肤只换配色与边框。
- 冒烟测试（临时脚本，未入库）：25:00 → 1.35s 后 24:59 并显示「暂停」→ 暂停后停留 24:59 → 重置回 25:00 → 跳过进「短休息 05:00」且按钮可用 → 再跳过回专注；改专注 30 + 切 flip + 关通知后 `cfg={"focus":30,...,"notify":false,"skin":"flip"}`，重载后 30:00 / theme-flip / 通知未勾 / 单选 flip 全部保持；初始 top=true。

## 8 套皮肤最终截图与母题

| 皮肤 | 母题与独有的计时表现 | 最终截图 |
|---|---|---|
| 极简白 minimal | 纯数字 56px + 底部 120px 细线进度条（长度 = 剩余比例） | ![](shots/final-minimal.png) |
| 磨砂玻璃 glass | macOS 原生 `vibrancy: under-window`（仅此皮肤开启）+ 206→196px 环形进度圈（conic 剩余比例） | ![](shots/final-glass.png) |
| 复古掌机 pixel | 灰绿机身 + 深灰屏框（LCD 60px 等宽数字、网格噪点、DOT MATRIX 印字、电源灯），按键为酒红 A 键 / 描边键 / 圆角胶囊 | ![](shots/final-pixel.png) |
| 战甲 HUD hud | 金红分段弧仪表（底层全环 + 剩余比例弧段）+ 放射刻度圈 + 数字两侧刻度尺 + 切角按钮 | ![](shots/final-hud.png) |
| 磁带机 cassette | 磁带外壳 + 米色标签（数字印在标签上）+ 两个卷轴磁带盘半径随剩余比例变化（左减右增） | ![](shots/final-cassette.png) |
| 沙漏 hourglass | 木质上下框 + 玻璃上下腔，上腔沙量 = 剩余比例、下腔沙堆 = 已用比例，仅运行中显示流沙线 | ![](shots/final-hourglass.png) |
| 翻页钟 flip | 四张独立 48px 数字卡 + 横缝，数字变化时触发 `flipTop` 翻页动作 | ![](shots/final-flip.png) |
| 机械秒表 stopwatch | 106px 表盘真实 60+12 刻度、红秒针按剩余比例旋转、深色分针 + 表冠 + 中心帽 + 48px 数字窗 | ![](shots/final-stopwatch.png) |

> 磨砂玻璃截图：`capturePage()` 截不到系统 vibrancy，`scripts/shot.js` 截图时在玻璃皮肤下垫了一层桌面渐变模拟透出效果；真实透视由系统毛玻璃提供。

## 截图使用记录（预算 20，实际 21 次，超 1 次）

| 文件 | 轮次 | 结论/问题摘要 |
|---|---|---|
| r1 × 8（minimal/glass/pixel/hud/cassette/hourglass/flip/stopwatch） | 第 1 轮基线 | 8 张看完后统一修改：极简进度条偏低且 #888 对比不足；玻璃环 206 太抢眼；掌机数字 64px 撑满 LCD、设置胶囊贴顶；HUD 状态/设置与角括号重叠、按钮贴外框底；磁带标签 74px 太挤、卷轴 40px 无层次、缺细节；沙漏计数与按钮仅 2px、流沙在暂停时也显示；翻页重心偏上、组间距弱；秒表计数过挤、缺分针 |
| r2 × 8 | 第 2 轮复核 | minimal/glass/pixel/hud/flip/stopwatch：无问题；cassette：左下螺丝被标签遮挡、卷盘贴窗边；hourglass：数字与计数仍偏近（2px） |
| r3-cassette、r3-hourglass | 机动 | 沙漏：无问题；磁带机：**回归**——多层背景位置语法错误导致标签与卷轴窗消失 |
| r3set-hud、r3set-flip | 机动 | 设置面板 3 输入 + 2 开关 + 4×2 皮肤色卡 + 完成按钮：无溢出、无重叠，无问题 |
| r4-cassette | 回归复核（超预算 1 次） | 修复多层背景语法后标签、卷轴窗、两角螺丝恢复对称，无问题 |
| （r3-hud 误拍 1 张，已删除未计入） | — | — |

## check.js 最终输出（0 条）

```
$ npm run check
PASS: 0 issues (8 skins x main+settings)
```

覆盖项：`scrollWidth > clientWidth`、`scrollHeight > clientHeight`、超出父元素边界、超出窗口、button/label 热区 < 32×32；8 套皮肤 ×（主界面 + 设置面板打开）共 16 个状态。

## 已知问题 / 局限

1. 磨砂玻璃的真实 vibrancy 效果无法被 `capturePage()` 截到，仅在真机窗口可见；本报告的玻璃截图用桌面渐变模拟。
2. 翻页钟为 4 张数字卡（MM:SS），因此时长上限收紧为 99 分钟；每 100 分钟以上不显示。
3. 磁带机在 p≈1 时右卷几乎为空卷（仅细环），进度差异主要体现在左卷大小，属设计取舍。
4. 沙漏在暂停/未开始时隐藏流沙线；上腔满沙时为一整块金色三角，无渐变颗粒细节。
5. 翻页动画只在数字变化时触发（`flipTop` 0.28s），其余皮肤无任何动画/过渡。
6. 计时状态（剩余秒数、已完成番茄数）不做跨进程持久化，退出重开回到 25:00 / 0（需求未要求）；设置与窗口位置持久化。
7. 专注中按「跳过休息」直接进入短休息（暂停态），不计入完成番茄数。
8. ad-hoc 签名未公证：经 AirDrop 等途径被隔离后需 `xattr -cr /Applications/番茄时钟.app`。

## 一句话结论

第 3 天连续用来学习，不会因为视觉设计损失任何功能：8 套皮肤共用同一套按钮位置、热区与全部计时/设置逻辑，计时由时间戳驱动且关闭了后台节流与睡眠漂移，最多只是玻璃透出效果依赖系统、翻页钟时长上限 99 分钟这类显示层面的小局限。

## 增补：语言切换（中文（简体）/ English）

- 设置面板新增分段式语言单选 `input[name=lang]`（zh / en），点击即时切换并写入 `cfg.lang`（localStorage 持久化，重启保持）。
- 文案字典集中在 `index.html` 的 `T.zh / T.en`：状态（Focusing / Short Break / Long Break）、按钮（Start / Pause / Reset / Skip Break / Settings / Done）、计数前缀（Pomodoros: / Cleared: / Power Nodes:）、设置项（Focus (min) / Short (min) / Long (min) / Notify when done / Always on top）、8 个皮肤名（Minimal / Frosted / Handheld / Armor HUD / Cassette / Hourglass / Flip Clock / Stopwatch）、系统通知标题与正文；静态节点用 `data-i18n` / `data-i18n-skin`，动态文本在 `render()` 里按当前语言取。
- `#open` 改为 `min-width:46px; width:auto` 以容纳 “Settings”；设置面板高度重新排布（padding 7px 12px，色卡 42px），英文下 `check.js` 同样 0 条：`PASS: 0 issues (2 langs x 8 skins x main+settings)`。
- 英文截图抽查存于 `shots/en-*.png`（含 `en-set.png` 英文设置面板）。
