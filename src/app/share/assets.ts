import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Card } from "@/components/portfolio/share-card";

const directory = join(process.cwd(), "src/app/share");

// ImageResponse needs static fonts and PNG copies of the transparent WebP prints.
export async function loadCardAssets(motif: Card["motif"]) {
  const file = motif === "work" ? "computer.png" : "typewriter.png";
  const [roman, italic, mono, image, face] = await Promise.all([
    readFile(join(directory, "fonts/fraunces.ttf")),
    readFile(join(directory, "fonts/fraunces-italic.ttf")),
    readFile(join(directory, "fonts/ibm-plex-mono.ttf")),
    motif === "about" ? "" : readFile(join(directory, "art", file), "base64"),
    readFile(join(process.cwd(), "src/components/portfolio/art/face.png"), "base64"),
  ]);
  return {
    roman,
    italic,
    mono,
    face: `data:image/png;base64,${face}`,
    image: `data:image/png;base64,${image}`,
  };
}
