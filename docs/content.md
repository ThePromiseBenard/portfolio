# Content ownership and publishing

## Phase one

The [profile module](../src/content/profile.ts) owns the name, public contact addresses, role labels, biographies and link text. The home page renders this content without an API call. Keep presentation choices such as cropping, colours and wave geometry in the components.

Keep the biography, experience, project case studies and printable CV in typed local modules as those pages are built. Share the experience records between About and CV. Each project gets one stable slug, company, date range, role, title, summary and case study. Build the project index and detail pages from the same records.

## Phase two

The [initial article schema](../src/sanity/article.ts) includes the title, URL slug, summary, body and first publication date. The remaining fields and public reading experience below are planned. The Studio uses its own root layout so the site's typography and controls stay out of the editor.

Use Sanity Studio at `/studio` for articles. Keep the editor and its dependencies separate from public routes. A visitor should be able to read a published article without signing in. Only authorized editors should see drafts.

| Article field           | Contract                                                                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Title, slug, summary    | Required before publishing. Validate unique, lowercase URL slugs and retain the original URL if a title changes.                       |
| Published date          | Require an explicit date for initial publication. Preserve it across edits. Use it for ordering with the document ID as a tie-breaker. |
| Body                    | Portable Text with paragraphs, headings below H1, lists, links, quotes, images, code with language and mathematical expressions.       |
| Cover and inline images | Require alternative text for meaningful images. Keep captions optional.                                                                |
| Topics and related work | Use stable topic values, article references and verified local project slugs.                                                          |
| Search and sharing      | Default to the title, summary and cover. Permit overrides for search and social previews.                                              |

Let Sanity own draft and publication state. Use generated query types once the schema exists. Fetch summaries for lists and request bodies only for detail pages. Keep preview authorization on the server. Never put draft responses in shared caches. Keep credentials out of public environment variables, logs and source control.

## First publishing test

Use an unpublished sample in a development dataset. The prototype articles have not been approved for publication.

1. Write a draft, reload the editor, then open the authenticated preview with the real article typography.
2. In a signed-out session verify that the URL returns 404 and the draft is absent from the homepage, writing index, metadata, sitemap and RSS wherever those outputs exist.
3. Publish in the development dataset and check the detail page and lists without rebuilding the app.
4. Edit the draft. Confirm readers still see the previous published text until the editor republishes.
5. Unpublish and verify removal from every public surface, including previously cached pages.

The [Next.js integration](https://www.sanity.io/docs/nextjs/introduction) and [draft model](https://www.sanity.io/docs/content-lake/drafts-and-versions) are the implementation references.
