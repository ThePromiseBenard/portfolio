import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./src/sanity/project";

export default defineCliConfig({
  api: { projectId, dataset },
});
