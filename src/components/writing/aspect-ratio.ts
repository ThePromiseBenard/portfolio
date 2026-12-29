import type { ArticleImage } from "@/sanity/sanity.types";

// Sanity records the original size in the asset ID. Account for the editor's crop.
export function aspectRatio({
  asset,
  crop,
}: {
  asset?: ArticleImage["asset"];
  crop?: ArticleImage["crop"] | null;
}) {
  const [, width, height] = /-(\d+)x(\d+)-/.exec(asset?._ref ?? "") ?? [];
  if (!width || !height) return;
  const { left = 0, right = 0, top = 0, bottom = 0 } = crop ?? {};
  return (Number(width) * (1 - left - right)) / (Number(height) * (1 - top - bottom));
}
