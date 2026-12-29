import { useEffect, useRef } from "react";
import { set, unset, type StringInputProps } from "sanity";

// A title can wrap on screen, but it is always stored as a single line.
export function TitleInput({
  elementProps,
  onChange,
  value = "",
  schemaType,
}: StringInputProps) {
  // The default input reads its value from an <input>. Write the patch here instead.
  const { ref, id, onBlur, onFocus, readOnly, style } = elementProps;
  const isNew = useRef(!value);

  // A new article starts with its title. Studio would focus the first button instead.
  useEffect(() => {
    if (isNew.current && id) document.getElementById(id)?.focus();
  }, [id]);

  return (
    <textarea
      data-title-input
      ref={ref}
      id={id}
      onBlur={onBlur}
      onFocus={onFocus}
      readOnly={readOnly}
      style={style}
      aria-describedby={elementProps["aria-describedby"]}
      rows={1}
      placeholder={schemaType.placeholder}
      value={value}
      onChange={(event) => {
        const title = event.currentTarget.value.replace(/\s*\n\s*/g, " ");
        onChange(title ? set(title) : unset());
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
        event.preventDefault();
        // Continue into the essay, as Enter does in most editors.
        event.currentTarget
          .closest("form")
          ?.querySelector<HTMLElement>('[data-testid="field-body"] [contenteditable="true"]')
          ?.focus();
      }}
    />
  );
}
