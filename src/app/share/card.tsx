import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { cardLayout, type Card } from "@/components/portfolio/share-card";

export type { Card };
const directory = join(process.cwd(), "src/app/share/fonts");
// The share renderer needs PNG copies of the transparent WebP prints.
const art = join(process.cwd(), "src/app/share/art");

export async function shareCard(card: Card) {
  // Static instances of the site fonts. ImageResponse cannot read the browser's WOFF2 files.
  const file = card.motif === "work" ? "computer.png" : "typewriter.png";
  const [roman, italic, mono, image, face] = await Promise.all([
    readFile(join(directory, "fraunces.ttf")),
    readFile(join(directory, "fraunces-italic.ttf")),
    readFile(join(directory, "ibm-plex-mono.ttf")),
    card.motif === "about" ? "" : readFile(join(art, file), "base64"),
    readFile(join(process.cwd(), "src/components/portfolio/art/face.png"), "base64"),
  ]);
  return new ImageResponse(
    cardLayout(card, `data:image/png;base64,${face}`, `data:image/png;base64,${image}`),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Fraunces", data: roman, style: "normal" },
        { name: "Fraunces", data: italic, style: "italic" },
        { name: "Plex", data: mono, style: "normal" },
      ],
      headers: { "Cache-Control": "no-cache" },
    },
  );
}
