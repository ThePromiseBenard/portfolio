# Promise Benard

The public homepage includes three biographies and photographs, interference patterns, a light switch, profile links and email contact. Sanity Studio has its own layout at `/studio`. The homepage runs without a Sanity account.

## Local development

Use Node 24 or newer and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3333](http://localhost:3333). This port uses the existing local origin allowed by Sanity.

## Local Studio

On a fresh checkout, copy [the example settings](.env.example) to `.env.local` before starting Next.js. Restart the dev server after changes. Without the two public identifiers the Studio route returns a 404.

Open [Studio](http://localhost:3333/studio) and use the GitHub account associated with [Promise Benard Portfolio](https://www.sanity.io/manage/project/b21vl1eq). The browser and the CLI sign in separately. Studio uses the development dataset locally. Leave production for the live site. Both datasets are public, so use drafts for work in progress and keep sensitive information out of uploaded files.

Start at the [writing desk](http://localhost:3333/studio/desk) to create an article or find a draft. The [editor](http://localhost:3333/studio/structure) opens the full library. See [Writing in Studio](docs/content.md#writing-in-studio) for the editor fields and publishing rules. Public article pages are still planned.

After editing the schema, run `pnpm studio:validate` and `pnpm studio:typegen`. Include the regenerated [TypeScript definitions](src/sanity/sanity.types.ts) with the schema change. Run `pnpm studio:test` to check sample articles locally. None of these commands publishes content.

## Verification

```sh
pnpm check
pnpm build
pnpm exec playwright install --only-shell chromium
pnpm test:e2e
```

- `pnpm check` runs ESLint, generates route types, checks TypeScript, verifies formatting and tests the article schema and writing desk. Use `pnpm format` to apply Prettier.
- Install the Chromium shell once per Playwright version. Tests serve the current production build on loopback port 3197. Rebuild after editing the site.
- Run `pnpm start` to explore a production build manually.

## Editing the site

- [Profile](src/content/profile.ts) owns public contact details, biographies and destinations. Keep image imports in the [portrait component](src/components/portrait/portrait.tsx).
- [Design tokens](src/app/tokens.css) define the shared colours, font roles, spacing and motion. [Portrait specifications](docs/portrait.md) describe the layout and interaction checks.
- [Content architecture](docs/content.md) describes the boundary between repository content and Sanity articles.
- The [font notices](public/font-licenses.txt) travel with the site. The application uses local WebP and WOFF2 assets and has no runtime dependency on the prototype.

Five project skills are installed under `.agents/skills`. [Their lockfile](skills-lock.json) records the source commits and hashes. Keep these files separate from application code.
