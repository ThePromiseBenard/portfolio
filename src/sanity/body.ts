import { InfoOutlineIcon } from "@sanity/icons/InfoOutline";
import { defineArrayMember, defineField, defineType } from "sanity";
import { nonBlank, validateBody } from "./validation";

export const callout = defineType({
  name: "callout",
  type: "object",
  icon: InfoOutlineIcon,
  fields: [
    defineField({
      name: "kind",
      type: "string",
      initialValue: "note",
      options: {
        list: [
          { title: "Note", value: "note" },
          { title: "Tip", value: "tip" },
          { title: "Warning", value: "warning" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "text",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().custom(nonBlank),
    }),
  ],
  preview: { select: { title: "text", subtitle: "kind" } },
});

export const body = defineField({
  name: "body",
  group: "article",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Paragraph", value: "normal" },
        { title: "Heading", value: "h2" },
        { title: "Subheading", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bulleted list", value: "bullet" },
        { title: "Numbered list", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Strong", value: "strong" },
          { title: "Emphasis", value: "em" },
          { title: "Inline code", value: "code" },
          { title: "Strike through", value: "strike-through" },
        ],
        annotations: [
          defineArrayMember({
            name: "link",
            type: "object",
            fields: [
              defineField({
                name: "href",
                title: "URL",
                type: "url",
                validation: (rule) =>
                  rule.required().uri({ scheme: ["https", "http", "mailto"] }),
              }),
            ],
          }),
        ],
      },
      of: [defineArrayMember({ type: "equation", title: "Inline equation" })],
    }),
    defineArrayMember({ type: "articleImage" }),
    defineArrayMember({
      type: "code",
      title: "Code block",
      description:
        "Choose a language, add an optional filename and select line numbers to highlight them.",
      options: { withFilename: true },
      validation: (rule) =>
        rule.custom((value) => {
          if (typeof value?.code !== "string" || !value.code.trim())
            return "Add code or remove the empty block.";
          return (
            (typeof value.language === "string" && !!value.language.trim()) ||
            "Choose a code language or plain text."
          );
        }),
    }),
    defineArrayMember({ type: "equation" }),
    defineArrayMember({ type: "callout" }),
    defineArrayMember({ type: "youtube" }),
  ],
  validation: (rule) => rule.required().min(1).custom(validateBody),
});
