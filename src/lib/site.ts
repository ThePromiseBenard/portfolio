import { profile } from "@/content/profile";

// One stable origin for static pages, the feed and social previews. Never trust request headers.
const origin = new URL(process.env.SITE_URL?.trim() || "http://localhost:3333");
if (
  !["https:", "http:"].includes(origin.protocol) ||
  origin.username ||
  origin.password ||
  origin.pathname !== "/" ||
  origin.search ||
  origin.hash
) {
  throw new Error("SITE_URL must be an HTTP(S) origin without a path or credentials.");
}

export function siteUrl(path: string) {
  return new URL(path, origin).href;
}

export const feedTitle = `Writing by ${profile.name}`;
export const siteDescription =
  "Promise Benard is a software engineer in Nigeria who builds interfaces and APIs and teaches web development.";
export const pages = {
  "/": { title: `${profile.name} · ${profile.title}`, description: siteDescription },
  "/about": {
    title: "About",
    description:
      "I started in physics, learned to build websites and found myself teaching along the way.",
  },
  "/work": {
    title: "Work",
    description:
      "Four projects in payments, wellness, public services and AI. I worked on the interfaces, the APIs behind them and the tools we used to ship them.",
  },
  "/writing": {
    title: "Writing",
    description:
      "On building software, teaching people to code and the physics I keep coming back to.",
  },
  "/cv": {
    title: "CV",
    description:
      "Promise Benard Augustine’s experience in software engineering, education and community work.",
  },
};
