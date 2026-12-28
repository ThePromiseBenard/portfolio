import { ImageResponse } from "next/og";
import { loadCardAssets } from "@/app/share/assets";
import { cardLayout, type Card } from "@/components/portfolio/share-card";

export type { Card };

export async function shareCard(card: Card) {
  const { roman, italic, mono, image, face } = await loadCardAssets(card.motif);
  return new ImageResponse(cardLayout(card, face, image), {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Fraunces", data: roman, style: "normal" },
      { name: "Fraunces", data: italic, style: "italic" },
      { name: "Plex", data: mono, style: "normal" },
    ],
    headers: { "Cache-Control": "no-cache" },
  });
}
