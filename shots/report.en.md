# Pomodoro Timer v2.0.0 — Self-directed Optimization Report

[中文版](report.md)

- Window: fixed 280 × 320 (content area 280 × 292), `resizable:false`, `maximizable:false`, shared by all skins — switching skins never changes the size. Position is saved to `userData/window.json` and restored on next launch.
- Build: `npm run build` (electron-builder → ad-hoc signing → overwrite-install `/Applications/番茄时钟.app`, keeping `dist/番茄时钟-2.0.0-arm64.dmg`).
- Self-checks: `npm run check` → `PASS: 0 issues (2 langs x 8 skins x main+settings)`; `npm run shot` batch-exports to `shots/`.
- Files: `main.js`, `index.html` (~190 lines, one shared DOM), `styles.css` (layered CSS variables: base variables + per-skin overrides), `scripts/{shot,check,build}.js`.

## Timing & feature fidelity

- Timestamp-based timing: `start()` records `baseAt = Date.now()` and `baseRemain`; `left() = ceil((baseRemain*1000 - (Date.now()-baseAt))/1000)`; the 250 ms tick only recomputes — no accumulating counter.
- `webPreferences.backgroundThrottling: false`.
- Sleep/wake: main process `powerMonitor.on('resume')` → renderer `align()`; page `visibilitychange` (visible again) also calls `align()`.
- Features: 25/5/20 editable (1–99 min, two-digit Flip Clock cap), Start/Pause/Reset/Skip Break always available (Skip Break during focus jumps to a short break in the paused state), status Focusing/Short Break/Long Break, completed-pomodoro counter, system notifications, always-on-top default on, settings (durations/notify/top/skin/lang) all persisted in localStorage.
- Identical button positions: all 8 skins share `#top` (status left + Settings top-right, min 46×32) and the bottom `#controls` (Start 72×36 / Reset 60×36 / Skip Break 88×36); skins only change colors and borders.
- Smoke test (temporary script, not committed): 25:00 → 24:59 after 1.35 s and the button shows “暂停” → stays at 24:59 when paused → Reset returns to 25:00 → Skip enters “短休息 05:00” with the button still enabled → Skip again returns to focus; after setting focus to 30, skin to flip and notifications off, `cfg={"focus":30,...,"notify":false,"skin":"flip"}`; after reload 30:00 / theme-flip / notify unchecked / flip radio all preserved; initial top=true.

## The 8 skins — final screenshots & motifs

| Skin | Motif & unique way of showing time | Final screenshot |
|---|---|---|
| Minimal | Plain 56px digits + a 120px hairline progress bar (length = remaining ratio) | ![](shots/final-minimal.png) |
| Frosted | Native macOS `vibrancy: under-window` enabled for this skin only + ring progress indicator driven by the remaining ratio | ![](shots/final-glass.png) |
| Handheld | Olive-grey shell + dark bezel (60px monospace LCD digits, grid grain, DOT MATRIX print, power LED); buttons styled as a burgundy A button / outlined keys / rounded pill | ![](shots/final-pixel.png) |
| Armor HUD | Gold/red segmented arc gauge (faint full ring under remaining-ratio arcs) + radial tick ring + ruler ticks beside the digits + chamfered buttons | ![](shots/final-hud.png) |
| Cassette | Cassette shell + cream label with the digits printed on it; two reel tape radii follow the remaining ratio (left shrinks, right grows) | ![](shots/final-cassette.png) |
| Hourglass | Wooden top/bottom bars + two glass chambers: upper sand = remaining ratio, lower pile = elapsed ratio; falling stream visible only while running | ![](shots/final-hourglass.png) |
| Flip Clock | Four independent 48px digit cards with a horizontal seam; `flipTop` animation when a digit changes | ![](shots/final-flip.png) |
| Stopwatch | 106px dial with real 60+12 ticks, red second hand rotating with the remaining ratio, dark minute hand, crown, center cap, 48px digital window | ![](shots/final-stopwatch.png) |

> Frosted screenshots: `capturePage()` cannot capture system vibrancy, so `scripts/shot.js` composites a desktop gradient behind the glass skin. Real translucency comes from the OS.

## Screenshot usage log (budget 20, actual 21 — 1 over)

| Files | Round | Findings / issue summary |
|---|---|---|
| r1 × 8 (minimal/glass/pixel/hud/cassette/hourglass/flip/stopwatch) | Round 1 baseline | Reviewed all 8 before editing: Minimal progress line sat too low and Settings #888 lacked contrast; Glass ring at 206px was too dominant; Handheld digits at 64px filled the LCD and the Settings pill touched the top edge; HUD status/Settings overlapped corner brackets and buttons touched the frame bottom; Cassette label too tight at 74px, reels lacked depth, missing detail; Hourglass counter sat 2px from buttons and the sand stream showed while paused; Flip Clock was top-heavy with weak group spacing; Stopwatch counter cramped and no minute hand |
| r2 × 8 | Round 2 verification | minimal/glass/pixel/hud/flip/stopwatch: no issues; cassette: bottom-left screw hidden under the label, reels touched the window edge; hourglass: digits and counter still too close (2px) |
| r3-cassette, r3-hourglass | Targeted | hourglass: no issues; cassette: **regression** — invalid multi-layer background-position syntax wiped the label and reel window |
| r3set-hud, r3set-flip | Targeted | Settings panel with 3 inputs + 2 toggles + 4×2 skin swatches + Done button: no overflow, no overlap, no issues |
| r4-cassette | Regression recheck (1 over budget) | After fixing the background syntax, label, reel window and the two symmetric corner screws are restored; no issues |
| (r3-hud accidentally captured, deleted, not counted) | — | — |

## Final check.js output (0 issues)

```
$ npm run check
PASS: 0 issues (2 langs x 8 skins x main+settings)
```

Covers: `scrollWidth > clientWidth`, `scrollHeight > clientHeight`, extending past parent bounds, extending past the window, button/label hit area < 32×32 — across 2 languages × 8 skins × (main + settings open) = 32 states.

## Known issues / limitations

1. Frosted's real vibrancy cannot be captured by `capturePage()`; it is only visible on the actual window — the report screenshot simulates it with a desktop gradient.
2. Flip Clock uses four digit cards (MM:SS), hence the 99-minute duration cap.
3. On Cassette, at p≈1 the right reel is almost empty (thin ring), so the progress difference is mostly shown by the left reel — a design trade-off.
4. Hourglass hides the falling stream while paused/idle; a full upper chamber is a solid gold triangle without grain detail.
5. The flip animation fires only when a digit changes (`flipTop`, 0.28 s); other skins have no animation or transition.
6. Timer state (remaining seconds, completed-pomodoro count) is not persisted across process restarts — reopening starts at 25:00 / 0 (not required); settings and window position are persisted.
7. Skip Break during focus enters a short break (paused) without counting a completed pomodoro.
8. Ad-hoc signed, not notarized: if quarantined (e.g. via AirDrop) run `xattr -cr /Applications/番茄时钟.app`.

## Addendum: Language switching (中文（简体） / English)

- A segmented language radio `input[name=lang]` (zh / en) was added to the Settings panel; switching applies instantly and is stored in `cfg.lang` (localStorage, persisted across restarts).
- All copy is centralized in the `T.zh / T.en` dictionary in `index.html`: status (Focusing / Short Break / Long Break), buttons (Start / Pause / Reset / Skip Break / Settings / Done), counter prefixes (Pomodoros: / Cleared: / Power Nodes:), settings labels (Focus (min) / Short (min) / Long (min) / Notify when done / Always on top), 8 skin names (Minimal / Frosted / Handheld / Armor HUD / Cassette / Hourglass / Flip Clock / Stopwatch), and system notification titles/bodies. Static nodes use `data-i18n` / `data-i18n-skin`; dynamic text reads the current language in `render()`.
- `#open` changed to `min-width:46px; width:auto` to fit “Settings”; the settings panel was re-spaced (padding 7px 12px, swatches 42px). `check.js` passes in English too: `PASS: 0 issues (2 langs x 8 skins x main+settings)`.
- English screenshot spot-checks are stored as `shots/en-*.png` (including `en-set.png`, the English Settings panel).

## One-sentence answer

Using this every day for study on day 3 will not degrade any feature because of the visual design: all 8 skins share the same button positions, hit areas and the full timer/settings logic, timing is timestamp-driven with background throttling off and sleep/wake realignment — the only caveats are display-level ones such as Frosted's translucency depending on the OS and Flip Clock's 99-minute cap.
