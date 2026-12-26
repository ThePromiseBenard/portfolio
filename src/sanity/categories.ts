export const categories = [
  { title: "Engineering", value: "engineering" },
  { title: "Interface design", value: "interface-design" },
  { title: "Performance", value: "performance" },
  { title: "Physics", value: "physics" },
  { title: "Teaching", value: "teaching" },
];

export function categoryName(value?: string | null) {
  return categories.find((category) => category.value === value)?.title;
}
