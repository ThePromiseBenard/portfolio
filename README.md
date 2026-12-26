# Promise Benard

The first release of the Portrait foundation is a single Next.js App Router page. It includes the three biographies and photographs, interference patterns, a light switch, profile links and email contact. The app runs locally without credentials.

## Local development

Use Node 24 or newer and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local address printed by Next.js. The default is [localhost:3000](http://localhost:3000).

## Verification

```sh
pnpm check
pnpm build
pnpm exec playwright install --only-shell chromium
pnpm test:e2e
```

- `pnpm check` runs ESLint, generates route types, checks TypeScript and verifies formatting. Use `pnpm format` to apply Prettier.
- Install the Chromium shell once per Playwright version. Tests serve the current production build on loopback port 3197. Rebuild after editing the site.
- Run `pnpm start` to explore a production build manually.

## Editing the site

- [Profile](src/content/profile.ts) owns public contact details, biographies and destinations. Keep image imports in the [portrait component](src/components/portrait/portrait.tsx).
- [Design tokens](src/app/tokens.css) define the shared colours, font roles, spacing and motion. [Portrait specifications](docs/portrait.md) describe the layout and interaction checks.
- [Content architecture](docs/content.md) describes the boundary between repository content and the planned Sanity editor. No account, dataset or credentials are involved in this version.
- The [font notices](public/font-licenses.txt) travel with the site. The application uses local WebP and WOFF2 assets and has no runtime dependency on the prototype.

Five project skills are installed under `.agents/skills`. [Their lockfile](skills-lock.json) records the source commits and hashes. Keep these files separate from application code.
