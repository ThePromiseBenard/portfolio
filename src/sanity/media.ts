import { ImageIcon } from "@sanity/icons/Image";
import { PlayIcon } from "@sanity/icons/Play";
import { defineField, defineType } from "sanity";
import { youtubeVideoId } from "../lib/youtube";
import { nonBlank } from "./validation";

export const articleImage = defineType({
  name: "articleImage",
  title: "Image",
  type: "image",
  icon: ImageIcon,
  options: { hotspot: true },
  validation: (rule) => rule.assetRequired(),
  fields: [
    defineField({
      name: "alt",
      title: "Alternative text",
      description: "Describe what a reader needs to know from this image.",
      type: "string",
      validation: (rule) => rule.required().custom(nonBlank),
    }),
    defineField({
      name: "caption",
      description: "Optional context or credit shown under the image in the article.",
      type: "string",
      validation: (rule) => rule.custom(nonBlank),
    }),
  ],
  preview: {
    select: { alt: "alt", caption: "caption", media: "asset" },
    prepare: ({ alt, caption, media }) => ({ title: caption || alt || "Image", media }),
  },
});

export const youtube = defineType({
  name: "youtube",
  title: "YouTube video",
  type: "object",
  icon: PlayIcon,
  fields: [
    defineField({
      name: "url",
      title: "Video URL",
      type: "url",
      description: "Paste a YouTube watch, share, Shorts or embed link.",
      validation: (rule) =>
        rule
          .required()
          .custom(
            (value) =>
              !value ||
              !!youtubeVideoId(value) ||
              "Use an HTTPS link to a single YouTube video.",
          ),
    }),
    defineField({
      name: "title",
      type: "string",
      description: "Give the video player an accessible name.",
      validation: (rule) => rule.required().custom(nonBlank),
    }),
  ],
  preview: { select: { title: "title", subtitle: "url" } },
});
