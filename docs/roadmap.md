# Roadmap

What plancia-ui is likely to grow next, in order. It is a plan, not a
promise: a line moves when a consumer needs it or when the design is clear.
The rule for a new component still applies (`AGENTS.md` §3): the same shape
needed in more than one place, knowing nothing about the domain. Requests
from consumers arrive as GitHub issues; this file is updated with every
release, next to the changelog.

Releases follow the maintainer's policy: a minor collects substantial
work and ships when its whole band is merged; a patch ships only for a
small fix a consumer needs now.

## Next — from what the consumers find

0.11.0 shipped on 2026-10-08 the two issues of the reference consumer: the
`Tooltip` in fullscreen (#76) and `Slider` (#77), with a playback recipe
in place of a `Transport` component; 0.11.1 shipped on 2026-10-10 what it
found adopting it. 0.12.0 shipped on 2026-10-17 the band picked on
2026-10-13: `Rail`, tabs in a narrow column beside their panel, with its
width as a density token (`--p-rail-w`); a `PanelHead` title that can be a
snippet, for a brand drawn as an SVG; #90, a flat series laid on the end
of the scale the app pins in `Bars` and `Sparkline`; `Tooltip` split in
two, its tip no longer read twice when it repeats an element's name; and a
line in the skill on loose rows in a `Section`. 0.12.1 shipped on
2026-10-17 what it found adopting it: a tooltip that follows a title
changing while it shows (#104). 0.12.2 shipped on 2026-10-26 the skill as
a short `SKILL.md` with references the tests check against the code,
carrying the package version, and every file of the package in LF, so a
project can keep a copy of the skill and compare it with the installed
one. 0.13.0 shipped on 2026-12-11 a `LegendDots` that commands the layers
it names, hiding one on a click and saying which one is under the mouse or
the focus (#127); the skill's description measured by a trigger eval; and
the package without `AGENTS.md`, with CI watching what goes into the
tarball. The next band comes from what the consumers find, as issues here,
and from the road to 1.0 below; the maintainer picks it.

## Later — waiting for a second use

- `Field`, the error state of a field and `NumberField`, waiting for a
  first use: the reference consumer asks for no typed input (#59). Designed
  on 2026-09-26 so they start from somewhere: `Field` binds a visible label
  with `<label for>` and ties a hint and an error to the control with
  `aria-describedby`, hint first; the error is set by the app after it
  validates, with `aria-invalid` and a border token at 3:1 in both themes,
  never a `role="alert"` of its own; `NumberField` is `type="text"` with
  `inputmode`, none when a negative value is allowed.
- `Combobox` (the satellite search), `DataTable` (passes list, system
  console), `Steps` (the steps of a lesson: "step 4 of 10" read by screen
  readers too, back and next, an index, the keys of a presentation remote,
  the buttons always in view on a phone): one use each in Sidereus today.
  When `DataTable` comes, its first column must be able to wrap on
  request: with `nowrap`, a long first column squeezes every other one.
- A section of the skill on dressing the theme in another brand: the app
  overrides the tokens from a sheet of its own switched on by
  `data-brand`, rebuilds `soft` and `glow` with `color-mix` and checks the
  contrast again; `base.css` is global, so a console embedded in a portal
  goes in an `<iframe>`.
- Icon set (close, info, sun/moon, locate, play/pause, expand).
- A high-contrast third theme (`forced-colors`) as a block in `tokens.json`.
- Use outside Svelte, in steps, each one only when a real non-Svelte
  project asks for it (explored on 2026-10-17, with no such project yet).
  The tokens already work anywhere: `tokens.css` alone gives any page the
  colors, the themes and the densities. (1) A documented CSS-only path:
  which files to import, what `base.css` resets for the whole page, the
  `data-theme` and `data-density` attributes. (2) A bridge sheet to that
  project's framework, mapping its variables onto `--p-*`: Tailwind v4's
  `@theme` takes them as they are; Bootstrap 5.3 also wants RGB triplets
  for its `-rgb` variables and an agreement with Reboot, which resets what
  `base.css` resets. (3) Only when that project needs a component's
  behavior: CSS classes shared with the Svelte components, before a
  web-components build, because a shadow root cuts the `aria-labelledby`
  and `aria-describedby` references the components rely on. Ports to
  React or Vue stay out: two copies of every component to keep in step.
  What makes step 3 costly is the CSS scoped inside each `.svelte` file,
  a point to weigh if the components' architecture is ever reopened.
- An installable PWA is the consumer's job (manifest, service worker);
  the package's part is the touch density and the sheet, in 0.7.0.
- Token export in Style Dictionary / Figma Tokens format.

## Infrastructure, whenever it fits

- Publishing from CI with npm trusted publishing plus staged approval, so
  no token lives on a machine: the workflow is there, 0.13.1 is the first
  version to use it; then npm is told to refuse tokens.
- The dataviz palette search (six hue families in OKLCH, every ordering
  scored on the worst adjacent colorblind pair, one order for both themes)
  lives outside the repository for now; if the ramps change, it becomes a
  script here.

## Toward 1.0.0

The major freezes the contract, and it is not the next step after 0.9: the
package goes on by minors (0.10.0, 0.11.0, …) until it has several
consumers, not only the reference one, and a feature set that has stopped
moving (decided on 2026-09-27). Before it, besides: every component with
tests and a visual-regression baseline (pixel comparison of the showcase in
both themes, on one operating system, since pixels differ between Windows
and Linux); every shape it ships used by at least one consumer; the skill
and the docs complete for an agent to build a console without reading the
code; no open question left.

## Decided

The open questions of 0.7.0, decided on 2026-09-22 and shipped in 0.8.0:

- **`Badge` is a `Chip` variant** (`Chip uppercase`). Spaced uppercase is a
  genre of consoles, the reference consumer uses it in four different
  places, and governing it in the package costs one variant. Rejected: no
  badge at all (the rule stays strict and the visual signal is lost) and a
  separate `Badge` component (two components for one shape).
- **`Drawer` yes, as a shape; `ConsoleShell` never.** Application layout
  stays out of the package, and the rule is only made clearer: layout is
  page grids and page skeletons, while a panel laid over the page with its
  own behavior is a shape, like `FloatingPanel`. A shell that has to bend
  to three applications becomes a pile of props; the reference consumer no
  longer asks for it.
- **`Toggle.label` required in 0.8.0**, not in 1.0: rows are `div`s and
  do not name the toggle, and 12 toggles out of 14 in the reference
  consumer had no accessible name. Rejected: a warning now with the requirement in 1.0, and a name given
  by the row through `aria-labelledby`.
