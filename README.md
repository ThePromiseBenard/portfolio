# Promise Benard Augustine

The Portrait homepage introduces Promise Benard Augustine, a Product Engineer based in Nigeria. A single square portrait, local time, selected projects and recent essays lead into the rest of the portfolio. [About](http://localhost:3333/about) follows his path from physics to software. [Work](http://localhost:3333/work) collects four case studies, and [Writing](http://localhost:3333/writing) collects published essays by category. Open the [CV](http://localhost:3333/cv) to print or save a one-page PDF. The public site works without a Sanity account. Sanity Studio has its own layout at `/studio`.

## Local development

Use Node 24 or newer and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3333](http://localhost:3333). This port uses the existing local origin allowed by Sanity.

## Local Cloudflare Workers preview

For the Workers runtime, use `pnpm cf:dev` in place of `pnpm dev`. Both use port 3333. Keep the same public Sanity settings in `.env.local` and open [Studio](http://localhost:3333/studio/desk) to write.

To check the production Worker locally, stop the dev server, then run `pnpm cf:build` and `pnpm cf:test`. Use `pnpm cf:preview` to explore the build afterwards. These commands run locally and do not deploy. See the [Workers checklist](docs/launch.md#cloudflare-workers) for the test scope and hosting settings.

## Launch preparation

Follow the [launch checklist](docs/launch.md) to configure `SITE_URL` and the production dataset before building. The [RSS feed](http://localhost:3333/rss.xml), [sitemap](http://localhost:3333/sitemap.xml) and [homepage sharing image](http://localhost:3333/share/home) also work locally. See the [quality checks](docs/quality.md) for the accessibility and bundle review.

[Monitoring](docs/launch.md#optional-monitoring) is off by default. Run `pnpm verify:site http://localhost:3333` with the dev server running to [check public pages and published essays](docs/launch.md#verify-public-pages) without editing Sanity.

## Local Studio

On a fresh checkout, copy [the example settings](.env.example) to `.env.local` before starting Next.js. Restart the dev server after changes. Without the two public identifiers, the homepage omits recent essays, the archive shows an empty state and Studio and individual essays return 404.

Open [Studio](http://localhost:3333/studio) and use the GitHub account associated with [Promise Benard Portfolio](https://www.sanity.io/manage/project/b21vl1eq). The browser and the CLI sign in separately. Studio uses the development dataset locally. Leave production for the live site. Both datasets are public, so use drafts for work in progress and keep sensitive information out of uploaded files.

Start at the [writing desk](http://localhost:3333/studio/desk) to create an article or find a draft. The [editor](http://localhost:3333/studio/structure) opens the full library. See [Writing in Studio](docs/content.md#writing-in-studio) for the editor fields and [Public reading](docs/content.md#public-reading) for what visitors see.

Open an article and choose **Preview** beside **Write**. The preview uses the signed-in Studio session, including unsaved edits and articles without a slug. Use **Phone width** or **Light mode** to check the layout. No additional read token is needed.

Leave `SANITY_REVALIDATE_SECRET` empty locally. The site reads published content on each request. For hosting, follow the [signed webhook setup](docs/content.md#signed-webhook-setup) to enable caching and refresh articles after publication.

After editing the schema, run `pnpm studio:validate` and `pnpm studio:typegen`. Include the regenerated [TypeScript definitions](src/sanity/sanity.types.ts) with the schema change. Run `pnpm studio:test` to check sample articles locally. None of these commands publishes content.

## Verification

The [Portfolio quality workflow](.github/workflows/quality.yml) runs on pushes and pull requests. It checks the code, builds the production site and tests it with local articles. See [continuous integration](docs/quality.md#continuous-integration) for how to reproduce the run or inspect a failed browser test.

```sh
pnpm check
pnpm build
pnpm exec playwright install --only-shell chromium
pnpm test:e2e
```

- `pnpm verify` runs everything below. A Git hook also runs it [before each push](docs/quality.md#before-each-push).
- `pnpm check` runs ESLint, generates route types, checks TypeScript, verifies formatting and tests the article schema and writing desk. Use `pnpm format` to apply Prettier.
- Install the Chromium shell once per Playwright version. Tests serve the current production build on loopback port 3197. Rebuild after editing the site. Build with the public Studio settings to run the full suite. Playwright runs the public queries against [local test articles](tests/fixtures/sanity.mjs) without writing to Sanity.
- Run `pnpm start` to explore a production build manually.

## Editing the site

- [Profile](src/content/profile.ts) owns the public identity, biography and contact details. Keep the homepage photograph in the [portrait component](src/components/portrait/portrait.tsx).
- [Career](src/content/career.ts) holds the About stories, experience, education and case studies. Keep the [project slugs](src/content/projects.ts) stable so existing links to case studies keep working.
- [Design tokens](src/app/tokens.css) define the shared colours, font roles, spacing and motion. [Portrait specifications](docs/portrait.md) describe the layout and interaction checks.
- [Content review](docs/content-review.md) records the naming choices, suggested copy and career details to confirm before launch.
- [Content architecture](docs/content.md) describes the boundary between repository content and Sanity articles.
- The [font notices](public/font-licenses.txt) travel with the site. The application uses local WebP and WOFF2 assets and has no runtime dependency on the prototype.

Five project skills are installed under `.agents/skills`. [Their lockfile](skills-lock.json) records the source commits and hashes. Keep these files separate from application code.
