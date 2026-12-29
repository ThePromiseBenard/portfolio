"use client";

import { codeInput } from "@sanity/code-input";
import { BookIcon } from "@sanity/icons/Book";
import { ComposeIcon } from "@sanity/icons/Compose";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { profile } from "./src/content/profile";
import { WritingDesk } from "./src/sanity/desk";
import { ArticlePreview, SharingPreview } from "./src/sanity/preview-view";
import { schemaTypes } from "./src/sanity/schema";
import { dataset, projectId } from "./src/sanity/project";
import { StudioIcon } from "./src/sanity/studio-icon";
import { studioTheme } from "./src/sanity/theme";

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
      defaultDocumentNode: (S, { schemaType }) =>
        schemaType === "article"
          ? S.document().views([
              S.view.form().title("Write"),
              S.view.component(ArticlePreview).id("preview").title("Preview"),
              S.view.component(SharingPreview).id("sharing").title("Sharing"),
            ])
          : S.document(),
      icon: ComposeIcon,
      structure: (S) =>
        S.documentTypeList("article")
          .title("Articles")
          .defaultOrdering([{ field: "_updatedAt", direction: "desc" }]),
    }),
    codeInput(),
  ],
  schema: { types: schemaTypes },
});
