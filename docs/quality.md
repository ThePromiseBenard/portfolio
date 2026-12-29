# Portrait quality checks

The automated checks cover public pages. The local production server uses published fixtures for browser tests. No hosted site or signed-in editing session was part of this review.

## Continuous integration

[Portfolio quality](../.github/workflows/quality.yml) runs on each push and pull request. A newer run replaces an older run for the same Git ref. The job reads Node and pnpm versions from [.node-version](../.node-version) and [package.json](../package.json), requires the frozen lockfile and caches the pnpm store and Next.js compilation output.

The job runs `pnpm check` before building. Playwright serves that build on port 3197 and runs the desktop and mobile suites before the publishing test changes the local fixtures. Both test identifiers must be set **before building** so the article and Studio tests run. The [test server](../playwright.config.ts) generates a disposable signing key. No repository secrets or deployment settings are required.

To reproduce a run in a clean checkout, run these commands in the same shell.

```sh
export CI=true NEXT_TELEMETRY_DISABLED=1 PLAYWRIGHT_HTML_OPEN=never
export NEXT_PUBLIC_SANITY_PROJECT_ID=fixtures NEXT_PUBLIC_SANITY_DATASET=testing
pnpm install --frozen-lockfile
pnpm check
pnpm build
pnpm exec playwright install --with-deps --only-shell chromium
pnpm test:e2e --workers=1 --reporter=list,html
```

### Before each push

`pnpm verify` runs the same checks, build and browser tests on your computer. `pnpm install` turns on a [Git hook](../.githooks/pre-push) that runs it before every push and stops the push if anything fails. Install the Chromium shell once first with `pnpm exec playwright install --only-shell chromium`.

Use `git push --no-verify` to skip it for one push. The build in `.next` then uses test articles, so run `pnpm build` again before `pnpm start`. The dev server and the Workers preview keep their own files.

If a browser test fails, download the **playwright-report** artifact from the GitHub Actions run within seven days. Extract it and run `pnpm exec playwright show-report <extracted-directory>` with the directory containing `index.html`. Open the failing test to inspect its trace. For a local run, use `pnpm exec playwright show-report`.

## Interface

- [Accessibility tests](../tests/accessibility.spec.ts) run axe on Home, About, Work, each case study, CV, Writing and an essay, plus the light palette and mobile navigation. The scan caught a mismatch between the visible monogram and its accessible name, and insufficient light-mode contrast in the appearance selector. Both were fixed and retested.
- [Portfolio tests](../tests/portfolio.spec.ts) and [portrait tests](../tests/portrait.spec.ts) cover keyboard use, focus after navigation, reduced motion, a 320px viewport and printing on both A4 and US Letter.
- [Discovery tests](../tests/discovery.spec.ts) check canonical links, RSS, the sitemap, structured data and share images. [Publication tests](../tests/revalidation.spec.ts) verify cache updates with local fixtures, including removal after unpublishing.
- Visual checks at 390px and 1440px covered the same seven page types. No horizontal overflow or browser errors appeared. A local Chromium pass reported cumulative layout shift at or below 0.0002. This single loopback run does not predict real-world load time or replace a screen-reader review.

## Bundle audit

Next.js 16.5.3 analyzer snapshots `portrait-phase3-5e72e25` and `portrait-phase4-review` cover the full application. Capture with `pnpm exec next analyze --output --snapshot <name>` and replay with `pnpm exec next analyze export --snapshot <name>`. The analyzer attributes compressed bytes to sources. Each output filename and source path counts once per route. Totals include asynchronous chunks and synchronously reachable render-dependent groups. Do not sum routes because they share files.

| Route                                          | Client JS before, bytes | Client JS after, bytes |
| ---------------------------------------------- | ----------------------: | ---------------------: |
| Home                                           |                 300,509 |                300,612 |
| About                                          |                 282,237 |                282,340 |
| Work and each case study                       |                 281,302 |                281,405 |
| CV                                             |                 281,659 |                281,762 |
| Writing                                        |                 281,820 |                281,923 |
| Essay                                          |                 296,305 |                296,408 |
| Studio                                         |               6,827,795 |              6,827,794 |
| Feed, sitemap, robots, icon and sharing routes |                       — |                      0 |

The browser independently recorded 204,105–205,801 encoded JavaScript bytes on Home at the two viewport sizes, including prefetched scripts through network idle. Font resources accounted for 428,004 bytes. Pinning Fraunces’ unused WONK variation saved 332 bytes in a trial export. The original web fonts remain unchanged.

The largest public dependencies are Next.js and Base UI. The Studio editor and syntax grammars stay out of public browser bundles. The [navigation](<../src/app/(site)/navigation.tsx>) and [appearance control](<../src/app/(site)/appearance.tsx>) use Base UI directly. Their triggers and focus handling are needed on first interaction. Retain both imports.

For this decision, the public graph used all 33 client bootstrap and reference roots. Louvain clustering of the undirected synchronous graph used unit weights and resolution 1. Seeds 8 and 25 produced 21 and 19 communities, so the decision rests on direct importer checks. Directed cuts with unit weight for application-to-Base UI edges and protected remaining edges identified six Dialog exports from navigation and five Popover exports from appearance. The two target groups accounted for 4,002 and 3,917 compressed bytes respectively, excluding shared utilities. These are provisional source boundaries, not predicted savings.

## Client-dependency scan

No possible server-only leaks or client-imported Server Actions were found. All emitted client identities joined to the graph. The 35 unsupported server JavaScript memberships limit server-side conclusions. All client groups had a known trigger.

| Source and client importer                      | Emitted identity                      | Routes          | Compressed bytes | Disposition and evidence                                        |
| ----------------------------------------------- | ------------------------------------- | --------------- | ---------------: | --------------------------------------------------------------- |
| SQL grammar through Sanity code input           | `@codemirror/lang-sql/dist/index.js`  | Studio          |            6,948 | Suppressed. The CodeMirror proxy loads editor syntax on demand. |
| Highlighting through PreviewCode                | `src/components/writing/highlight.ts` | Studio          |              284 | Intentional dynamic import to highlight draft code.             |
| Profile through Portrait and the Studio preview | `src/content/profile.ts`              | Home and Studio |      722 and 634 | Public biography and destinations.                              |
| Projects through the article schema             | `src/content/projects.ts`             | Studio          |              120 | Public project names and slugs for the picker.                  |
