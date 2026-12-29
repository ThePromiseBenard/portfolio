// The About page and the story editor share these names.
export const threads = [
  { value: "physics", title: "Physics" },
  { value: "teaching", title: "Teaching" },
  { value: "building", title: "Building" },
] as const;

export type Thread = (typeof threads)[number]["value"];

export function threadName(value?: string | null) {
  return threads.find((thread) => thread.value === value)?.title;
}
