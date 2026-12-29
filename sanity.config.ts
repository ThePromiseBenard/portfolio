"use client";

import { codeInput } from "@sanity/code-input";
import { BookIcon } from "@sanity/icons/Book";
import { ComposeIcon } from "@sanity/icons/Compose";
import { StarIcon } from "@sanity/icons/Star";
import { defineConfig } from "sanity";
import { structureTool, type DefaultDocumentNodeResolver } from "sanity/structure";
import { profile } from "./src/content/profile";
import { WritingDesk } from "./src/sanity/desk";
import { ArticlePreview, SharingPreview, StoryPreview } from "./src/sanity/preview-view";
import { schemaTypes } from "./src/sanity/schema";
import { dataset, projectId } from "./src/sanity/project";
import { StudioIcon } from "./src/sanity/studio-icon";
import { studioTheme } from "./src/sanity/theme";

// Both tools can open any document, for example from Studio's search.
const defaultDocumentNode: DefaultDocumentNodeResolver = (S, { schemaType }) => {
  if (schemaType === "story")
    return S.document().views([
      S.view.form().title("Write"),
      S.view.component(StoryPreview).id("preview").title("Preview"),
    ]);
  if (schemaType === "article")
    return S.document().views([
      S.view.form().title("Write"),
      S.view.component(ArticlePreview).id("preview").title("Preview"),
      S.view.component(SharingPreview).id("sharing").title("Sharing"),
    ]);
  return S.document();
};

export default defineConfig({
  projectId,
  dataset,
  basePath: "/studio",
  title: profile.alias,
  icon: StudioIcon,
  theme: studioTheme,
  // One person writes here. Leave out the tools for scheduling and assigning work to a team.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
  document: { comments: { enabled: false } },
  tools: (tools) => [
    { name: "desk", title: "Writing desk", icon: BookIcon, component: WritingDesk },
    ...tools,
  ],
  plugins: [
    structureTool({
      title: "Editor",
      defaultDocumentNode,
      icon: ComposeIcon,
      structure: (S) =>
        S.documentTypeList("article")
          .title("Articles")
          .defaultOrdering([{ field: "_updatedAt", direction: "desc" }]),
    }),
    structureTool({
      name: "about",
      title: "About stories",
      icon: StarIcon,
      defaultDocumentNode,
      structure: (S) =>
        S.documentTypeList("story")
          .title("About stories")
          .defaultOrdering([
            { field: "year", direction: "asc" },
            { field: "month", direction: "asc" },
          ]),
    }),
    codeInput(),
  ],
  schema: { types: schemaTypes },
});
