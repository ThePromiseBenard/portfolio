import { ComposeIcon } from "@sanity/icons/Compose";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { SearchIcon } from "@sanity/icons/Search";
import { TagsIcon } from "@sanity/icons/Tags";
import { defineArrayMember, defineField, defineType, getPublishedId } from "sanity";
import { projects } from "../content/projects";
import { body } from "./body";
import {
  nonBlank,
  validateProjects,
  validatePublication,
  validateRelatedArticles,
  validateSlug,
  validateTags,
} from "./validation";

const categories = [
  { title: "Engineering", value: "engineering" },
  { title: "Interface design", value: "interface-design" },
  { title: "Performance", value: "performance" },
  { title: "Physics", value: "physics" },
  { title: "Teaching", value: "teaching" },
];

export const article = defineType({
  name: "article",
  type: "document",
  icon: DocumentTextIcon,
  groups: [
    { name: "article", title: "Article", icon: ComposeIcon, default: true },
    { name: "details", title: "Topics and links", icon: TagsIcon },
    { name: "sharing", title: "Search and sharing", icon: SearchIcon },
  ],
  fields: [
    defineField({
      name: "title",
      group: "article",
      type: "string",
      validation: (rule) => rule.required().custom(nonBlank),
    }),
    defineField({
      name: "slug",
      group: "article",
      type: "slug",
      description: "Generate a short URL from the title before publishing.",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required().custom(validateSlug),
    }),
    defineField({
      name: "summary",
      group: "article",
      type: "text",
      rows: 3,
      description: "Introduce the article in one or two sentences for the writing archive.",
      validation: (rule) => rule.required().custom(nonBlank),
    }),
    defineField({
      name: "cover",
      title: "Cover image",
      group: "article",
      type: "articleImage",
    }),
    body,
    defineField({
      name: "publishedAt",
      group: "article",
      title: "First published",
      type: "datetime",
      description: "Set the original publication date. This does not schedule publication.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      group: "details",
      type: "string",
      options: { list: categories },
      validation: (rule) =>
        rule
          .required()
          .custom(
            (value) =>
              !value ||
              categories.some((category) => category.value === value) ||
              "Choose an article category.",
          ),
    }),
    defineField({
      name: "tags",
      group: "details",
      type: "array",
      description: "Add specific subjects, such as TypeScript or optics.",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      validation: (rule) => rule.custom(validateTags),
    }),
    defineField({
      name: "relatedArticles",
      group: "details",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "article" }],
          options: {
            disableNew: true,
            filter: ({ document }) => ({
              filter: "!sanity::versionOf($current)",
              params: { current: getPublishedId(document._id) },
            }),
          },
        }),
      ],
      validation: (rule) => rule.custom(validateRelatedArticles),
    }),
    defineField({
      name: "relatedProjects",
      group: "details",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { list: projects.map(({ slug, name }) => ({ title: name, value: slug })) },
      validation: (rule) => rule.unique().custom(validateProjects),
    }),
    defineField({
      name: "seo",
      title: "Search and social previews",
      group: "sharing",
      type: "object",
      description: "Leave these blank to use the article title, summary and cover.",
      fields: [
        defineField({
          name: "title",
          type: "string",
          validation: (rule) => rule.custom(nonBlank),
        }),
        defineField({
          name: "description",
          type: "text",
          rows: 3,
          validation: (rule) => rule.custom(nonBlank),
        }),
        defineField({
          name: "image",
          title: "Sharing image",
          type: "articleImage",
          description: "A landscape image around 1200 × 630 pixels works well.",
        }),
      ],
    }),
  ],
  validation: (rule) => rule.custom(validatePublication),
  preview: {
    select: { title: "title", category: "category", media: "cover" },
    prepare: ({ title, category, media }) => ({
      title,
      subtitle: categories.find(({ value }) => value === category)?.title,
      media,
    }),
  },
});
