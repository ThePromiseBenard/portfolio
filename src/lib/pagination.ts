export const essaysPerPage = 8;

// Out-of-range and malformed page numbers land on the nearest real page.
export function paginate<T>(items: T[], requested: unknown, size = essaysPerPage) {
  const total = Math.max(1, Math.ceil(items.length / size));
  const number = typeof requested === "string" && /^\d+$/.test(requested) ? +requested : 1;
  const page = Math.min(Math.max(number, 1), total);
  return { page, total, items: items.slice((page - 1) * size, page * size) };
}

// Always return the same number of slots so the controls stay still between pages.
export function pageSlots(page: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "gap", total];
  if (page >= total - 3)
    return [1, "gap", ...Array.from({ length: 5 }, (_, i) => total - 4 + i)];
  return [1, "gap", page - 1, page, page + 1, "gap", total];
}
