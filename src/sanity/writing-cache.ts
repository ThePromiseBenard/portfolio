import "server-only";
import { dataset, projectId } from "./project";

// Related titles are embedded in other essays. Invalidate all reader surfaces together.
export const writingTag = `writing:${projectId}:${dataset}`;
export const storiesTag = `stories:${projectId}:${dataset}`;
export const webhookSecret = process.env.SANITY_REVALIDATE_SECRET?.trim();
