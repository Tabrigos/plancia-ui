# Publishing plancia-ui

The package is on npm as `plancia-ui` (unscoped, `publishConfig.access:
public`); the first published version was 0.3.0 on 2026-09-14. The
procedure is in `AGENTS.md` §7; this document keeps the details and what is
still missing.

## How a version is published

1. Version, changelog and the `metadata.version` of the skill in the same
   commit, `Version X.Y.Z`, tag `vX.Y.Z`.
   A published version is never touched again: a mistake is a new patch.
2. The skill (`skills/plancia-ui/SKILL.md` and its `references/`) and
   `CHANGELOG.md` tell the same story, and the README still describes
   what the package can do. The reference ships in the tarball: a prop
   added to the code and missing there is a bug, and `npm test` fails on
   it.
3. `npm run build` and `npm run check:pack`. The tarball contains `dist/`
   (the `.svelte` files as they are, the compiled `.js`, the `.d.ts`,
   `tokens.css`, `base.css`, `tokens.json`), `skills/`, `README.md`,
   `CHANGELOG.md`, `LICENSE`. Nothing from a consumer, no sources, no
   showcase, no `AGENTS.md` (since 0.13.0: it is for whoever changes the
   package, and lives on GitHub). The check fails on a file off that list
   and over 150 kB.
4. **Push commit and tag.** The tag starts `.github/workflows/publish.yml`:
   it stops if the tag is not the version in `package.json`, runs the
   tests, the build and the checks of the package again, then `npm stage
   publish`. A run that failed for a passing reason is run again from the
   Actions page.
5. **Approve the version** on npmjs.com (the Staged Packages tab of the account)
   with the second factor; the workflow cannot do it. Until then nothing is
   out, so a tag pushed by mistake publishes nothing: reject the staged
   version. Then the GitHub release with the changelog section as text.
6. In the reference consumer (Sidereus) raise the version and verify: its
   token test reads `tokens.json` and `tokens.css` from the installed
   package, and its smoke test uses every component. A version that passes
   this repository's CI has only proven that it compiles.

## Trusted publishing

npm trusts the workflow itself, through GitHub's OIDC identity: no token is
stored on a machine or in the repository's secrets. It is set once on
npmjs.com, in the package's Settings → Trusted publishing → GitHub Actions:

- organization or user `Tabrigos`, repository `plancia-ui`, workflow
  filename `publish.yml`, no environment;
- `npm publish` left unchecked: the workflow can only stage.

A new configuration expires if no publish succeeds within 2 days, so it is
added right before a release. It cannot be edited, only deleted and created
again, and npm does not check it on save: a wrong name shows up as a failed
run. Renaming the workflow file breaks it.

The first version to go out this way was 0.13.1, on 2026-12-25; npm also
signed its provenance, which `npm audit signatures` verifies in a project
that installs the package. No token is needed anymore: under Settings →
Publishing access the choice is "Require two-factor authentication and
disallow tokens", which leaves trusted publishing working. Up to 0.13.0 a
version was staged from the publisher's machine, with a granular token of
type "Read and write (stage only)".

A stage-only token cannot create a package that does not exist yet
(`E_STAGE_REQUIRED`): 0.3.0 went out with a "publish and stage" token.

## Tests

Since 2026-09-16 the components have tests of their own (`npm test`: vitest in
jsdom with `@testing-library/svelte`, one file per component in
`tests/components/`, plus `tests/tokens.test.ts` and `tests/scaleTone.test.ts`),
run by CI before the build. They check what the reference promises: roles and
accessible names, props, classes, the snippets, the default labels, that the
committed `tokens.css` is what `tokens.json` generates and that the light
theme mirrors every color key. Layout (a value dropping to its own line, a
label never wrapping) is asserted on the scoped CSS rules, not measured:
jsdom does not lay out, so the showcase stays the place where a change is
looked at. The reference consumer remains the last check before a version
is called good.

## History

- 2026-09-10 — 0.1.0, extracted from the Sidereus cockpit as a `file:`
  dependency inside that repository.
- 2026-09-11 — 0.2.0, fourteen components.
- 2026-09-14 — 0.3.0, first version on npm: `@sveltejs/package`, light
  theme, `LICENSE`, changelog. Published with a "publish and stage" token
  after the stage-only one answered `E_STAGE_REQUIRED`.
- 2026-09-16 — the package moves to its own repository; Sidereus installs
  it from the registry like any other project.
- 2026-12-25 — 0.13.1, the first version staged from CI by its tag, with
  trusted publishing and no token.
