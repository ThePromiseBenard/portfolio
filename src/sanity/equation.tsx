import { renderToString } from "katex";
import { defineField, defineType, type PreviewProps, type TextInputProps } from "sanity";

function EquationIcon() {
  return <span aria-hidden="true">∑</span>;
}

function typeset(source: string) {
  if (!source.trim() || source.length > 2000) return null;
  try {
    return renderToString(source, {
      trust: false,
      throwOnError: true,
      strict: "error",
      maxExpand: 500,
      maxSize: 10,
    });
  } catch {
    return null;
  }
}

function renderFormula(source: string) {
  const html = typeset(source);
  // The only markup here is KaTeX output with trusted commands disabled.
  return html ? <span dangerouslySetInnerHTML={{ __html: html }} /> : null;
}

function EquationInput(props: TextInputProps) {
  const preview = props.value && renderFormula(props.value);
  return (
    <>
      {props.renderDefault(props)}
      {preview && (
        <div role="status" aria-label="Equation preview" data-equation-preview>
          {preview}
        </div>
      )}
    </>
  );
}

function EquationPreview(props: PreviewProps) {
  const preview = typeof props.title === "string" && renderFormula(props.title);
  return props.renderDefault(preview ? { ...props, title: preview } : props);
}

export const equation = defineType({
  name: "equation",
  type: "object",
  icon: EquationIcon,
  fields: [
    defineField({
      name: "latex",
      title: "LaTeX",
      type: "text",
      rows: 3,
      description: "Enter the equation without dollar signs.",
      placeholder: "E = mc^2",
      components: { input: EquationInput },
      validation: (rule) =>
        rule
          .required()
          .max(2000)
          .custom(
            (value) =>
              !value || !!typeset(value) || "Check the LaTeX expression before publishing.",
          ),
    }),
  ],
  components: { preview: EquationPreview },
  preview: { select: { title: "latex" } },
});
