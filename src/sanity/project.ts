// Both identifiers are public. Leave Studio disabled until a dataset is selected.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() ?? "";
