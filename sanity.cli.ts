import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./src/sanity/project";

export default defineCliConfig({
  api: { projectId, dataset },
  typegen: {
    path: "./src/**/*.{ts,tsx}",
    schema: "./.sanity/schema.json",
    generates: "./src/sanity/sanity.types.ts",
  },
});
