# losslesscut-pro Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reskin the LosslessCut renderer in NowNow's design language, without changing layout or behaviour.

**Architecture:** One new token file, `src/renderer/src/theme.css`, holds the NowNow palette and maps Radix's `--gray-*` and `--accent-*` scales onto it, so most components change with no edits. Targeted edits then fix fonts, radii, icons, segment colours and the empty-file screen.

**Tech Stack:** Electron + React 19, Radix UI Themes 3 and Radix Colors 3, SweetAlert2 (SCSS), react-icons 5, Vitest, oxlint, electron-vite.

**Spec:** `docs/superpowers/specs/2026-11-23-losslesscut-pro-theme-design.md`

## Global Constraints

- Token values come from `~/coding/forge/nownow/tailwind.css` `@theme` and its `:root[data-theme="light"]` block. Copy them, do not invent hexes:
  - Dark: app `#0d0f12`, panel `#121419`, bar `#16181d`, bar2 `#1a1d23`, line `#23262d`, line2 `#2c313a`, line3 `#3d434e`, ink `#e7e9ee`, ink2 `#9aa1ad`, ink3 `#80868f`, azure `#4c9aff`, on-accent `#08111f`, sel `#1b2c44`.
  - Light: app `#f4f5f7`, panel `#ffffff`, bar `#eceef1`, bar2 `#e3e6ea`, line `#e3e6ea`, line2 `#d2d7de`, line3 `#b6bdc7`, ink `#1b1f26`, ink2 `#4b515c`, ink3 `#5f6773`, azure `#1d5fd6`, on-accent `#ffffff`, sel `#dbe8fb`.
  - Status: done `#08f094`, risk `#f5a623`, behind/danger `#ef4444`.
- Dark mode is the `.dark-theme` class. It is set on `#app-root` (`App.tsx:2521`) and on the SweetAlert container (`components/SwalContainer.tsx:8`). Light is the default with no class.
- Fonts: Inter variable (`@fontsource-variable/inter`) for UI. JetBrains Mono (`@fontsource/jetbrains-mono`, 400 and 500) for timecodes, codes and paths. Keep `'Noto Sans'` and `sans-serif` at the end of the stack, because Inter has no CJK glyphs.
- Font features on `html`: `font-feature-settings: 'case', 'cv05', 'tnum', 'zero'`.
- Radius: `--nn-radius: 4px` for all controls and panels. Solid 1px borders only, never dashed or dotted.
- Icons: Heroicons v2 outline only, from `react-icons/hi2` (`HiOutline*` names). No other react-icons sub-package may remain in `src/renderer`.
- Azure marks only: an action, the current or selected item, or work in progress. Never decoration.
- No helper text, taglines or emoji glyphs as icons.
- No layout changes and no behaviour changes, apart from removing the promo fetch.
- Commit messages: plain, human-style, no tool attribution. Add a `Changelog:` trailer for user-visible changes (`AGENTS.md`).
- Run commands through `npx -y corepack@latest yarn …`. This Mac has no global yarn.

## Review Focus

1. **Radix portals.** Dropdowns, dialogs and tooltips render into `body`, outside `#app-root`. They must still get the tokens in both themes. Covered by Task 3's screenshot of an open dropdown and the Settings dialog.
2. **Light theme.** Every surface must hold in light mode, not only dark. Covered by every screenshot step, which captures both themes.
3. **Non-Latin locales.** Inter has no CJK. Switch the app to Japanese and check the text falls back cleanly. Covered by Task 2.
4. **More segments than palette colours.** `getSegColor` wraps by index. Segment 13+ must still get a valid fill with white text. Covered by Task 4's test.
5. **SweetAlert toasts and dialogs.** They live outside React's tree and use SCSS variables. Covered by Task 3's screenshot of a toast and a confirm dialog.

---

### Task 1: Screenshot harness and baseline

Every later task checks its result by eye. This task builds the tool once.

**Files:**
- Create (scratch, never commit): `$SCRATCH/shoot.mjs`, where `$SCRATCH` is `/private/tmp/claude-501/-Users-timkeller-coding-losslesscut/8c8d5f04-2f28-4de8-8d0e-f8c74483837f/scratchpad`
- Create (scratch): `$SCRATCH/clip.mov`

**Interfaces:**
- Produces: `node $SCRATCH/shoot.mjs <name>` writes `$SCRATCH/shots/<name>-dark.png` and `<name>-light.png` of the running dev app.

- [ ] **Step 1: Get FFmpeg.** Run `npx -y corepack@latest yarn download-ffmpeg-darwin-arm64`. Expected: binaries under `ffmpeg/`.
- [ ] **Step 2: Make a test clip.** Use the downloaded ffmpeg: `testsrc2` video and `sine` audio, 60 s, 1920×1080, 25 fps, into `$SCRATCH/clip.mov`.
- [ ] **Step 3: Start the app** with `npx -y corepack@latest yarn dev -- --remoteDebuggingPort 9222` in the background, with the clip path as an app argument. Check electron-vite's docs for the exact way to pass the port and the file argument. Expected: the window opens with the clip loaded.
- [ ] **Step 4: Write `shoot.mjs`.** Use `playwright-core` (`chromium.connectOverCDP('http://127.0.0.1:9222')`), take the first page, and save a screenshot. Toggle dark mode with the app's own toggle (find its keyboard action in the Keyboard Shortcuts dialog) and save the second shot.
- [ ] **Step 5: Take the baseline.** Run `node $SCRATCH/shoot.mjs baseline`. Look at both images. Expected: today's UI, the clip loaded.

No commit.

---

### Task 2: Fonts — Inter and JetBrains Mono

**Files:**
- Modify: `package.json` (add `@fontsource-variable/inter`, `@fontsource/jetbrains-mono`; remove `@fontsource/open-sans`)
- Modify: `src/renderer/src/index.tsx:12-23` (font imports)
- Modify: `src/renderer/src/main.css:22-26` (`html` font stack and features)
- Modify: every `fontFamily: 'monospace'` in `src/renderer/src` (find with `rg -n "fontFamily: 'monospace'" src/renderer/src`)

**Interfaces:**
- Produces: CSS variables `--nn-font-sans` and `--nn-font-mono`, defined on `:root` in `main.css`. Later tasks use these, never a literal family name.

- [ ] **Step 1: Swap the packages.** `npx -y corepack@latest yarn remove @fontsource/open-sans` then `… yarn add @fontsource-variable/inter @fontsource/jetbrains-mono`.
- [ ] **Step 2: Replace the twelve Open Sans imports** with `import '@fontsource-variable/inter';`, `import '@fontsource/jetbrains-mono/400.css';` and `import '@fontsource/jetbrains-mono/500.css';`.
- [ ] **Step 3: Define the stacks in `main.css`.** `--nn-font-sans: 'Inter Variable', 'Noto Sans', sans-serif;` and `--nn-font-mono: 'JetBrains Mono', ui-monospace, Menlo, monospace;`. Set `html { font-family: var(--nn-font-sans); font-size: 13px; font-feature-settings: 'case', 'cv05', 'tnum', 'zero'; font-optical-sizing: auto; }`. Today's base is 16px. Most components size in `em`, so 13px shrinks them proportionally.
- [ ] **Step 4: Point every inline `'monospace'`** at `var(--nn-font-mono)`.
- [ ] **Step 5: Verify.** Run `npx -y corepack@latest yarn tsc`. Expected: no errors. Restart the dev app and run `node $SCRATCH/shoot.mjs fonts`. Expected: Inter everywhere, mono timecodes, nothing clipped by the smaller base size. Then switch the UI language to Japanese in Settings, take one shot, and check the text renders (Review Focus 3). Switch back.
- [ ] **Step 6: Commit.**

```bash
git add package.json yarn.lock src/renderer/src/index.tsx src/renderer/src/main.css src/renderer/src
git commit -m "Switch UI font to Inter and timecodes to JetBrains Mono" -m "Changelog: The interface now uses Inter, with JetBrains Mono for timecodes"
```

---

### Task 3: NowNow colour tokens, Radix mapping and dialogs

**Files:**
- Create: `src/renderer/src/theme.css`
- Modify: `src/renderer/src/index.tsx` (import `./theme.css` after `./main.css`)
- Modify: `src/renderer/src/App.tsx:2528` (`<Theme … accentColor="blue" radius="small">`)
- Modify: `src/renderer/src/colors.ts` (point constants at the new tokens)
- Modify: `src/renderer/src/swal2.scss` (buttons, borders, radius)
- Modify: `src/renderer/src/main.css` (`kbd`, scrollbar, focus outline)

**Interfaces:**
- Consumes: `--nn-font-*` from Task 2.
- Produces: tokens `--nn-app`, `--nn-panel`, `--nn-bar`, `--nn-bar2`, `--nn-line`, `--nn-line2`, `--nn-line3`, `--nn-ink`, `--nn-ink2`, `--nn-ink3`, `--nn-azure`, `--nn-on-accent`, `--nn-sel`, `--nn-done`, `--nn-risk`, `--nn-danger`, `--nn-radius`. Light values on the base selector, dark values under `.dark-theme`.

- [ ] **Step 1: Write `theme.css`.** Values from Global Constraints. The selectors must reach three places: `#app-root`, Radix portals (`.radix-themes`, which Radix adds to `body` portals) and the SweetAlert container. Use a selector list with enough specificity to beat Radix Themes' own `.radix-themes` and `.dark` rules, and Radix Colors' `.dark, .dark-theme` rules. Check in DevTools that the winning value is yours.
- [ ] **Step 2: Map the Radix scales onto the tokens** in the same file. Map `--gray-1…12`, `--gray-a1…a12` and `--accent-1…12` / `--accent-9` / `--accent-contrast`, plus `--color-background`, `--color-panel-solid` and `--cursor-*` if needed. Suggested anchor points: gray-1 = app, gray-2 = panel, gray-3 = bar, gray-4 = bar2, gray-6 = line, gray-7 = line2, gray-8 = line3, gray-11 = ink2, gray-12 = ink. Interpolate the steps between. Accent-9 = azure, accent-contrast = on-accent. Also set `--radius-1…6` to `var(--nn-radius)` or smaller.
- [ ] **Step 3: Update `colors.ts`.** `primaryColor = 'var(--nn-azure)'`, `primaryTextColor = 'var(--nn-azure)'`, `saveColor = 'var(--nn-done)'`, `dangerColor = 'var(--nn-danger)'`, `warningColor = 'var(--nn-risk)'`, `controlsBackground = 'var(--nn-bar)'`, `timelineBackground = 'var(--nn-panel)'`.
- [ ] **Step 4: Restyle `swal2.scss`.** Confirm button: `var(--nn-azure)` with `var(--nn-on-accent)` text. Border: 1px `var(--nn-line2)`. Radius: `var(--nn-radius)`. Background: `var(--nn-bar)`. Text: `var(--nn-ink)`.
- [ ] **Step 5: Restyle `main.css` details.** `kbd`: `var(--nn-bar2)` background, 1px `var(--nn-line2)` border, no inset shadow, mono font, 11px. Focus outline: 1px `var(--nn-azure)`.
- [ ] **Step 6: Verify.** `npx -y corepack@latest yarn tsc && npx -y corepack@latest yarn lint`. Expected: clean. Take shots: main window, an open dropdown (the format selector), the Settings dialog, a SweetAlert confirm, and a toast (Review Focus 1, 2 and 5). Expected: graphite and azure in dark, NowNow light palette in light, no cyan anywhere.
- [ ] **Step 7: Commit** with `Changelog: New dark and light colour theme`.

---

### Task 4: Segment colours

**Files:**
- Modify: `src/renderer/src/util/colors.ts` (palette)
- Create: `src/renderer/src/util/colors.test.ts`
- Modify: the call sites that recolour segments: `BottomBar.tsx:114,418`, `TimelineSeg.tsx:224`, `SegmentList.tsx:171,386`, `components/SegmentCutpointButton.tsx:19`, `App.tsx:495`

**Interfaces:**
- Produces: `getSegColor(seg: SegmentColorIndex | undefined): Color` keeps its signature. It now returns an opaque fill that takes white text.

- [ ] **Step 1: Write the failing test** in `util/colors.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import color from 'color';
import { getSegColor } from './colors';

const white = color('#ffffff');
const panels = [color('#121419'), color('#ffffff')];

describe('getSegColor', () => {
  test.each(Array.from({ length: 24 }, (_, i) => i))('segment %i takes white text and stands off both panels', (i) => {
    const c = getSegColor({ segColorIndex: i });
    expect(c.contrast(white)).toBeGreaterThanOrEqual(4.5);
    for (const panel of panels) expect(c.contrast(panel)).toBeGreaterThanOrEqual(1.5);
  });
});
```

Index range 0–23 covers the wrap past the palette length (Review Focus 4). The 1.5 panel floor is deliberate. A fill dark enough for 4.5:1 white text cannot also reach 3:1 against the dark panel, and the white label carries the reading. The fill only has to stand apart from the panel.

- [ ] **Step 2: Run it and see it fail.** `npx -y corepack@latest yarn vitest run src/renderer/src/util/colors.test.ts`. Expected: FAIL. The current pastel palette fails white-text contrast.
- [ ] **Step 3: Replace `colorStrings`** with twelve Tailwind 700-tier hues: sky `#0369a1`, amber `#b45309`, violet `#6d28d9`, pink `#be185d`, teal `#0f766e`, orange `#c2410c`, indigo `#4338ca`, fuchsia `#a21caf`, cyan `#0e7490`, rose `#be123c`, lime `#4d7c0f`, slate `#475569`. No pure green or pure red: those belong to status.
- [ ] **Step 4: Run the test again.** Expected: PASS. If a hue fails, move it one Tailwind tier darker and note it.
- [ ] **Step 5: Update the call sites.** Remove the `.desaturate()` / `.lightness()` / alpha adjustments. Use the colour opaque, with white label text. Mark the selected segment with a 1px `var(--nn-azure)` ring, offset by 1px of panel colour.
- [ ] **Step 6: Verify.** Create 14 segments in the app and take shots. Expected: distinct opaque fills, white labels, the selected segment ringed in azure, in both themes.
- [ ] **Step 7: Commit** with `Changelog: Segment colours are now solid and readable`.

---

### Task 5: Corners and borders

**Files:**
- Modify: every hard-coded radius in `src/renderer/src` (find with `rg -n "border-?[rR]adius" src/renderer/src`, about 34 hits), including `components/TextInput.tsx:7`
- Modify: every dashed or dotted border (`rg -n "dashed|dotted" src/renderer/src`), except `NoFileLoaded.tsx`, which Task 7 replaces

**Interfaces:**
- Consumes: `--nn-radius`, `--nn-line`, `--nn-line2` from Task 3.

- [ ] **Step 1: Replace each radius.** Use `var(--nn-radius)` on controls, panels and inputs. Pills (`999px`, `50%`, `1em`+) become `var(--nn-radius)` too. Keep `50%` only on true circles, such as a dot marker.
- [ ] **Step 2: Replace dashed and dotted borders** with solid 1px `var(--nn-line2)`.
- [ ] **Step 3: Verify.** Run `rg -n "border-?[rR]adius" src/renderer/src`. Expected: only `var(--nn-radius)`, `50%` on circles, or `0`. Take shots. Expected: no pill shapes left in the bottom bar or segment list.
- [ ] **Step 4: Commit** (no Changelog line needed beyond Task 3's).

---

### Task 6: Icons — Heroicons outline

Split into two commits by area, so each one can be reviewed on its own.

**Files:**
- 6a (main window): `App.tsx`, `TopMenu.tsx`, `BottomBar.tsx`, `Timeline.tsx`, `TimelineSeg.tsx`, `SegmentList.tsx`, `BetweenSegments.tsx`, `MediaSourcePlayer.tsx`, `StreamsSelector.tsx`, `hooks/useSegments.tsx`, and the components they render directly: `SetCutpointButton`, `SimpleModeButton`, `SegmentCutpointButton`, `VolumeControl`, `PlaybackStreamSelector`, `ExportButton`, `CaptureFormatButton`, `AutoExportToggler`, `ToggleExportConfirm`, `BigWaveform`, `Checkbox`, `Spinner`, `CloseButton`, `CopyClipboardButton`
- 6b (dialogs and panels): every remaining file from `rg -l "from 'react-icons/(?!hi2)" src/renderer` (needs `rg -P`)

**Interfaces:**
- Icon size: `1em` by default, set to `16px` in toolbars. Stroke inherits `currentColor`. Never colour an icon.

- [ ] **Step 1 (6a): Replace each icon** with the closest `HiOutline*` from `react-icons/hi2`. For playback, use the Heroicons media set (`HiOutlinePlay`, `HiOutlinePause`, `HiOutlineBackward`, `HiOutlineForward`). For cut points, use `HiOutlineArrowLeftEndOnRectangle` and `HiOutlineArrowRightEndOnRectangle`, in place of the hand icons. For simple mode, use `HiOutlineViewfinderCircle` or similar, in place of the baby. Where Heroicons has no match, pick the nearest meaning and note it in the commit body.
- [ ] **Step 2 (6a): Verify.** `npx -y corepack@latest yarn tsc && npx -y corepack@latest yarn lint`, then take shots. Expected: one icon style across the main window, aligned to the text baseline.
- [ ] **Step 3 (6a): Commit.**
- [ ] **Step 4 (6b): Replace the remaining icons** in the same way.
- [ ] **Step 5 (6b): Verify.** `rg -nP "from 'react-icons/(?!hi2)" src/renderer`. Expected: no output. Run tsc and lint, then take shots of Settings, Export confirm, Concat and Keyboard Shortcuts.
- [ ] **Step 6 (6b): Commit** with `Changelog: One consistent outline icon set`.

---

### Task 7: Empty-file screen and promo removal

**Files:**
- Rewrite: `src/renderer/src/NoFileLoaded.tsx`
- Modify: `src/renderer/src/mifi.ts` (delete `loadMifiLink`)
- Modify: `src/renderer/src/App.tsx:180` and the effect that calls `loadMifiLink` (delete), and `:2571` (new props)
- Modify: `locales/en/translation.json` via `npx -y corepack@latest yarn scan-i18n`

**Interfaces:**
- Produces: `NoFileLoaded({ onClick }: { onClick: () => void })`. Drop the `mifiLink`, `currentCutSeg`, `darkMode` and `keyBindingByAction` props.

- [ ] **Step 1: Rewrite `NoFileLoaded`.** Keep the full-area drop target and click-to-open behaviour. Content, centred: one line `t('Drop a file to open it')` in 13px `var(--nn-ink2)`, then a secondary button `t('Open file…')` with `HiOutlineFolderOpen`. No border box, no dashed outline, no shortcut hints, no icons in the text. While a drag is over the window, show a 1px solid `var(--nn-azure)` inset outline; this is the "system is responding" use of the accent.
- [ ] **Step 2: Remove the promo.** Delete `loadMifiLink` and its `ky` import if unused, the `mifiLink` state in `App.tsx`, and the effect that calls it. Expected: no request to `losslesscut.mifi.no` at startup.
- [ ] **Step 3: Update the strings.** Run `npx -y corepack@latest yarn scan-i18n`. Expected: the two new keys added and the removed keys dropped from `locales/en/translation.json`. Leave the other locales to the tool's own handling.
- [ ] **Step 4: Verify.** tsc, lint and `yarn vitest run`. Close the file and take shots of the empty screen in both themes. Drag a file over it and take one more shot. Check the DevTools network tab: no request to `mifi.no`.
- [ ] **Step 5: Commit** with `Changelog: Quieter empty screen; the startup promo link is removed`.

---

### Task 8: Final gates

- [ ] **Step 1: Run the full suite once.** `npx -y corepack@latest yarn tsc && npx -y corepack@latest yarn lint && npx -y corepack@latest yarn vitest run && npx -y corepack@latest yarn build`. Expected: all pass.
- [ ] **Step 2: Off-palette sweep.** Run `rg -n "#[0-9a-fA-F]{3,8}\b|rgba?\(" src/renderer/src --glob '*.tsx' --glob '*.css' --glob '*.scss'`. Every hit must be a token definition in `theme.css`, the segment palette, or black video background. Fix the rest.
- [ ] **Step 3: Final screenshots** of the five surfaces in the spec's "Done when", in both themes. Look at each one, including the area around every change.
- [ ] **Step 4: Commit** any sweep fixes.
