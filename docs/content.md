# Content ownership and publishing

## Portfolio content

The [profile module](../src/content/profile.ts) owns the name, public contact addresses, professional title, alias, Writing label and homepage biography. Use Promise Benard Augustine for the homepage, About, CV, feed and metadata. Use ThePromisebenard for the signature below the logo portrait, the Writing archive, article bylines and footer link. Keep previous job titles as recorded. The homepage renders the introduction without an API call. Keep presentation choices such as cropping, colours and wave geometry in the components.

[Career](../src/content/career.ts) supplies the Work pages and printable CV. A job added to About in Studio does not appear in either, so add it here too. Edit the role, dates, contribution and case study together. Keep the company name and stable URL slug in the [project list](../src/content/projects.ts). List order controls Work, the first three projects featured on Home, and the **Next case study** link. The last project links back to the first.

Each case study has a two-part headline, a summary, tools and sections of prose. The second phrase is italic on the project page. The full title appears in project lists and on share cards. Match each slug to a [diagram](<../src/app/(site)/work/[slug]/diagram.tsx>) with a text alternative and visible caption. Explain where the example departs from shipped work. Vascon’s 10% delivery time reduction is a confirmed outcome. Zynta’s 250 ms API response time is a target.

## About stories

Open **About stories** in [Studio](http://localhost:3333/studio/about). Each published story is a row on About. Unpublish one to hide it and keep its draft, or delete it to remove it. **Preview** shows the row in the page's own design.

- **Year** orders the stories, oldest first. Add a **Month** when two share a year. The first keeps the address `/about#year-2022` and the second gets `/about#year-2022-2`.
- **Thread** chooses the side. Teaching sits on the left and building on the right. Physics is the shared line, wherever two physics stories meet.
- **Image** is optional and needs alternative text. It takes the empty side of the threads, or sits under the story on a phone. Nothing is cropped beyond the crop you set in Studio. The page shows a tinted print and the enlarged view shows the original colours.
- **Case study** adds a link to a project.

About is prerendered, so its stories never arrive late. It refreshes on the first visit after a minute, and the visit after that shows the change. With the [webhook](#signed-webhook-setup) a publish shows up on the next visit. The nine `milestones` in [Career](../src/content/career.ts) appear while the dataset has no published stories, or if Sanity is unreachable when the page is built.

## Writing in Studio

Open [Studio](http://localhost:3333/studio) and sign in with GitHub. The local editor uses the development dataset. Sanity saves changes as drafts, so you can leave fields incomplete while you write. The [article schema](../src/sanity/article.ts) checks these fields before you publish.

### Writing desk

Check the dataset name above the heading. Choose **New article** to start a draft. **Pick up where you left off** shows your three most recent drafts or unpublished edits and what is still blank in each. The editor runs the full checks.

The library below lists every article. Search by title, tag, category or URL slug. Combine words with a category filter, then sort by last edit, first publication or title. Counts reflect your search and category. **Clear filters** keeps your sort order.

**All** shows each article once. **Drafts** includes unpublished articles and edits to published articles. **Published** includes everything with a published version. Choose **Unpublished edits** to see only published articles with a newer draft. Those articles also appear in Drafts and Published. The desk displays the draft title and searches both versions. **View live** opens the published URL in a new tab, even if the draft slug has changed. While the desk loads, placeholders use the number of drafts and articles from your last visit in this browser.

The **Editor** tool opens Sanity’s full article list. Its ordering menu also lets you sort by first publication date or title.

### Write

A new article opens with the cursor in the title. Press Enter to move into the body. The title and body use the same fonts as the published essay, and the formatting toolbar stays in view as you scroll. The word count includes text, callouts and captions. Reading time assumes 220 words per minute and skips code blocks, video and equations. Open the tools above the title as you work.

- **Outline** jumps to headings, subheadings, code, equations, callouts and videos. Code entries show the language, filename and line count.
- **Images** lists the cover, body images and sharing image. Select an image to edit its alternative text. If the cover is empty, **Use as cover** reuses an image with alternative text. The copy keeps its crop, hotspot and caption. Later edits to the two placements are independent.
- **Before publishing** becomes “3 left before publishing” or “Ready to publish” once the article is checked. It lists required fields and groups all blocking errors by field. Select a message to go to the problem, including specific blocks in the body. The number counts affected fields. Sanity runs the publication checks.

Use the body editor for paragraphs, headings, subheadings, quotes, lists, links and inline code. It also supports the following inserts.

- **Code block** — Choose a language for syntax highlighting. Add an optional filename and click line numbers to highlight specific lines.
- **Equation** — Enter LaTeX without dollar signs, such as `f = \frac{1}{T}`. KaTeX previews the expression as you type. Use an inline equation in a sentence or insert a separate block.
- **Image** — Add alternative text to every image, including optional covers and sharing images. Captions are optional. Set a hotspot to preserve the subject when cropping.
- **Callout** — Choose Note, Tip or Warning and enter the text.
- **YouTube video** — Paste an HTTPS watch, share, Shorts, live or embed link for a single video and supply a title for the player.

### Appearance and upgrades

[theme.ts](../src/sanity/theme.ts) sets the Studio colours and fonts for light and dark. The desk and editor layout live in [studio.module.css](../src/app/studio/studio.module.css). The editor rules rely on Sanity’s own test IDs and may stop applying after an upgrade. [This test](../tests/studio-editor.spec.ts) checks the main ones with a sample draft and no network access to Sanity. Releases, scheduled drafts, tasks and comments are off in [sanity.config.ts](../sanity.config.ts).

### Details

Add a summary and a unique URL slug. The summary introduces the essay in the archive, in related-essay cards, in the feed and in search results. The essay page itself opens straight into the text. Generate the slug from the title or use up to 96 lowercase letters, digits and single hyphens. Set **First published** to the original publication time. This field does not schedule publication, so Studio warns about a future date. It also suggests keeping titles to 80 characters. Neither warning blocks publishing. While a published version exists, Studio checks that edits keep its slug and date, even if the title changes.

Choose one category from Engineering, Interface design, Performance, Physics or Teaching. Tags and a cover image are optional. Tags must be distinct even when capitalisation differs.

### Links and SEO

Add related articles. An article cannot link to itself or repeat a related item.

Optionally override the search title, description and sharing image. The public pages use the article title, summary and cover when the corresponding overrides are blank. Without a sharing image or cover, the site generates a Portrait card from the published search title and category.

### Preview an article

Open an article in Studio and switch from **Write** to **Preview**. Use the pane menu to open a second pane if you want to see changes while you type. The label tells you whether you are viewing a draft, a published version or a historical revision.

The preview uses the same reader, images, equations, syntax highlighting and reading time as the public site. **Phone width** limits the page to 390px and **Light mode** changes the preview palette. Links open in a new tab. Related essays appear only if the target is already published.

Open **Sharing** to see the search listing, title and description lengths, social card and image source. The preview uses the configured site host. A missing slug appears as a placeholder. Title lengths include the site name in search results. Length guidance is advisory and individual platforms may truncate the result differently.

The generated card reuses the [public card layout](../src/components/portfolio/share-card.tsx) inside Studio. It does not submit draft text to the public image route. An uploaded image uses the same 1200 × 630 crop as the published card.

Sanity controls access to the document. The [preview view](../src/sanity/preview-view.tsx) renders the version already open in the authenticated editor. It works before you set a slug or first publication date. There is no draft endpoint, preview cookie or shareable link that grants access. Use the editor to return to writing or sign out of Studio to end the session.

## Public reading

The homepage shows up to three recent essays below selected work. The [writing archive](http://localhost:3333/writing) lists published articles newest first, using the document ID to break ties. When two or more categories have articles, readers can filter and share the result, for example `/writing?category=physics`. The archive shows [eight essays per page](../src/lib/pagination.ts). Later pages have their own address, such as `/writing?page=2`, and a page number past the end opens the last page. The browser receives every summary with the archive, so changing topic or page does not wait for the server. With no articles, the homepage omits the section and the archive links to the author's lessons.

Each essay lives at `/writing/<slug>`. The [proxy](../src/proxy.ts) sends a direct visit to a route that waits for the published essay, so the page works without JavaScript. A slow Sanity response can delay that first view. A link inside the site opens a [loading state](../src/components/writing/essay-skeleton.tsx) at once, with the title, category and date the list already had. The cover and **On this page** hold their real space, so the essay arrives without moving anything. Dates use Lagos time. The reader uses the same reading-time estimate and equation renderer as Studio. Related essays link to published articles. If none of your chosen essays are available, **Keep reading** suggests up to two other published articles, favouring the same category and then the newest publication. This automatic selection appears only on the public site. If Sanity cannot be reached, the archive offers a retry and the rest of the portfolio remains available.

Use Heading and Subheading in Studio for an outline. Three or more nonempty headings add **On this page**. Section links use the block key so changing the heading text keeps links intact. In a Studio preview these links navigate within the open pane.

On the public article, **Copy link** copies the canonical article URL without tracking parameters or a section fragment. **Share** opens the device’s sharing sheet where available and otherwise prepares an email. The editor preview omits both controls. **Copy code** copies the original source. When clipboard access is blocked, the reader selects the text for manual copying.

Open a cover or body image to inspect it with **Zoom in**. Use **Fit image** to restore the full view and **Close** or Escape to return to the article. Tall images fit within one screen until opened. An image that fails to load keeps its place, shows its alternative text and offers **Try again**. Wide equations scroll horizontally and show a cue when the reading column is too narrow.

The [public client](../src/sanity/public-client.ts) runs [typed queries](../src/sanity/queries.ts) on the server with the published perspective and no token. The archive, RSS feed and sitemap read summaries. The essay page and its generated sharing card reuse the same article query. The [proxy](../src/proxy.ts) checks that an article exists before streaming a direct visit so missing and draft-only URLs return HTTP 404. This check always bypasses the Next.js cache.

Published reads use the direct Sanity API first. If a DNS lookup fails, a connection drops or the request times out, the same query uses Sanity’s API CDN with `cacheMode: "noStale"`. Node and Workers report these failures differently, and the [failure check](../src/sanity/network-failure.ts) covers both. Permission errors, invalid queries and successful empty results never trigger this fallback. If both hosts fail, Writing keeps its retry button.

The [RSS feed](http://localhost:3333/rss.xml) lists titles, summaries, categories and first publication dates. The [sitemap](http://localhost:3333/sitemap.xml) includes public portfolio pages, case studies and published essays. Category filters use the main Writing URL as their canonical address. Set `SITE_URL` before building for a new domain.

## Signed webhook setup

Without a signing secret, [published reads](../src/sanity/published.ts) bypass the shared cache and the [webhook endpoint](../src/app/api/sanity/revalidate/route.ts) returns 503. This is the local default.

For a hosted site with a public HTTPS origin, configure one [Sanity webhook](https://www.sanity.io/docs/content-lake/webhooks) per environment.

1. Select the project and dataset used by that deployment. Use a new random signing secret for that environment. Store it in the webhook's **Secret** field and the host's server-only `SANITY_REVALIDATE_SECRET` variable. Keep it out of browser settings, URLs, logs and Git.
2. Send **POST** requests to `/api/sanity/revalidate` on the deployed origin. Enable create, update and delete. Disable draft and version events.
3. Use the filter `coalesce(after()._type, before()._type) in ["article", "story"]`. Use the following projection so deletion and unpublishing still identify the original article.

```groq
{
  "projectId": sanity::projectId(),
  "dataset": sanity::dataset(),
  "_id": coalesce(after()._id, before()._id),
  "_type": coalesce(after()._type, before()._type)
}
```

The handler verifies the signature, a five-minute timestamp window, project and dataset. A published article change expires the shared writing tag, including related links, RSS, the sitemap and generated essay cards. A published story expires only About. The next request fetches fresh data. Reload open pages to see changes. If an event is missed, cached entries refresh on access after 60 seconds and expire after 120 seconds.

Run `pnpm test:e2e --project=publishing --no-deps` after a build to simulate publication, revision and unpublishing with local fixtures and a temporary test key. This does not contact the webhook service or write to Sanity.

## Publishing verification

Use a clearly labelled test article in the development dataset. Published development articles are publicly readable. Keep the prototype essays unpublished. Use a fresh signed-out browser for each public check and keep the same application build running throughout.

| Action                              | Check in Studio                                                      | Check as a visitor                                                                                                          |
| ----------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Save a draft and reopen it          | Preview shows the saved title, body, equation, code and callout.     | The URL returns 404 with `noindex` and `no-store`. The homepage and archive omit the essay.                                 |
| Publish                             | The desk shows one published article.                                | Both lists link to the essay. Its title, body, date and sharing metadata match the published version.                       |
| Edit the title, body and SEO fields | The desk shows unpublished edits. Preview shows the revised article. | The first version remains visible, even after refreshing the cache. No draft text appears in the response HTML or metadata. |
| Publish again                       | The revision becomes the published version.                          | The revision replaces the old version on all three pages. The URL and first publication date stay the same.                 |
| Unpublish                           | The revised draft remains available to its author.                   | The URL returns 404 again. The essay disappears from both lists, including previously cached responses.                     |

The local production-build check used the development dataset and locally signed webhook requests. It verified the stored draft through the Sanity CLI and the Studio preview component. Hosted webhook delivery and the signed-in browser interaction are separate checks. Check the feed, sitemap and sharing image after each change. Unpublished essays must leave both XML lists, and their generated cards must return 404.

The [Next.js integration](https://www.sanity.io/docs/nextjs/introduction) and [draft model](https://www.sanity.io/docs/content-lake/drafts-and-versions) are the implementation references.
