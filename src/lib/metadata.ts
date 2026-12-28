import "server-only";
import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { categoryName } from "@/sanity/categories";
import { imageUrl } from "@/sanity/image-url";
import type { ARTICLE_QUERY_RESULT } from "@/sanity/sanity.types";
import { feedTitle, pages, siteUrl } from "./site";

type Essay = NonNullable<ARTICLE_QUERY_RESULT>;
type Details = { title: string; description: string };

function shareImage(path: string, title: string, image?: Essay["sharingImage"]) {
  const url = image?.asset
    ? imageUrl(image)
    : siteUrl(`/share${path === "/" ? "/home" : path}`);
  return { url, alt: image?.alt || title, width: 1200, height: 630 };
}

function metadata(path: string, { title, description }: Details, essay?: Essay): Metadata {
  const url = siteUrl(path);
  const headline = path === "/" || essay ? title : `${title} · ${profile.name}`;
  const images = [shareImage(path, headline, essay?.sharingImage)];
  return {
    title,
    description,
    alternates: {
      canonical: url,
      types: { "application/rss+xml": [{ url: siteUrl("/rss.xml"), title: feedTitle }] },
    },
    openGraph: {
      url,
      title: headline,
      description,
      images,
      siteName: profile.name,
      locale: "en_NG",
      ...(essay
        ? {
            type: "article",
            authors: [profile.name],
            publishedTime: essay.publishedAt,
            modifiedTime: essay._updatedAt,
            section: categoryName(essay.category),
            tags: essay.tags ?? undefined,
          }
        : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title: headline, description, images },
  };
}

export function pageMetadata(path: keyof typeof pages) {
  const result = metadata(path, pages[path]);
  const verification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  if (path === "/" && verification && siteUrl("/").startsWith("https://")) {
    result.verification = { google: verification };
  }
  return result;
}

export function studyMetadata(study: { slug: string; name: string; summary: string }) {
  return metadata(`/work/${study.slug}`, { title: study.name, description: study.summary });
}

export function essayMetadata(slug: string, essay: Essay) {
  return metadata(
    `/writing/${slug}`,
    { title: essay.seoTitle, description: essay.description },
    essay,
  );
}

export function essaySchema(slug: string, essay: Essay) {
  const path = `/writing/${slug}`;
  return {
    "@type": "BlogPosting",
    headline: essay.title,
    description: essay.summary,
    url: siteUrl(path),
    mainEntityOfPage: siteUrl(path),
    datePublished: essay.publishedAt,
    dateModified: essay._updatedAt,
    articleSection: categoryName(essay.category),
    keywords: essay.tags ?? undefined,
    author: person,
    image: shareImage(path, essay.title, essay.sharingImage).url,
  };
}

export const person = {
  "@type": "Person",
  "@id": siteUrl("/#person"),
  name: profile.name,
  alternateName: profile.alias,
  jobTitle: profile.title,
  url: siteUrl("/"),
  sameAs: [profile.github, profile.linkedin, profile.youtube],
};
