import { expect, test, type Page } from "@playwright/test";
import { dataset, projectId } from "../src/sanity/project";

// The editor's styles hang off Sanity's own markup, so an upgrade can undo them without
// an error. Every API request stays in this file. Nothing reads or writes the real dataset.
const draft = {
  _id: "drafts.example",
  _type: "article",
  _rev: "one",
  _createdAt: "2026-01-02T08:00:00Z",
  _updatedAt: "2026-01-02T08:00:00Z",
  title: "A title long enough to need a second line on every screen we test",
  body: Array.from({ length: 24 }, (_, index) => ({
    _type: "block",
    _key: `p${index}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: "t", marks: [], text: `Paragraph ${index}.` }],
  })),
};
const story = {
  _id: "drafts.story",
  _type: "story",
  _rev: "one",
  _createdAt: "2026-01-02T08:00:00Z",
  _updatedAt: "2026-01-02T08:00:00Z",
  year: 2022,
  thread: "teaching",
  title: "Back to teaching.",
  text: "I started teaching on YouTube.",
  caseStudy: "platform",
};
const documents = [draft, story];
const user = {
  id: "example",
  name: "Example Author",
  email: "author@example.test",
  role: "administrator",
  roles: [{ name: "administrator", title: "Administrator" }],
};

async function openStudio(page: Page, path: string) {
  // Playwright cannot hold a response open, so give Studio a stream that stays connected.
  await page.addInitScript(() => {
    window.EventSource = class extends EventTarget {
      readyState = 1;
      constructor() {
        super();
        setTimeout(() =>
          this.dispatchEvent(
            new MessageEvent("welcome", { data: JSON.stringify({ listenerName: "example" }) }),
          ),
        );
      }
      close() {
        this.readyState = 2;
      }
    } as unknown as typeof EventSource;
  });
  await page.route(/^https:\/\/([\w-]+\.)?(api|apicdn)\.sanity\.io\//, async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    const headers = {
      "Access-Control-Allow-Origin": new URL(page.url()).origin,
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Headers":
        (await request.headerValue("access-control-request-headers")) ?? "*",
    };
    const send = (json: unknown) => route.fulfill({ json, headers });
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    if (pathname.includes("/users/")) return send(user);
    if (pathname.endsWith("/auth/id")) return send({ id: user.id });
    if (pathname.endsWith("/acl"))
      return send([
        { filter: "_id in path('**')", permissions: ["read", "create", "update", "history"] },
      ]);
    if (pathname.includes("/data/doc/")) {
      const ids = decodeURIComponent(pathname.split("/").at(-1) ?? "").split(",");
      return send({
        documents: documents.filter(({ _id }) => ids.includes(_id)),
        omitted: ids
          .filter((id) => !documents.some(({ _id }) => _id === id))
          .map((id) => ({ id, reason: "existence" })),
      });
    }
    if (pathname.includes("/data/query/")) {
      const query = request.url() + (request.postData() ?? "");
      return send({ result: query.includes("hasSummary") ? [draft] : [], ms: 1 });
    }
    if (/\/projects\/\w+$/.test(pathname))
      return send({ id: projectId, displayName: "Example", members: [], features: [] });
    return route.fulfill({ status: 404, json: {}, headers });
  });
  await page.goto(path);
}

test.beforeEach(() => {
  test.skip(!projectId || !dataset, "Studio needs the public Sanity settings");
});

test("the editor shows one large title above a full-length essay", async ({ page }) => {
  await openStudio(page, "/studio/structure/example");
  const title = page.getByRole("textbox", { name: "Title" });
  await expect(title).toHaveValue(draft.title);
  await expect(page.getByTestId("document-panel-document-title")).toBeHidden();
  const fits = await title.evaluate((field) => field.scrollHeight <= field.clientHeight);
  expect(fits).toBe(true);

  // Studio's default is a short box that scrolls inside the page.
  const editor = page.getByTestId("pt-editor");
  await expect(editor.getByText("Paragraph 23.")).toBeAttached();
  expect((await editor.boundingBox())?.height).toBeGreaterThan(800);

  // Sanity caps every block at 640px. The writing should use the whole column.
  const column = (await title.boundingBox())?.width ?? 0;
  const text = await editor.getByTestId("text-block__text").first().boundingBox();
  expect(text?.width).toBeGreaterThan(column - 4);
  if (test.info().project.name === "desktop") expect(column).toBeGreaterThan(900);

  await editor.getByText("Paragraph 20.").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("pt-editor__toolbar-card")).toBeInViewport();
  await expect(title).not.toBeInViewport();
});

test("the desk leads with unfinished writing and fits the screen", async ({ page }) => {
  await openStudio(page, "/studio/desk");
  const unfinished = page.getByRole("region", { name: "Pick up where you left off" });
  await expect(unfinished.getByRole("link", { name: draft.title })).toBeVisible();
  const overflow = await page
    .locator("[data-desk]")
    .evaluate((desk) => desk.scrollWidth - desk.clientWidth);
  expect(overflow).toBe(0);
});

test("a story shows its fields, and its preview matches the About page", async ({ page }) => {
  await openStudio(page, "/studio/about/story");
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue(story.title);
  await expect(page.getByRole("radio", { name: "Teaching" })).toBeChecked();
  await expect(page.getByRole("spinbutton", { name: "Year" })).toHaveValue("2022");

  await page.goto("/studio/about/story,view=preview");
  const preview = page.getByRole("region", { name: "Story preview" });
  await expect(preview.getByRole("heading", { name: story.title })).toBeVisible();
  await expect(preview.getByText(story.text)).toBeVisible();
  await expect(page.getByText("Draft preview", { exact: true })).toBeVisible();
  // A case study must never replace the editor.
  await expect(preview.getByRole("link")).toHaveAttribute("target", "_blank");
  expect(await preview.evaluate((pane) => pane.scrollWidth <= pane.clientWidth)).toBe(true);
});
