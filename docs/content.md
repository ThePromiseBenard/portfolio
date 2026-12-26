# Content ownership and publishing

## Phase one

The [profile module](../src/content/profile.ts) owns the name, public contact addresses, role labels, biographies and link text. The home page renders this content without an API call. Keep presentation choices such as cropping, colours and wave geometry in the components.

Keep the biography, experience, project case studies and printable CV in typed local modules as those pages are built. Share the experience records between About and CV. Each project gets one stable slug, company, date range, role, title, summary and case study. Build the project index and detail pages from the same records.

## Writing in Studio

Open [Studio](http://localhost:3333/studio) and sign in with GitHub. The local editor uses the development dataset. Sanity saves changes as drafts, so you can leave fields incomplete while you write. The [article schema](../src/sanity/article.ts) checks these fields before you publish.

### Writing desk

Check the dataset name above the heading. Choose **New article** to start a draft, or open a title to continue editing. Search by title, category or URL slug. The list updates as articles change and shows the most recently edited first.

**All** shows each article once. **Drafts** includes unpublished articles and edits to published articles. **Published** includes everything with a published version. An article marked **Unpublished edits** appears in both filters. Its draft title is shown, and you can still find it by the published title. The published text remains unchanged until you publish again.

The **Editor** tool opens Sanity’s full article list. Its ordering menu also lets you sort by first publication date or title.

### Write

Start with the title and body. The word count includes text, callouts and captions. Reading time assumes 220 words per minute and skips code blocks, video and equations. Expand **Before publishing** to see the first validation error for each affected field. Select a message to focus that field.

Use the body editor for paragraphs, headings, subheadings, quotes, lists, links and inline code. It also supports the following inserts.

- **Code block** — Choose a language for syntax highlighting. Add an optional filename and click line numbers to highlight specific lines.
- **Equation** — Enter LaTeX without dollar signs, such as `f = \frac{1}{T}`. KaTeX previews the expression as you type. Use an inline equation in a sentence or insert a separate block.
- **Image** — Add alternative text to every image, including optional covers and sharing images. Captions are optional. Set a hotspot to preserve the subject when cropping.
- **Callout** — Choose Note, Tip or Warning and enter the text.
- **YouTube video** — Paste an HTTPS watch, share, Shorts, live or embed link for a single video and supply a title for the player.

### Details

Add a summary and a unique URL slug. Generate the slug from the title or use up to 96 lowercase letters, digits and single hyphens. Set **First published** to the original publication time. This field does not schedule publication. While a published version exists, Studio checks that edits keep its slug and date, even if the title changes.

Choose one category from Engineering, Interface design, Performance, Physics or Teaching. Tags and a cover image are optional. Tags must be distinct even when capitalisation differs.

### Links and SEO

Add related articles and [portfolio projects](../src/content/projects.ts). An article cannot link to itself or repeat a related item.

Optionally override the search title, description and sharing image. The public pages use the article title, summary and cover when the corresponding overrides are blank.

### Preview an article

Open an article in Studio and switch from **Write** to **Preview**. Use the pane menu to open a second pane if you want to see changes while you type. The label tells you whether you are viewing a draft, a published version or a historical revision.

The preview uses the same reader, images, equations, syntax highlighting and reading time as the public site. **Phone width** limits the page to 390px and **Light mode** changes the preview palette. Links open in a new tab. Related essays appear only if the target is already published.

Sanity controls access to the document. The [preview view](../src/sanity/preview-view.tsx) renders the version already open in the authenticated editor. It works before you set a slug or first publication date. There is no draft endpoint, preview cookie or shareable link that grants access. Use the editor to return to writing or sign out of Studio to end the session.

## Public reading

The homepage shows up to three recent essays below the portrait. The [writing archive](http://localhost:3333/writing) lists published articles newest first, using the document ID to break ties. When two or more categories have articles, readers can filter and share the result, for example `/writing?category=physics`. With no articles, the homepage omits the section and the archive links to the author's lessons.

Each essay lives at `/writing/<slug>`. Dates use Lagos time. The reader uses the same reading-time estimate and equation renderer as Studio. Related essays link to published articles. Related projects use the names in the project list until the case studies have public pages.

The [public client](../src/sanity/public-client.ts) runs [typed queries](../src/sanity/queries.ts) on the server with the published perspective and no token. Only detail pages request article bodies. The [proxy](../src/proxy.ts) checks that an article exists before streaming a direct visit so missing and draft-only URLs return HTTP 404. This check always bypasses the cache.

## Signed webhook setup

Without a signing secret, [published reads](../src/sanity/published.ts) bypass the shared cache and the [webhook endpoint](../src/app/api/sanity/revalidate/route.ts) returns 503. This is the local default.

For a hosted site with a public HTTPS origin, configure one [Sanity webhook](https://www.sanity.io/docs/content-lake/webhooks) per environment.

1. Select the project and dataset used by that deployment. Use a new random signing secret for that environment. Store it in the webhook's **Secret** field and the host's server-only `SANITY_REVALIDATE_SECRET` variable. Keep it out of browser settings, URLs, logs and Git.
2. Send **POST** requests to `/api/sanity/revalidate` on the deployed origin. Enable create, update and delete. Disable draft and version events.
3. Use the filter `coalesce(after()._type, before()._type) == "article"`. Use the following projection so deletion and unpublishing still identify the original article.

```groq
{
  "projectId": sanity::projectId(),
  "dataset": sanity::dataset(),
  "_id": coalesce(after()._id, before()._id),
  "_type": coalesce(after()._type, before()._type)
}
```

The handler verifies the signature, a five-minute timestamp window, project and dataset. A published article change expires the shared writing tag, including related links in other articles. The next request fetches fresh data. Reload open pages to see changes. If an event is missed, cached entries refresh on access after 60 seconds and expire after 120 seconds.

Run `pnpm test:e2e --project=publishing --no-deps` after a build to simulate publication, revision and unpublishing with local fixtures and a temporary test key. This does not contact the webhook service or write to Sanity.

## First publishing test

Use an unpublished sample in a development dataset. The prototype articles have not been approved for publication.

1. Write a draft, reload the editor, then open the authenticated preview with the real article typography.
2. In a signed-out session verify that the URL returns 404 and the draft is absent from the homepage, writing index, metadata, sitemap and RSS wherever those outputs exist.
3. Publish in the development dataset and check the detail page and lists without rebuilding the app.
4. Edit the draft. Confirm readers still see the previous published text until the editor republishes.
5. Unpublish and verify removal from every public surface, including previously cached pages.

The [Next.js integration](https://www.sanity.io/docs/nextjs/introduction) and [draft model](https://www.sanity.io/docs/content-lake/drafts-and-versions) are the implementation references.
