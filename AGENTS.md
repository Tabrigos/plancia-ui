# AGENTS.md — working on plancia-ui

A guide for whoever works on plancia-ui, human or agent. `README.md`
presents the package: what it does, for whom, how it looks.
`skills/plancia-ui/SKILL.md` and its `references/` are the reference for
building with it, every component, prop, class and token, for developers
and coding agents alike.
This file says how to change it, version it and publish it. If a document
and the code disagree, the code wins and the document gets fixed.

## 1. What you are touching

plancia-ui is a design system for dense consoles, dark by birth and light by
choice: CSS **tokens** (`--p-*`), **base styles** (`p-*` classes) and
**thirty-six Svelte 5 components**. It has one peer dependency (`svelte` ≥ 5)
and **no runtime dependency**: that is a rule, not an accident.

```
src/index.ts              exports the components, the types and scaleTone()
src/tokens.json           SINGLE SOURCE of the tokens: dark theme + `light` block
src/tokens.css            GENERATED from tokens.json (npm run tokens); committed
src/base.css              reset, typography, surfaces, p-* utilities, focus, reduced motion
src/components/*.svelte   one component per file, scoped CSS, tokens only
tests/                    vitest in jsdom: one file per component, tokens, scaleTone, the skill against the code;
                          skill.test.mjs (node:test, after the build): the skill against exports, example, tarball
scripts/build-tokens.mjs  the generator; it stops if a token is missing in one theme
scripts/check-phone.mjs   the showcase at 390 px in a headless Chrome: touch density, tap targets, axe, overflow
scripts/check-pack.mjs    what npm pack would publish: only the files on its list, under a ceiling in kB
evals/attivazione.json    the requests of the skill's trigger eval, half that need the package, half near misses;
                          bench/ is the small console it runs in; scripts/trigger-eval.mjs runs it
showcase/                 Vite showcase: every component in every state, and recipes.html (compositions, live
                          with their code: one file each in showcase/src/recipes/); reads ../src, not dist
skills/plancia-ui/        the reference for using the package, for developers and agents; in the npm package:
                          SKILL.md (short: which piece, rules, the usual shape) + references/ (api, css, recipes)
.claude/skills/plancia-ui a committed symlink to skills/plancia-ui: an agent working here reads the skill of this commit
docs/                     tokens, design rules, publishing, roadmap + archivio/ (history, never updated)
dist/                     output of `npm run build`, git-ignored: it is what goes to npm
```

### Language

Everything public is in English: identifiers, props, CSS classes, comments,
documents, commit messages, pull requests, issues and releases. The project
started in Italian and is moving over file by file: **when you touch a file
that is still in Italian, translate the whole file**, never a paragraph. Two
exceptions: `docs/archivio/` is history and stays as it is, and a component's
public prop names never change for language reasons (`sub` stays `sub`).
American spelling.

## 2. Getting started

Node 24, the version CI runs. It is what the tools need, not the package:
whoever installs plancia-ui only needs Svelte 5.

```bash
npm ci                      # root: svelte-package, svelte, typescript
npm run tokens              # tokens.json → src/tokens.css
npm run build               # tokens + svelte-package → dist/
npm test                    # vitest: one file per component in tests/, plus tokens and scaleTone
cd showcase && npm install  # once
cd showcase && npm run dev  # http://localhost:5174, HMR on the package sources
cd showcase && npm run check && npm run build   # svelte-check (covers ../src too) and build
npm run check:phone         # after the showcase build: 390 px, both themes, in Chrome (CHROME_PATH if not found)
npm run test:skill          # after the build: the skill against the exports, its js example, the tarball
npm run check:pack          # after the build: only what a consumer uses goes to npm, under 150 kB (97 kB today)
npm run eval:trigger        # after the build, by hand: does the skill's description make an agent call it (model calls, ~3.5 $)
```

The showcase is the test bench: **every change is looked at there, in both
themes and both densities, before it counts as done.** The tests in `tests/`
cover what the reference promises for each component (roles, accessible names,
props, classes) and that the committed `tokens.css` is what `tokens.json`
generates; they run in jsdom, so layout is checked by eye in the showcase,
not by a test.

## 3. How the code is written

The package must stay readable by a developer who opens it for the first
time, without tools. In practice:

- **one component, one file, under ~120 lines** including styles. If it
  grows, it is two components;
- **full names**: `subtitle`, not `sub` (where `sub` exists today it means
  "secondary line" and the reference explains it: do not add more); no new
  abbreviations, no acronyms;
- **props typed inline** in `$props()`, with one line of JSDoc on every prop
  that does not explain itself (see `SettingRow.svelte`);
- **a comment says why**, never what: the what is read from the code. A
  comment at the top of the component says what it is for and which design
  rule it embodies;
- **CSS**: tokens only (`var(--p-*)`), one declaration per state, grouped by
  selector; no `!important`, no hand-written colors or sizes, no text under
  11 px. A transparency is `color-mix(in srgb, var(--p-x) N%, transparent)`;
- **no JavaScript where CSS is enough** and no dependencies: if a library
  seems necessary, open an issue first;
- **what runs without a component gets its own entry**: a helper meant for
  an entry point, a store or a pure module (the theme helpers, `setLabels`)
  is exported from a JavaScript-only subpath (`plancia-ui/theme`,
  `plancia-ui/labels`), not only from the package index. The index
  re-exports the `.svelte` components, and whoever imports it from plain
  Node — a vitest run without the Svelte plugin, a script — fails on the
  first `.svelte` file. Found with the reference consumer on 2026-09-18: its
  pure theme module could not use the helpers of 0.5.0;
- **no text in a component**: what the package says by itself (an
  accessible name, a tooltip) is a key of `setLabels()` with an English
  default, read from `$labels`, and a row in the labels table of the skill;
  everything else comes from props. `tests/texts.test.ts` fails on a
  literal text in the markup or on a key missing from the table;
- **accessibility by default**: every interactive element is a native element
  (`button`, `input`), has the visible focus ring inherited from `base.css`
  and an accessible name; `aria-pressed` for toggling states; `role="alert"`
  only for errors;
- **the package knows nothing about the domain**: no product copy, no data
  sources, no application layout. A component comes in when the same shape is
  needed in more than one place. Layout means page grids and page skeletons
  (a console shell stays in the app); a panel laid over the page with its
  own behavior — `FloatingPanel`, a drawer — is a shape, and can come in.

### Checklist for a new or changed component

1. the file in `src/components/`, exported from `src/index.ts` (with its types);
2. a section in the showcase that shows it in every state;
3. its test file in `tests/components/`, on what the reference promises;
4. its entry in the skill, the reference developers and agents read
   instead of the code: the row of the "Pick the right piece" table in
   `skills/plancia-ui/SKILL.md` and the full `### ` section in
   `references/api.md`, same props, same rules, kept as complete as the
   code (the tests fail on an export or a prop the reference does not name);
5. a new component only: its place in the README's "What is in the box",
   with what it is for and no props. The README is the showcase of the
   package, and changes when a capability does, not with every prop;
6. the line in `CHANGELOG.md` under `[Unreleased]`;
7. if it adds a token: in `tokens.json` in BOTH themes, then `npm run tokens`
   and commit the regenerated CSS;
8. `cd showcase && npm run check` clean, showcase looked at in dark and light.

### The skill

The skill follows the code, in the same commit as the change it
describes; the tests make it so:

- `tests/skill.test.mjs` is the template shared with other libraries, copied
  as it is (only the constants at the top are this package's): portable
  frontmatter, `metadata.version` equal to `package.json` and present in
  the changelog, SKILL.md under 500 lines, every reference cited, LF only,
  one `### ` section of `references/api.md` per export of the index and
  none more, every name cited in SKILL.md exported, the `js` example
  running in Node, every file path SKILL.md cites opening from a project's
  copy (a file of the skill, `node_modules/plancia-ui/…` in the tarball, or
  said to be in the library's repository on the same line), the skill in
  `npm pack`. Fix it in the template, never here alone;
- `tests/skill-reference.test.ts` checks what the template cannot see in a
  Svelte package: every prop of every component in its section (read from
  the type of `$props()`, a type the component declares included; a
  component with no prop of its own is listed in `NO_OWN_PROPS` with the
  reason, or the test fails), every
  `--p-*` token it names defined in `tokens.css`, and every `svelte`
  block identical to a file of `showcase/src/recipes/`, which svelte-check
  compiles. A new recipe goes into `references/recipes.md`
  as it is; a fragment that is not a recipe is fenced `svelte nocheck`,
  with the reason in the line before;
- whoever raises the version raises `metadata.version` in SKILL.md too;
- when the description, the table or the "Do not" change, try the skill
  with a fresh agent and a task that does not name the package: it should
  call the skill and never open the installed sources;
- when the description changes, and at every minor, run the trigger eval
  again (`npm run eval:trigger` after the build; it needs the Claude Code
  CLI and costs model calls, about 3.5 $): each request of
  `evals/attivazione.json` three times, each in a fresh session of a copy
  of `evals/bench` that installs the packed package and copies the skill
  as a consumer does, without write tools. A request marked `attiva`
  passes when the skill is called in at least two runs out of three, a
  near miss when in at most one. The result goes in the changelog; a
  request that fails once is run again with `--only N --runs 10` before
  the description changes, since three runs are a small sample;
- `.claude/skills/plancia-ui` is a symlink, never a copy. On Windows git
  checks it out as a link only with Developer Mode and
  `git config core.symlinks true` (then `git checkout -- .claude/skills`);
  otherwise it arrives as a small text file and an agent working here
  opens `skills/plancia-ui/SKILL.md` by hand.

## 4. Versioning (SemVer, with the rules of a design system)

The **public contract** of the package is: the exported components and their
props; the NAMES of the `--p-*` tokens; the `p-*` classes of `base.css`; the
`exports` entries (`.`, `./theme`, `./labels`, `./live`, `./tokens.css`, `./base.css`, `./tokens.json`); the
`data-theme` and `data-density` attributes; the peer dependency. Everything
else is implementation.

| Version | When | Examples |
|---|---|---|
| **patch** `0.3.x` | a fix that does not change the contract | a bug, a wrong value, an accessibility regression, a token that clashed in the light theme, documents, build |
| **minor** `0.x.0` | a compatible addition | new component, new optional prop, new token (in both themes), new utility class, deprecation (still works, warns) |
| **major** `x.0.0` | a break | component, prop, token or class removed or renamed; a default that consumers rely on changed; peer dependency raised; the order or the name of the CSS files to import |

Extra rules:

- **changing the VALUE of a token** (a color, a size) is *patch* if it is a
  fix and *minor* if it is a deliberate redesign: in both cases the changelog
  says so, because the consumer sees it on screen;
- **while we are in 0.x** SemVer allows breaks in minor versions; we make
  them only with a **Breaking** entry in the changelog and a "how to migrate"
  line. From 1.0.0 on the table applies without exceptions;
- **a published version is never touched**: a mistake is a new patch;
- the version is raised in `package.json`, in `CHANGELOG.md` and in the
  `metadata.version` of `skills/plancia-ui/SKILL.md` **in the same
  commit**, titled `Version X.Y.Z`, with the tag `vX.Y.Z` on that commit.

## 5. Changelog

`CHANGELOG.md` follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Rules:

- there is always `## [Unreleased]` at the top; **every commit that changes
  `src/` adds its line there**, in the same commit. A commit without a
  changelog line is either documentation or a mistake;
- sections, in this order and only the ones needed: **Breaking** (with the
  "how to migrate" line), **Added**, **Changed**, **Deprecated**, **Removed**,
  **Fixed**, **Security**;
- a line describes **what the user of the package sees**, not the
  implementation: it starts with the name of the component, token or class
  in backticks, says what changes and, if not obvious, why.
  Good: "`KeyValue`: a value that does not fit next to the label drops to a
  full line instead of overlapping it". Bad: "KeyValue refactor";
- on release `[Unreleased]` becomes `## [X.Y.Z] — YYYY-MM-DD` and a new empty
  `[Unreleased]` opens; the GitHub release text is that section, copied as is.

## 6. Git and GitHub

- `main` is always publishable. Anything under `src/` (what consumers see
  and what ends up in a version) goes on a branch and lands with a pull
  request, even when you are alone: CI runs before the merge and the PR is
  where the diff gets re-read. Documentation, showcase, CI configuration and
  metadata may go straight to `main` from a maintainer; if CI turns red
  after the push, it gets fixed at once. External contributors always open
  a PR;
- small commits, with a message in English that says what changes for the
  user of the package and why; the title is a sentence, not a code;
- no **personal data** in the message (names, surnames, e-mail addresses), no
  reference to **AI assistants** — `Co-Authored-By` trailers included — and no
  chronicle of the reasoning: the repository is public and git history is the
  part that never gets cleaned up;
- CI (`.github/workflows/ci.yml`) on every push and PR: `npm ci`, tokens
  regenerated identical to the committed ones, `npm test`, `npm run build`, the
  subpath exports imported from plain Node, `npm run test:skill`, svelte-check and build of the
  showcase, the showcase at phone width, `npm run check:pack` (nothing in
  the tarball off its list, which leaves this file out, and a ceiling of
  150 kB, raised only on purpose). A red PR is
  not merged. The phone-width check runs the built showcase, the recipes
  (on load, with the settings recipe on its second tab, and under a universal
  reset, `* { margin: 0; padding: 0 }`)
  and the phone layout recipe (on load, with its drawer open, with a sheet
  up) at 390 px in a headless Chrome, in both themes: the touch density in effect on a coarse
  pointer, no tap target under `--p-control-h-sm` (32 px) either way
  (hit-tested, a link inside a sentence and a tab panel exempt), an axe audit for WCAG 2.2
  A and AA, nothing sticking out. It measures the DOM and never compares
  pixels, which differ between Windows and Linux; its screenshots are kept
  as an artifact to look at;
- no personal files in the repo: `CLAUDE.md` is in `.gitignore` on purpose
  (whoever works with Claude Code keeps their own, importing this file). The
  shared instructions live HERE.

## 7. Publishing to npm

1. `[Unreleased]` → `[X.Y.Z] — date` in the changelog, version in
   `package.json` and in the `metadata.version` of the skill, commit `Version X.Y.Z`, tag `vX.Y.Z`;
2. check that the skill (`skills/plancia-ui/`) and the changelog tell the same
   story, and that the README still describes what the package can do: the
   reference ships in the package and must not lag behind the code;
3. `npm run build` and `npm run check:pack`: the tarball contains only
   `dist/`, `skills/`, `README.md`, `CHANGELOG.md`, `LICENSE`
   (`files` in `package.json`), every text file in LF; nothing from a
   consumer, no sources, not this file, which is for whoever changes the
   package and is read on GitHub;
4. push commit and tag: the tag starts `.github/workflows/publish.yml`,
   which checks that it matches `package.json`, runs the tests and the
   checks of the package again and puts the version in npm's staging area
   (`npm stage publish`, trusted publishing, no token);
5. a maintainer approves the version on npmjs.com with the second factor:
   until then nothing is out. Then the GitHub release with the changelog
   text; `docs/roadmap.md` updated: what shipped goes out, what moved goes up;
6. in the reference consumer (Sidereus) raise the version and verify.

Details and history in `docs/publishing.md`.

## 8. What not to do

- do not import the package sources through an alias from an external
  consumer: the contract is `dist`, the showcase is the only exception;
- do not add a runtime dependency;
- do not write a color, a size or a z-index by hand;
- do not rename a token or a prop "for cleanliness": it is a major, and it
  gets discussed;
- do not update the documents in `docs/archivio/`: they are history.
