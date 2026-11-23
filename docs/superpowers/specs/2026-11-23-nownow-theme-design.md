# NowNow theme for LosslessCut — design

## Intent

Make LosslessCut look like a professional tool, in the same design language as
NowNow. Today it reads as rounded, playful and consumer-grade. That is a poor fit
for daily production use.

Source of truth for the look: `~/coding/forge/nownow/docs/design-conventions.md`
and the `@theme` tokens in `~/coding/forge/nownow/tailwind.css`.

## Goals

- NowNow palette: graphite surfaces, azure as the only accent. Dark and light themes.
- Inter (variable) for all UI text, with `tnum`, `zero`, `case`, `cv05`.
  JetBrains Mono for timecodes, codes and paths.
- Text sizes 11, 12 and 13px only below a title, on a 20px line box. Three text greys.
- Square corners (0px) everywhere. Solid 1px hairlines only.
- One icon set: Heroicons outline (`react-icons/hi2`). Replace Font Awesome,
  Ionicons, Material, Game Icons and Feather.
- Remove the playful parts:
  - The empty-file screen (dashed dropzone, hand and baby icons, shortcut hints)
    becomes one quiet line and an Open button.
  - The remote promo iframe (`mifi.ts`, the watermelon) goes, and so does its fetch.
- SweetAlert2 dialogs restyled to match (`swal2.scss`).

## Non-goals (this phase)

- No layout changes. The bottom bar, segment list and timeline keep their structure.
  The density and layout pass is phase 2 ("go further").
- No feature or behaviour changes, apart from removing the promo fetch.
- No upstream PR.

## Anti-goals

- Colour used as decoration. Azure marks only: you can act here, this is selected
  or current, or the system is working right now.
- Helper text, taglines or emoji glyphs as icons.

## Approaches considered

1. **Reskin, same layout (chosen).** Tokens and overrides in one theme file, plus
   targeted edits. Most of the visual gain, lowest merge cost with upstream.
2. Reskin plus density pass. Closer to Nuke, but touches many components and
   conflicts with upstream often. Deferred to phase 2.
3. Option 1 as a switchable "Pro" theme setting. Only useful for an upstream PR,
   which is a non-goal.

## Decisions

- Corners: 0px. Tim first picked 4px (mockup A), then chose square after seeing it in the app.
- Theme source: copy the NowNow token values into `src/renderer/src/theme.css`
  as CSS variables, dark on `:root`, light under the app's light-mode class.
  Map Radix's `--gray-*` and accent scales onto them, so existing components pick
  them up without edits.
- Radix `<Theme>`: `accentColor="blue"`, `radius="none"`, then override the
  accent to azure in `theme.css`.
- Fonts: `@fontsource-variable/inter` and `@fontsource/jetbrains-mono`, bundled.
  Remove `@fontsource/open-sans`. The app works offline, so no web fonts.
- Segment colours: NowNow's categorical-fill exception. Opaque, solved fills with
  white labels. No transparency. Selected segment gets an azure ring.

## Left to the builder

- The exact mapping of Radix gray steps 1–12 to NowNow tokens.
- Which Heroicon replaces each existing icon.
- Fixing the ~34 hard-coded radii and inline colours as each file is touched.
- The SweetAlert2 restyle details.

## Done when

- Both themes render with no Open Sans, no off-palette colour, and no icon outside
  Heroicons. Checked in screenshots of: empty state, file loaded with segments,
  export confirm, settings, one SweetAlert dialog.
- `yarn lint`, `yarn tsc` and `yarn test` pass.
