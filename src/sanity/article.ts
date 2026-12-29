import { ComposeIcon } from "@sanity/icons/Compose";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { SearchIcon } from "@sanity/icons/Search";
import { TagsIcon } from "@sanity/icons/Tags";
import {
  ALL_FIELDS_GROUP,
  defineArrayMember,
  defineField,
  defineType,
  getPublishedId,
} from "sanity";
import { projects } from "../content/projects";
import { ArticleInput } from "./article-input";
import { body } from "./body";
import { categories, categoryName } from "./categories";
import { maxSlugLength } from "./slug";
import {
  nonBlank,
  notInFuture,
  validateProjects,
  validatePublication,
  validateRelatedArticles,
  validateSlug,
  validateTags,
} from "./validation";

export const article = defineType({
  name: "article",
  type: "document",
  icon: DocumentTextIcon,
  components: { input: ArticleInput },
  orderings: [
    { title: "Last edited", name: "edited", by: [{ field: "_updatedAt", direction: "desc" }] },
    {
      title: "First published",
      name: "published",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
    { title: "Title A–Z", name: "title", by: [{ field: "title", direction: "asc" }] },
  ],
  groups: [
    { name: "article", title: "Write", icon: ComposeIcon, default: true },
    { name: "details", title: "Details", icon: TagsIcon },
    { name: "sharing", title: "Links and SEO", icon: SearchIcon },
    { ...ALL_FIELDS_GROUP, hidden: true },
  ],
  fields: [
    defineField({
      name: "title",
      group: "article",
      type: "string",
      placeholder: "Untitled article",
      validation: (rule) => [
        rule.required().custom(nonBlank),
        rule.max(80).warning("Titles over 80 characters fill several lines on a phone."),
      ],
    }),
    body,
    defineField({
      name: "slug",
      group: "details",
      type: "slug",
      description: "Generate a short URL from the title before publishing.",
      options: { source: "title", maxLength: maxSlugLength },
      validation: (rule) => rule.required().custom(validateSlug),
    }),
    defineField({
      name: "summary",
      group: "details",
      type: "text",
      rows: 3,
      description: "Introduce the article in one or two sentences for the writing archive.",
      validation: (rule) => rule.required().custom(nonBlank),
    }),
    defineField({
      name: "publishedAt",
      group: "details",
      title: "First published",
      type: "datetime",
      description: "Set the original publication date. This does not schedule publication.",
      validation: (rule) => [rule.required(), rule.custom(notInFuture).warning()],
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
      name: "cover",
      title: "Cover image",
      group: "details",
      type: "articleImage",
    }),
    defineField({
      name: "relatedArticles",
      group: "sharing",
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
      group: "sharing",
      type: "array",
      description: "For your own reference. Essay pages do not show related projects.",
      of: [defineArrayMember({ type: "string" })],
      options: { list: projects.map(({ slug, name }) => ({ title: name, value: slug })) },
      validation: (rule) => rule.unique().custom(validateProjects),
    }),
    defineField({
      name: "seo",
      title: "Search and social previews",
      group: "sharing",
      type: "object",
      description:
        "Defaults to the article title, summary and cover. Open Sharing to see the result.",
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
      title: title?.trim() || "Untitled article",
      subtitle: categoryName(category),
      media,
    }),
  },
});
