"use client";

import { codeInput } from "@sanity/code-input";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./src/sanity/schema";
import { dataset, projectId } from "./src/sanity/project";

export default defineConfig({
  projectId,
  dataset,
  basePath: "/studio",
  title: "Promise Benard Portfolio",
  plugins: [structureTool(), codeInput()],
  schema: { types: schemaTypes },
});
