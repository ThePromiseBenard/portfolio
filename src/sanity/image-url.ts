import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, projectId } from "./project";
import type { ArticleImage } from "./sanity.types";

export function imageUrl(image: ArticleImage, width = 1200, height = 630) {
  return createImageUrlBuilder({ projectId, dataset })
    .image(image)
    .width(width)
    .height(height)
    .fit("crop")
    .format("jpg")
    .url();
}

// An upload can be incomplete while the editor is open.
export function previewImageUrl(image?: ArticleImage, width?: number, height?: number) {
  if (!image?.asset?._ref || !projectId || !dataset) return;
  try {
    return imageUrl(image, width, height);
  } catch {
    return;
  }
}
