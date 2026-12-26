# Launching Portrait

Use a Node.js host that can run the Next.js server. The article reader, feed, sitemap, sharing images and webhook need a running server. The project pins pnpm in [package.json](../package.json) and uses Node 24 or newer.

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

## After publishing

- Check the canonical URL and sharing image in the homepage HTML. Both should use your chosen domain. Rebuild after changing `SITE_URL`.
- Open `/rss.xml`, `/sitemap.xml` and `/robots.txt`. Expect only public pages in the sitemap and only published essays in RSS.
- Check `/share/home`, `/share/work/zynta` and `/share/writing`. Each should return a 1200 × 630 PNG. If packaging the server manually, include the traced [card fonts](../src/app/share/fonts), [portrait](../src/components/portfolio/art/face.png) and [illustrations](../src/app/share/art).
- Sign in at `/studio` and check the dataset. Verify [the publishing cycle](content.md#publishing-verification) on a development host before using a signed webhook in production.
- Check keyboard navigation, mobile reading and the printed CV on the deployed site. Measure loading on a real connection. The [local audit](quality.md) uses loopback traffic.
