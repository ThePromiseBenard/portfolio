import { StarIcon } from "@sanity/icons/Star";
import { defineField, defineType } from "sanity";
import { projects } from "../content/projects";
import { threadName, threads } from "../content/threads";
import { nonBlank } from "./validation";

const months = Array.from({ length: 12 }, (_, index) => ({
  title: new Date(Date.UTC(2000, index)).toLocaleDateString("en-GB", {
    month: "long",
    timeZone: "UTC",
  }),
  value: index + 1,
}));

export const story = defineType({
  name: "story",
  title: "About story",
  type: "document",
  icon: StarIcon,
  orderings: [
    {
      title: "Order on the page",
      name: "page",
      by: [
        { field: "year", direction: "asc" },
        { field: "month", direction: "asc" },
      ],
    },
    {
      title: "Newest year first",
      name: "newest",
      by: [
        { field: "year", direction: "desc" },
        { field: "month", direction: "desc" },
      ],
    },
  ],
  fieldsets: [{ name: "when", title: "When", options: { columns: 2 } }],
  fields: [
    defineField({
      name: "year",
      type: "number",
      fieldset: "when",
      description: "Stories appear in order, oldest first.",
      validation: (rule) => [
        rule.required().integer().min(1950).max(2100),
        rule
          .max(new Date().getFullYear())
          .warning("This year is in the future. The story still appears once you publish it."),
      ],
    }),
    defineField({
      name: "month",
      type: "number",
      fieldset: "when",
      description: "Optional. Orders stories that share a year.",
      options: { list: months },
    }),
    defineField({
      name: "thread",
      type: "string",
      description:
        "Chooses the side. Teaching sits on the left, building on the right, and physics is the shared line at the start.",
      options: { list: [...threads], layout: "radio", direction: "horizontal" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      type: "string",
      placeholder: "Six beginners in Uyo.",
      validation: (rule) => [
        rule.required().custom(nonBlank),
        rule.max(60).warning("Titles over 60 characters fill several lines on a phone."),
      ],
    }),
    defineField({
      name: "text",
      title: "Story",
      type: "text",
      rows: 4,
      description: "Two or three sentences work best.",
      validation: (rule) => [
        rule.required().custom(nonBlank),
        rule.max(360).warning("Longer stories crowd the ones around them."),
      ],
    }),
    defineField({
      name: "image",
      type: "articleImage",
      description: "Optional. Sits across the threads from the story, or under it on a phone.",
    }),
    defineField({
      name: "caseStudy",
      type: "string",
      description: "Optional. Adds a link to one of your case studies.",
      options: { list: projects.map(({ slug, name }) => ({ title: name, value: slug })) },
    }),
  ],
  preview: {
    select: { title: "title", year: "year", thread: "thread", media: "image" },
    prepare: ({ title, year, thread, media }) => ({
      title: title?.trim() || "Untitled story",
      subtitle: [year, threadName(thread)].filter(Boolean).join(" · "),
      media,
    }),
  },
});
