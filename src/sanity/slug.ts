export const maxSlugLength = 96;

export function validSlug(slug: string) {
  return slug.length <= maxSlugLength && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}
