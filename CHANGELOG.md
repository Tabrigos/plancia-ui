# Changelog

All notable changes to plancia-ui. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow
[SemVer](https://semver.org/).

## [Unreleased]

## [0.13.1] — 2026-12-25

### Fixed
- `Tooltip`: an element removed while its tooltip shows takes the tooltip
  with it. With the focus on it, as when a layout changes under a
  breakpoint, Svelte threw `state_unsafe_mutation` and the box could stay
  open; under the pointer the box stayed, or showed after the element was
  gone.
- `Tooltip`: when it passes straight from one element to another, the first
  no longer keeps the tooltip's id in its `aria-describedby`.

## [0.13.0] — 2026-12-11

### Added
- `LegendDots`: `ontoggle` makes the legend command the layers it names,
  each item a button that hides or shows one, and `onisolate` says which
  one is under the mouse or the keyboard focus, so the app can dim the
  others. The items take an `id` and `hidden`, and the callbacks the type
  of the `id`, so a union of layer names needs no cast. Without `ontoggle`
  the legend is what it was (#127).

### Changed
- The skill's description names a loading or stale state and the texts
  the components say in another language among the cases it covers, and
  asks to read it before searching `node_modules/plancia-ui`. Measured
  with a trigger eval: 20 requests in `evals/attivazione.json`, half that
  need the package without naming it and half near misses, each run three
  times in a fresh session (claude-sonnet-5-5, Claude Code 2.1.310). With
  the 0.12.2 description, 8 of the 10 requests that need the package
  called the skill. In the two that did not, a loading placeholder and the
  components' texts in Italian, the agent searched the installed package.
  With this one, 9 of 10 passed: the small chart called it once in three,
  and 9 times in 10 runs more. Its two misses read the skill's files
  without calling it. None of the 10 near misses called it, before or
  after. Run again for this version (Claude Code 2.1.341): all 20 passed,
  every one of the 60 sessions going the right way.

### Removed
- `AGENTS.md` from the package: it says how to change plancia-ui, not how
  to use it, and is read on GitHub. The tarball goes from 99.7 to 94.3 kB,
  and CI now fails on a file off the list or over 150 kB.

### Fixed
- The skill's entry for `Age` says that without `title` the absolute time
  lives only in the tooltip, which a finger never shows, and to write it in
  the text where it matters. Found by the reference consumer with a fresh
  agent, which had to work it out alone.
- The skill no longer points a project at files its copy does not have:
  the recipe files and the tests are said to be in the library's
  repository, and the changelog at the root of the installed package
  (`node_modules/plancia-ui/CHANGELOG.md`), not next to the skill.

## [0.12.2] — 2026-10-26

### Added
- The skill carries `metadata.version` in its frontmatter, the version of
  the package it ships with, so a project that keeps a copy in
  `.claude/skills/plancia-ui/` knows which version the copy describes.
- `liveMessage` and `DEFAULT_THEME` have their entries in the reference;
  they were exported without one.

### Changed
- The skill is split. `SKILL.md`, which an agent reads whole every time it
  uses the skill, keeps which component for which need, the setup, the
  usual shape, the rules, what goes wrong and whose fault it is, what not
  to do and what is not covered: 256 lines and about 3,700 tokens, from
  800 lines and 12,300. Every export with every prop moves to
  `references/api.md`, classes, tokens and densities to
  `references/css.md`, seven whole recipes to `references/recipes.md`,
  each opened only when needed.
- The skill is checked against the code by the package's tests: each of
  the 68 exports has its section in `references/api.md` and no section
  names anything else, the 207 props of the 36 components are named in
  their sections, the names `SKILL.md` cites exist, every `--p-*` token
  the skill names is defined, its setup example runs in Node, and its 8
  Svelte examples are the exact recipe files the showcase compiles (3
  fragments are marked as not checked). Tried with a fresh agent
  (claude-sonnet-5-5, Claude Code 2.1.310) on a task that did not name the
  package, a panel of map layers: it called the skill, never opened the
  installed sources, and its panel passed svelte-check.
- `references/css.md` writes every token in full (`--p-t14`, not `t14`),
  as the project's CSS uses it and as an agent searches for it.
- README: a project copies the skill from `node_modules` into
  `.claude/skills/plancia-ui/` and keeps it in git. `npx skills add` is no
  longer the advised way: it takes the skill from the `main` branch on
  GitHub, which may describe props the installed version does not have.

### Fixed
- Every text file of the package ships with LF line endings. 0.12.1
  carried CRLF in 45 of its 105 files (`SKILL.md`, the `.svelte`
  components, `base.css`, `LICENSE`), packed from a Windows checkout,
  which turned red a consumer that compared its copy of the skill byte for
  byte on Linux.
- The densities in the reference are a table of every density token, as
  `tokens.css` sets them. The summary they replace read as 26 px buttons
  in the compact density, where they are 32 (26 is the small button).

## [0.12.1] — 2026-10-17

### Fixed
- `Tooltip`: a `title` that changes while its tooltip shows replaces the
  text at once. A button naming its next action ("Close panel", "Open
  panel") kept offering, after the click, the action just done until the
  pointer left it and came back (#104).

## [0.12.0] — 2026-10-15

### Added
- `Rail`: tabs in a narrow column beside their panel, an icon over a short
  label for each, for a console with more modes than a row of tabs holds.
  One tab stop, up and down choose; the panel can hide while the rail
  stays, and choosing an item opens it again; room for a brand on top and
  a few actions at the bottom. Requested by the reference consumer.
- `--p-rail-w`: the width of the column of a `Rail`, a density token:
  64 px, 56 on touch.
- `PanelHead`: `title` takes a snippet too, for a title that is drawn (a
  brand as an SVG), which carries its own text alternative. A title that
  is text stays a string.

### Changed
- Documentation: the `Section` entry of the skill says how to give rows put
  straight in its body the side step a `ListItem` has; in a container
  without padding they sat flush with its edge.

### Fixed
- `Bars`: a row of bars that are all zero draws no bar. It was drawn at
  half the height of the chart, so a quiet series read as steady activity;
  the same with `max={0}` (#90).
- `Sparkline`: a flat series lies on the end of the scale the app pins: a
  row of zeros with `min={0}` sits on the bottom, no longer in the middle.
  With neither end pinned it stays in the middle.
- `Tooltip`: a tip that repeats the element's accessible name is no longer
  read a second time as its description. An icon button with the same
  `aria-label` and `title` was announced twice: `InfoButton`, the close
  buttons of `PanelHead` and `InfoCard`, an item of `Rail` with a `title`.

## [0.11.1] — 2026-10-10

### Fixed
- `Tooltip`: a box narrower than `maxWidth` is centered on its element. It
  was placed as if it were `maxWidth` wide, so a short tooltip (an icon
  button, a chip) stood to the left of its element, at times beyond it.
- `Slider`: the focus ring of a thumb at either end stays whole inside a
  container that clips: the frame keeps 4 px of air at both ends, the width
  of the ring, so the track is 8 px shorter in the same width.

## [0.11.0] — 2026-10-08

### Added
- `Slider`: a value scrubbed along a range (a moment of a year, a frame of
  an animation), a native `<input type="range">` with the look of the
  theme, the same in Chromium, Firefox and Safari: a required `label`,
  `min`, `max`, `step`, a bindable `value`, `valueText` read in place of
  the number, and a few `marks` ticked under the track with an optional
  short label. The track fills in the accent up to the thumb; on touch the
  thumb is as large as a finger and a drag along the track never scrolls
  the page (#77). A playback recipe, in the skill and on the recipes page,
  puts it between a play/pause and a "now" `Button`.

### Fixed
- `Tooltip`: shows inside an element in fullscreen. An element in
  fullscreen is drawn alone, and the box, mounted at the root, stayed
  behind it while the native tooltip was gone too; the box is now a
  popover in the top layer, above a fullscreen element and out of reach of
  the `overflow` and `z-index` of its ancestors. A browser without the
  Popover API keeps the fixed box as before (#76).

## [0.10.0] — 2026-09-29

### Added
- `Tabs`: `fill`, for a sidebar as tall as the screen: the frame is a
  column the app sizes, the tabs stay put and the panel takes the height
  left and scrolls under them, starting at the top on every change. Its
  focus ring is drawn inside, where the column cannot clip it (#64).
- `p-detail`: a class for a detail in the open, under what it explains —
  the fact that would otherwise live only in a `title`, which a touch
  screen never shows. 11 px, the ui font, dim, wrapping: the look of the
  detail of `ExpandableRow`, for when there is nothing to open.
- `Sparkline`: `lines`, thresholds drawn across the chart at given values,
  each with a short label at the left, in the space of `values`, so a
  logarithmic scale made by the app works too. A line outside the scale is
  not drawn and does not widen it: thresholds that span decades would
  flatten the series. The `ReferenceLine` type is exported.

### Changed
- `p-sec-title`: also the header of a table column, which the design rules
  now allow in spaced uppercase for the same reason as a chip's short
  label; the package still has no table. The class sets the ui font
  itself, as the rules say, so a header in a monospace table keeps it.

## [0.9.0] — 2026-09-26

### Added
- `Checkbox`: a native checkbox with its text beside it, named by its own
  `label`, with a `hint` read as its description and an `indeterminate`
  state for a "select all". The whole row is the tap target, 32 px on touch.
  A `Toggle` stays the switch of a row that names it.
- `RadioGroup`: one choice among a few options that need words or a hint,
  as native radios under a legend (`role="radiogroup"`): the browser moves
  the choice with the arrow keys. `value` is bindable; the `RadioItem` type
  is exported.
- `Fieldset`: the controls that answer one question, under a `legend` a
  screen reader reads on entering the group, with an optional hint, a
  hidden legend and a row layout.
- `Select`: one choice from a long list, as a native select with the look
  of the theme, so a phone opens its own picker. Named by `label`, like
  `Toggle`; a `placeholder` shows while the value is none of the items;
  `size="sm"` for a row. Its text stays 16 px on touch, so iOS does not
  zoom. The `SelectItem` type is exported.
- `Tabs`: tabs that swap the panel under them, with the ids and the roles
  tied by the package and the keyboard of the WAI-ARIA tabs pattern: one
  tab stop, the arrow keys choose, Home and End go to the ends. The panel
  is a snippet that receives the chosen `id`; the tabs share the width and
  their text wraps in a narrow sidebar. The `TabItem` type is exported.

### Fixed
- `ExpandableRow`: on touch the row keeps its 32 px under a universal
  reset the app loads after the package (`* { margin: 0; padding: 0 }`),
  which left it as tall as its text. The padding that gives the height now
  weighs as much as an element: more than the reset, still less than a
  class of the app (#56).
- `Tooltip`: while it shows, its id is added after the element's own
  `aria-describedby` instead of replacing it, so a description the element
  already had (a hint, an error) is still read. On hiding it takes away
  only its own id, where it used to put back the value it found, undoing a
  description the app had changed in the meantime.

## [0.8.0] — 2026-09-23

### Breaking
- `Toggle`: `label` is required. The rows a toggle sits in (`ControlRow`,
  `SettingRow`, `ListItem`) are `div`s and do not name it, so a toggle
  without `label` was announced as "checkbox, checked" and nothing else.
  **How to migrate**: pass the text of the row,
  `<Toggle label="Orbit lines" bind:checked={orbits} />`; svelte-check and
  TypeScript point at every toggle that has none.

### Added
- `Chip`: `uppercase`, a short label (LIVE, an alert type) in the spaced
  uppercase of `p-sec-title`, 11 px, 600, the ui font. The app writes the
  text in normal case: a screen reader reads a word instead of spelling it.
  It is the shape a `Badge` would have had; the design rules now allow
  spaced uppercase in section titles and in the short label of a chip,
  never in running text.
- `Bars`: `readout`, the reading of a bar as in `Sparkline`: a mouse
  hovers, a finger drags across the bars and keeps the reading when
  lifted, the arrow keys move it on the focused chart, Esc hides. The
  picked bar stays whole and the others fade; the box shows the text the
  app formats, kept inside the width. On touch the tooltip of a bar is
  silent, so without it a finger could not read a single bar. Requested
  by the reference consumer (#46).
- `ExpandableRow`: a row that opens its detail below itself. The whole row
  is a native button with `aria-expanded`, the detail a full-width line
  under it; `open` is bindable and `onchange` reports every tap, so the
  app keeps one row open at a time. The row's content and layout are the
  app's (a flex row by default, a `subgrid` of a list with columns through
  a class of its own). On touch the tooltip is silent, and several rows
  carried their detail only in a `title`: this is where a finger reads it.
  Requested by the reference consumer (#29).
- Density token `--p-tap-h`: the least height of a line of text that is a
  tap target, natural in compact and comfortable, `--p-control-h-sm`
  (32 px) on touch. `ExpandableRow` reads it.
- `Drawer`: a panel that slides in from a side of the app's container.
  `modal` (a phone, a short screen) puts it over the stage with a scrim
  that closes it, Esc and focus trapped inside, as a dialog; otherwise it
  is a column beside the stage that the user retracts. Focus moves in on
  open and back to the `opener` on close; a closed drawer is `inert`; the
  safe-area insets of the edges it touches are its own. The app owns
  `open`, the `side`, the width (a class) and the content. Extracted from
  the reference consumer's drawer, rebuilt for the phone.
- `List` and `ListItem`: the framed list of a console, for layers, sources
  and instruments. `List` is a real list for screen readers, named by
  `label`, items 10 px apart, with an optional `footer` line for the
  attribution. `ListItem` is an inset card with a head (the `ControlRow`
  shape: `label`, `title`, `help`, `controls` on the right) and the body
  under it, often shown only while the item is on; without a label the
  body is the whole card. The body spaces its blocks by itself: 8 px after
  the head, `MetaRow` and `LegendDots` keep their 6 px. Designed on the
  inventory of the reference consumer's lists (#29).
- `LiveRegion` forwards attributes to its region: an app gives it an `id`
  (`<LiveRegion id="live" />`) and a smoke test finds what screen readers
  would hear without guessing a selector. Role, politeness and class stay
  the package's (#31).
- `setLabels({ locale })`: the language of what the package formats with
  `Intl` (`Age`, `formatAge`), set once with the labels instead of on
  every `Age` (#32).

### Changed
- Documentation: the README presents the package (what it does, how it
  looks, what is in the box, a quick start); the reference for building
  with it, every component, prop, class and token, is
  `skills/plancia-ui/SKILL.md`, for developers and coding agents alike. The
  table of props moved out of the README, where it repeated the reference.
- `base.css`: links are underlined, with a soft line in the accent that
  takes the full color under the pointer, so they are not told apart by
  color alone (WCAG 1.4.1); they were plain until hovered.
- `Age` and `formatAge` without a `locale` follow the page: the `locale` of
  `setLabels()`, then the `lang` of the root element, then the browser's.
  A page written in Italian no longer shows "3m ago" to a browser set to
  English. An app whose `lang` does not match its text sees the ages change
  language: the fix is the `lang` (#32).

### Fixed
- `Button` and `Chip`: a `class` passed by the app is added next to the
  component's own; it used to replace it and leave the button or the chip
  without its style. Reported by the reference consumer.
- `base.css`: a `<summary>` gets the themed focus ring instead of the
  browser's outline, so the native `InfoCard` and any `<details>` of the
  app match the other controls; in `InfoCard` the ring follows the card's
  rounded corners (#30).
- `Toggle`: the tap area is as tall as a small control, 32 px on touch,
  while the track keeps its size; on a phone it was 26 px.
- `PanelHead`: the close button no longer narrows when the actions are
  wide; on a phone it went down to 29 px.
- `InfoCard`: on touch the summary is 32 px tall, and a link on a line of
  its own gets a 32 px tap area; nothing moves in the other densities.
- Light theme: the text colors reach 4.5:1 on every surface and on their
  own `-soft` background (chips, pressed buttons, the small `Segmented`);
  they were between 3.6 and 4.5:1. Same hue and chroma, lower lightness in
  OKLCH: `--p-accent` #0077b6 → #006399, `--p-ok` #047857 → #056c4e,
  `--p-warn` #b45309 → #9b4603, `--p-yellow` #a16207 → #895201,
  `--p-orange` #c2410c → #ab3500, `--p-info` #0369a1 → #026499;
  `--p-danger`, `--p-neutral` and `--p-text-dim` darken by a hair. Their
  `-soft` backgrounds, the four glows and the NOAA `--p-scale-*` ramp
  follow, so a G2 bar and a G2 chip keep one color. The dark theme does
  not change.
- `Chip`: a free `color` stays readable in the light theme: the text leans
  toward the text color (45 % in OKLab), 4.5:1 even for white, lime or
  yellow. The dark theme keeps the pure color.
- `--p-z-tooltip` is 500, above `--p-z-modal` (400): a tooltip inside a
  modal (a modal `Drawer`, a dialog of the app) was hidden under it.
- `FloatingPanel`: a body that scrolls with nothing focusable in it becomes
  a tab stop, so the keyboard can scroll it in Safari too (Chrome and
  Firefox did it by themselves).

## [0.7.0] — 2026-09-21

### Added
- `touch` density: `data-density="touch"` sizes rows, buttons, toggles and
  input text for a finger (44 px rows, 40 px buttons, 32 px small buttons,
  44×26 toggles, 16 px inputs so iOS does not zoom on focus). A coarse
  pointer (phone, tablet) gets it by itself when the root element sets no
  density; an app that sets one keeps it.
- Density tokens `--p-control-h`, `--p-control-h-sm`, `--p-toggle-w`,
  `--p-toggle-h`, `--p-input-size`, defined for the three densities:
  `Button`, `Toggle`, `Segmented`, the close of `PanelHead` and `InfoCard`
  and the tap target of `InfoButton` read them instead of fixed sizes.
- `base.css`: inputs, selects and textareas take their text size from
  `--p-input-size` (zero-specificity rule, any app rule wins).
- `Section`: `summaryTitle` puts a tooltip on the summary, with the help
  cursor, for the app to explain a compressed reading ("512 km/s · Bz −4").
  Requested by the reference consumer (#19).
- `Sparkline`: a `null` value is a gap (the pen lifts, a lone sample is a
  dot, the end dot sits on the last real value); `zeroLine` draws a thin
  line at 0 with the scale stretched to hold it; `markIndex` draws a dashed
  vertical marker at an index; `readout` shows the sample under the pointer
  (a mouse hovers, a finger drags along the line, the arrow keys move it on
  a focused sparkline) as a dot on the line and a monospace box that stays
  inside the width. Requested by the reference consumer (#20).
- `plancia-ui/theme` exports the phone breakpoint: `PHONE_BREAKPOINT`
  (700), `PHONE_MEDIA` for `matchMedia` and `isPhone()`, so an app stops
  repeating the number the package's own rules use.

### Changed
- `FloatingPanel` under 700 px is a bottom sheet: anchored to the bottom
  edge at full width, top corners rounded, the head fixed and the body
  scrolling inside `60dvh` by default, padded by the safe-area inset of a
  phone (add `viewport-fit=cover` to the viewport meta). It used to keep
  the app's `top` and take the width with gutters. Heights use `dvh`, so
  the address bar of a phone browser no longer hides the bottom of a panel.
- Hover styles of every component and of `base.css` apply only under
  `@media (hover: hover)`: on a touch screen a tap no longer leaves the
  highlight stuck on buttons, rows, toggles and section titles.
- `Tooltip` is silent on touch: a finger shows no tooltip, and neither does
  the focus a tap gives on some phones; keyboard focus and a hovering
  pointer work as before. A `title` must not be the only place a fact
  lives (`InfoButton` is the way on a phone).
- `SettingRow` honors `--p-row-h` as its minimum height: 40 px in the
  comfortable density (it stayed at 32), 44 on touch; compact is unchanged.
- `InfoCard`: the close button of an inline card is 26 px like the close
  of `PanelHead`, instead of 22.

## [0.6.0] — 2026-09-19

### Added
- `FloatingPanel`: a panel floating over a stage, with the frame, a
  `PanelHead` touching the edges, a body that scrolls inside a bounded
  height, Esc closing while focus is inside, focus returning to the
  `opener` on close, full width with gutters under 700 px. The app positions
  it with a class of its own and decides when it exists.
- `Tooltip`: one themed tooltip for the whole page, mounted once at the
  root, delegated on `title`: the text moves to `data-tip` and renders in a
  glass box below or above the element, on the side that covers less of
  the elements in `avoid`; focus shows it at once, Esc hides it, the anchor
  gets `aria-describedby` while visible. Apps keep writing `title`.
- Dataviz tokens, in both themes: `--p-viz-1..6` (categorical, six hues in
  a fixed order: blue, rose, lime, violet, orange, teal), `--p-seq-1..7`
  (sequential, the accent hue from near-zero to full) and `--p-div-1..7`
  (diverging, blue to red through a neutral midpoint at `--p-div-4`).
  Computed and validated per theme on the card surface: lightness band,
  chroma floor, colorblind separation of adjacent slots (worst pair ΔE 12.4,
  target 8), 3:1 contrast. Series colors: never the status tokens.
- `Sparkline` and `Bars`: a line and a short series of bars in a box, no
  axes, on the dataviz tokens (2 px stroke, optional area and end dot;
  thin bars with rounded data-ends anchored to a zero baseline and a 2 px
  surface gap, a color per bar when it means a level). Named for assistive
  technology by `label`; text and axes stay outside, in the text tokens.
- `Kbd`: a key as shown in hints ("Esc closes"), monospace on a raised
  inset.
- `announce(text)` and `LiveRegion`: the polite live region for what
  follows an action of the user and cannot be seen on the stage; the text
  empties after five seconds and the same text is read again. `announce`
  is plain JavaScript from `plancia-ui/live`, to call from a store;
  `LiveRegion` is mounted once.
- `InfoButton` and `InfoCard`: the (i) that opens the explanation of a
  datum (a disclosure button: `active`, `controls`, name from `setLabels()`)
  and the frame of the explanation, an inset card with the typography for a
  paragraph, a `<dl>` of facts and a link, either a native `<details>` with
  a `summary` or an always-open region with a close button. The text stays
  in the app.
- `setLabels()` gains `info`, the accessible name of `InfoButton`
  ("What is this").
- `plancia-ui/theme` and `plancia-ui/labels`: the theme helpers and
  `setLabels()` as plain-JavaScript entries, loadable from Node without the
  Svelte compiler (an entry point tested in Node, a vitest run without the
  Svelte plugin). The package index still re-exports them; it also pulls in
  the `.svelte` components, which plain Node cannot load.

### Changed
- `Section` opens and closes with a height transition on the motion tokens
  (off under `prefers-reduced-motion`); closed content stays mounted,
  `inert` and hidden from readers, instead of `hidden`. `FloatingPanel`
  fades in on mount.
- `getLabels()` returns a snapshot; the reactive form is the `labels` store
  (`svelte/store`), which the components subscribe to. `setLabels()` is
  unchanged.

## [0.5.0] — 2026-09-18

### Added
- `Section`: a collapsible console section with the `p-sec-title` title, a
  one-line `summary` readable while closed, optional `actions` on the right
  and the content under it. `open` is bindable and `onchange` reports the
  click: the state belongs to the app, the package stores nothing. Closed
  content stays mounted and hidden, so its state survives.
- `Status`: the inline state of a datum or a layer, a spinner while
  `loading` and a status dot with the tone otherwise (`ok`, `stale`,
  `error`, `idle`), a short `text`, a `title` that explains. `Notice` is
  the block message, `Status` the glance inside a row.
- `Age`: the freshness of a datum as a chip ("3m ago"), neutral while fresh,
  `warn` past `staleAfter`, `danger` past `deadAfter`; text from
  `Intl.RelativeTimeFormat` in the app's locale, absolute time as tooltip,
  refreshed every thirty seconds. `formatAge(ms, locale)` is exported.
- `p-spinner`: the 12 px loading spinner as a base class.
- `setLabels({ close, loading })`: the default accessible names of the
  `PanelHead` close button and of the `Skeleton` region are set once, before
  mount, in the language of the app, instead of passing `closeLabel` and
  `label` everywhere; a prop passed to a component still wins. Reactive: a
  change at runtime reaches the components on screen.
- Theme helpers exported from the package: `parseTheme`, `applyTheme`,
  `readStoredTheme(key)`, `rememberTheme(theme, key)`, `applyStoredTheme(key)`,
  `readRequestedTheme()` and the `Theme` type. The app still decides when to
  apply the light theme and under which storage key; it no longer writes the
  same six functions itself.

### Fixed
- `KeyValue` and `Stat`: every `Tone` now colors the value (`orange` and
  `neutral` did nothing); `KeyValue.subTone` too.
- `SettingRow`: a `class` passed by the consumer is added next to the
  component's own instead of being dropped.

## [0.4.0] — 2026-09-16

### Breaking
- `PanelHead` and `Skeleton`: the default accessible labels are now in
  English (`closeLabel` "Close", `label` "Loading") instead of Italian. How
  to migrate: an app in another language passes its own text, for example
  `<PanelHead closeLabel="Chiudi" …>` and `<Skeleton label="Caricamento" />`;
  an app that already passes them sees no change.

### Added
- Own repository for the package (`github.com/Tabrigos/plancia-ui`): the
  showcase in `showcase/`, the documents in `docs/`, CI (tokens regenerated
  identical to the committed ones, build, svelte-check and build of the
  showcase, `npm pack`).
- `skills/plancia-ui/SKILL.md`, in the tarball: the complete usage guide
  for AI coding agents (every component, prop, class and token, with the
  rules of the system), in the Agent Skills format. Installable with
  `npx skills add Tabrigos/plancia-ui`.
- `AGENTS.md`, in the tarball: how to get into the project, write the code,
  version it, keep the changelog and publish. `CONTRIBUTING.md`.
- The showcase is online at https://tabrigos.github.io/plancia-ui/ (GitHub
  Pages, rebuilt from `main` on every push), in English, with `?theme=light`
  in the URL to open it in the light theme.
- README rewritten as a short entry point, with the `repository`,
  `homepage` and `bugs` fields in `package.json`; `docs/tokens.md` and
  `docs/design-rules.md` take the details.

### Changed
- Documentation, changelog and commit messages are in English from now on;
  files still in Italian get translated whole when they are touched.

## [0.3.0] — 2026-09-14

First version published on npm.

### Added
- **Light theme**: the `light` block of `tokens.json` redefines every color
  token under `[data-theme="light"]`; the build script refuses a key present
  in one theme only. The project puts the attribute on the root element, the
  package never decides when.
- `--p-scale-0..5` ramp (NOAA scale levels 0–5) and `--p-yellow`, both in
  both themes.
- Packaging with `@sveltejs/package`: `dist/` with the `.svelte` files as
  they are, the compiled `.ts` and the `.d.ts`; `tokens.css`, `base.css` and
  `tokens.json` copied as assets. `prepublishOnly` regenerates tokens and
  package.
- `LICENSE` (MIT) and this changelog.

### Changed
- `Segmented`: the shadow of the active item uses the border token instead
  of a fixed black (it clashed in the light theme).

## [0.2.0] — 2026-09-11

### Added
- `MetaRow`, `ControlRow`, `SettingRow`, `LegendDots`.
- `Segmented` with the inline `size="sm"` variant.
- `p-help` and `p-sr-only` utilities.

### Changed
- `KeyValue` drops a value that does not fit next to the label to its own
  full line instead of overlapping or truncating it.
- Typographic scale with an 11 px minimum: every consumer goes through the
  tokens.
- `SettingRow` keeps its own class when the consumer passes one and forwards
  `data-*` attributes.

## [0.1.0] — 2026-09-10

First extraction from the Sidereus cockpit: tokens (`tokens.json` →
`tokens.css`), base styles and ten components (`Button`, `Chip`, `Toggle`,
`KeyValue`, `Stat`, `PanelHead`, `Skeleton`, `Notice`, `Legend`,
`Segmented`), plus `scaleTone()`.
