# Launching Portrait

The portfolio can run on Cloudflare Workers or a Node.js host. The article reader, feed, sitemap, sharing images and webhook need a running server. The project pins pnpm in [package.json](../package.json) and uses Node 24 or newer for builds.

## Before building

Set these values in the hosting environment. Keep the same values at build time and runtime so static pages, RSS and sharing previews agree.

| Variable                        | Production value                                                                                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                      | Your final HTTPS origin, including the scheme and without a path. Local builds default to `http://localhost:3333`.                                                  |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | `b21vl1eq` for Promise Benard Portfolio                                                                                                                             |
| `NEXT_PUBLIC_SANITY_DATASET`    | `production`. Keep local authoring and test articles in `development`.                                                                                              |
| `SANITY_REVALIDATE_SECRET`      | Leave unset for uncached reads. To enable caching, set the server-only value and configure the [matching signed webhook](content.md#signed-webhook-setup) together. |

Use the [example settings](../.env.example) for local development. The public reader needs no token. Without the two public Sanity values, Studio and essay URLs return 404, the archive and feed are empty, and the portfolio and case studies remain available.

Review the [career details](../src/content/career.ts) and [profile](../src/content/profile.ts) before publishing. If you plan to edit on the hosted site, add its exact HTTPS origin with credentials in the project's Sanity CORS settings. Check the dataset displayed in Studio before writing.

## Build and verify

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm build
pnpm test:e2e
```

The browser suite starts its own local production server with fixture content. On a new machine, install the [test browser](../README.md#verification) first. Use `pnpm start` to serve the build on a Node.js host.

## Cloudflare Workers

The [Cloudflare configuration](../cloudflare.config.ts) runs the App Router with [vinext](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) and Workers Static Assets. The [Vite configuration](../vite.config.mts) enables the React Compiler and bundles the share-card fonts and illustrations. Keep running the Next.js checks above for typed routes and the full publishing suite.

Use the public development settings from [the example](../.env.example) in `.env.local`. Keep `SITE_URL` empty locally. Stop any server on port 3333 first. Sanity allows this exact local origin.

```sh
pnpm cf:build
pnpm cf:test
pnpm cf:preview
```

The build writes local artifacts under `.cloudflare/`. The test command starts and stops its own preview. It reads published Sanity content over the network and checks the latest essay when present, RSS, the sitemap, canonical URLs, sharing images, the portrait, 404s and Studio routes. It makes no editorial changes. The final command leaves the preview at [localhost:3333](http://localhost:3333). Use `pnpm cf:dev` for live edits.

Both tools generate route definitions under `.next/types/`. The Worker build finishes with `next typegen` to restore Next.js typed links. After a `cf:dev` session, `pnpm typecheck` regenerates those definitions and checks the project.

For a later launch, set the public Sanity values at build time and supply the final `SITE_URL` to the Worker. Check [Studio](http://localhost:3333/studio/desk) locally and add the final HTTPS origin to Sanity CORS before signing in on the hosted site. Sanity continues to store and publish the articles. Keep `SANITY_REVALIDATE_SECRET` unset for direct published reads across Worker instances. This configuration uses no shared response cache, KV or Cloudflare Images. Verify the deployed origin separately with the public checks below.

## Optional monitoring

Leave these settings empty in development and on preview deployments. Configure each independently on the production host. Rebuild after changing the analytics or site verification values.

| Setting                                      | Production use                                                                                                                                                                                                                     |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN` | Copy only the public site token from the [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/) manual snippet. Never put an account API token in this field.                                    |
| `PORTFOLIO_ERROR_LOGS`                       | Set to `1` to write structured public server failures to the hosting logs.                                                                                                                                                         |
| `GOOGLE_SITE_VERIFICATION`                   | For a [Search Console URL-prefix property](https://support.google.com/webmasters/answer/34592), use the HTML tag method. Copy only the public value of the tag’s `content` attribute. Skip this setting if using DNS verification. |

The public layout loads the analytics script once on the exact HTTPS origin in `SITE_URL` after hydration. It respects Do Not Track and Global Privacy Control. Studio has a separate layout. Use manual installation only and disable automatic beacon injection at the host or proxy so it cannot bypass these checks. Check the network panel for one beacon script on Home and none on a direct visit to Studio.

In Cloudflare, filter by the paths under `/writing/` for essay views. Compare [Core Web Vitals](https://developers.cloudflare.com/web-analytics/data-metrics/core-web-vitals/) for the archive and individual essays once traffic arrives. Views show visits to an article, not whether someone finished reading it.

Filter the host logs for `portfolio.error`. Events contain a route pattern, a source and an error category. For example, `sanity` indicates a failed content read that triggered a fallback. Server exceptions use the Next.js request stage. The added logger omits messages, slugs, query strings and request headers. It does not capture browser exceptions or send alerts. The host's own request logs have separate settings.

## Verify public pages

From a checkout with Chromium installed, replace the example origin with the final domain. Optionally supply the slug of an essay that should be live.

```sh
pnpm verify:site https://portfolio.example
pnpm verify:site https://portfolio.example published-essay-slug
```

The command makes read-only requests. It checks robots directives, canonical URLs, the sitemap, RSS, the Writing archive and the recent essays on Home. It compares the specified essay’s title with RSS, defaulting to the newest essay. An empty feed is valid until you supply a slug. Run the second command after publishing a real essay to catch a missing publication. Use `pnpm verify:site http://localhost:3333` for a local check with the default origin.

Once the domain is verified, [submit the sitemap](https://support.google.com/webmasters/answer/7451001) at `/sitemap.xml`. Check Home and a published article with [URL Inspection](https://support.google.com/webmasters/answer/9012289). Only Search Console can confirm whether Google has indexed them.

## After publishing

- Check the canonical URL and sharing image in the homepage HTML. Both should use your chosen domain. Rebuild after changing `SITE_URL`.
- Open `/rss.xml`, `/sitemap.xml` and `/robots.txt`. Expect only public pages in the sitemap and only published essays in RSS.
- Check `/share/home`, `/share/work/zynta` and `/share/writing`. Each should return a 1200 × 630 PNG. If packaging the server manually, include the traced [card fonts](../src/app/share/fonts), [portrait](../src/components/portfolio/art/face.png) and [illustrations](../src/app/share/art).
- Sign in at `/studio` and check the dataset. Verify [the publishing cycle](content.md#publishing-verification) on a development host before using a signed webhook in production.
- Check keyboard navigation, mobile reading and the printed CV on the deployed site. Measure loading on a real connection. The [local audit](quality.md) uses loopback traffic.
