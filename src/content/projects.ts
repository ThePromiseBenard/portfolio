// The case studies, sitemap and proxy share these URL slugs.
export const projects = [
  { slug: "vascon", name: "Vascon Technologies" },
  { slug: "livwell", name: "Livwell Inc." },
  { slug: "zynta", name: "Zynta" },
  { slug: "platform", name: "Platform Technologies" },
] as const;

export type ProjectSlug = (typeof projects)[number]["slug"];
