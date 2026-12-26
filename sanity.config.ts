"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { article } from "./src/sanity/article";
import { dataset, projectId } from "./src/sanity/project";

export default defineConfig({
  projectId,
  dataset,
  basePath: "/studio",
  title: "Promise Benard Portfolio",
  plugins: [structureTool()],
  schema: { types: [article] },
});
