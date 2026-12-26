# Pomodoro Timer

**English** | [中文（简体）](README.md)

A minimal Pomodoro timer for macOS built with Electron and vanilla HTML/CSS/JS. Fixed 280×320 mini window, **8 pure-CSS skins**, zero external fonts, images, CDNs or third-party UI libraries — works completely offline. Small enough to sit in a screen corner or next to a picture-in-picture video while you study.

The Settings panel switches between **中文（简体）** and **English** with one click; every label, status, button, skin name and system notification is translated.

## UI preview (English UI)

| Minimal (default) | Cassette | Flip Clock | Hourglass |
|---|---|---|---|
| ![Minimal](shots/en-minimal.png) | ![Cassette](shots/en-cassette.png) | ![Flip Clock](shots/en-flip.png) | ![Hourglass](shots/en-hourglass.png) |

> The 4 screenshots above show the English UI (`shots/en-*.png`). All other skins, plus the Chinese UI, are in `shots/`: `final-*.png` is the Chinese UI, `en-*.png` the English UI (including `en-set.png`, the English Settings panel).

## Features

- **Pomodoro cycle**: 25 min focus / 5 min short break / 20 min long break, editable (1–99 min) in Settings; a long break comes after every 4 completed pomodoros.
- **Accuracy first**: `start()` records `baseAt = Date.now()` and `baseRemain`; every tick derives the remaining time as `ceil((baseRemain*1000 - (now - baseAt))/1000)` — no `+= 1` counters. `webPreferences.backgroundThrottling: false` keeps the timer accurate in the background; the main process forwards `powerMonitor.on('resume')` and the page handles `visibilitychange`, both re-aligning the remaining time from the timestamps immediately after sleep or when the window becomes visible again.
- **Controls**: Start / Pause, Reset, Skip Break (during focus it jumps to a short break in the paused state and does not count as a completed pomodoro), Settings. All four controls are always available.
- **Status**: Focusing / Short Break / Long Break.
- **Counter**: completed pomodoros (localized wording on some skins: Cleared / Power Nodes).
- **Notifications**: native system notification when a phase ends (can be turned off in Settings).
- **Window**: fixed 280×320, not resizable, not maximizable; **always on top by default** (toggleable); remembers its last position in `userData/window.json` and reopens there.
- **Settings persistence**: focus/short/long durations, notifications, always-on-top, current skin and language are all stored in `localStorage` and restored on restart.
- **Language**: segmented radio `中文（简体） | English` in the Settings panel, applied instantly and persisted; all 8 skins, buttons, status labels, counters, skin names and system notifications are translated.
- **All 8 skins share one DOM**, switching only the `theme-*` class on `<body>`. **Buttons keep identical positions and hit areas across every skin** (top-right Settings, min 46×32; bottom Start 72×36 / Reset 60×36 / Skip Break 88×36). Switching skins never resizes the window or causes layout jitter.

## The 8 skins

| Skin | Motif / unique way of showing time |
|---|---|
| Minimal | Plain digits + thin progress line |
| Frosted | The only skin that enables native macOS `vibrancy: under-window` (dark appearance, transparent background), plus a ring progress indicator |
| Handheld | Olive-grey shell + LCD screen (60px monospace digits, grid grain, DOT MATRIX print, power LED) |
| Armor HUD | Gold/red segmented arc gauge + radial tick ring + ruler ticks beside the digits + chamfered buttons |
| Cassette | Cassette shell with digits printed on the label; the two reel tape radii change with the remaining ratio (left shrinks, right grows) |
| Hourglass | Sand level in the upper and lower glass chambers follows progress; the falling stream shows only while running |
| Flip Clock | Four independent 48px digit cards with a seam; digits trigger a flip animation when they change |
| Stopwatch | Dial with 60+12 real ticks, red second hand rotating with the remaining ratio, minute hand, crown and a digital window |

> Every skin's progress display is driven by the same hidden CSS variable `--p` (remaining ratio 0–1, written to `<body>` by JS).
> The real translucency of Frosted comes from system vibrancy, which `capturePage()` cannot capture; the screenshots composite a desktop gradient behind the glass skin. On a real window you see the actual vibrancy effect.

## Stack & layout

- Electron `^37.0.0` + vanilla HTML / CSS / JS; packaged with `electron-builder ^26.0.0` (devDependencies only).
- CSS is layered with variables: one base set (sizes, spacing, typography, colors) plus a per-skin override set. Skin-specific decoration (gauges, reels, sand, hands, flip cards) lives in pseudo-elements and hidden nodes inside `.deco`, outside the main layout flow.

```
.
├── main.js            # Main process: 280×320 window, position memory, notify/top/glass IPC, backgroundThrottling:false, powerMonitor resume
├── index.html         # Shared DOM + timer/notifications/settings persistence/skin & language switching (~190 lines) + i18n dictionary T.zh / T.en
├── styles.css         # Base variables + shared layout + 8 skins + settings panel
├── package.json
├── scripts/
│   ├── shot.js        # Batch-export 2x PNGs to shots/ via webContents.capturePage() (SHOT_LANG=en for English)
│   ├── check.js       # Overflow/clipping/hit-area self-check: 2 languages × 8 skins × (main + settings)
│   └── build.js       # Build DMG → ad-hoc sign → overwrite-install /Applications/番茄时钟.app
├── shots/             # final-*.png (Chinese UI), en-*.png (English UI), check-output.txt
├── report.md          # Chinese optimization report
├── report.en.md       # English optimization report
├── README.md
└── README.en.md
```

## Run

Requires macOS (Apple Silicon) and Node.js 18+:

```bash
npm install
npm start
```

## Self-check & screenshots

```bash
npm run check   # Expected: PASS: 0 issues (2 langs x 8 skins x main+settings)
npm run shot    # Writes shots/r1-<skin>.png; pass args: electron scripts/shot.js final minimal,hud
SHOT_LANG=en npx electron scripts/shot.js en   # English UI screenshots
```

## Build

```bash
npm run build
```

`scripts/build.js` runs: `electron-builder --mac` → `dist/mac-arm64/番茄时钟.app` → `codesign --force --deep --sign -` (ad-hoc, no developer certificate) → repackages the signed app into `dist/番茄时钟-2.0.0-arm64.dmg` → `ditto` overwrite-installs `/Applications/番茄时钟.app` and verifies the signature.

Notes:

- It **overwrites `/Applications/番茄时钟.app` on this machine** and targets macOS arm64 only.
- The DMG is not notarized; if the app gets quarantined (e.g. after AirDrop) and macOS reports it as damaged, run `xattr -cr /Applications/番茄时钟.app`.
- The DMG is ~110MB, above GitHub's 100MB per-file limit — do not commit it; attach it to a Release instead (the v2.0.0 installer is attached to the Release).

## Known limitations

- Frosted's vibrancy is only visible on a real window; screenshots simulate it with a gradient.
- Flip Clock uses four digit cards (MM:SS), so durations are capped at 99 minutes.
- Cassette reels look nearly identical when the remaining time is close to full.
- Hourglass hides the falling stream while paused/idle; the full upper chamber is a solid gold triangle.
- Only Flip Clock animates (a 0.28s flip when a digit changes); no other skin uses animation or transitions.
- Remaining seconds and the completed-pomodoro count are not persisted across process restarts (reopening starts at 25:00 / 0); settings, language and window position are persisted.
- Pressing Skip Break during focus enters a short break in the paused state and does not count as a completed pomodoro.

## License

[MIT](LICENSE) © crywrldEVater
