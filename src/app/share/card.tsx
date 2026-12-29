import { ImageResponse } from "next/og";
import { loadCardAssets } from "@/app/share/assets";
import { cardLayout, type Card } from "@/components/portfolio/share-card";

export type { Card };

// The image renderer cannot position combining marks. The card fonts hold each
// tone-marked vowel at a private code point, in this order, acute before grave.
const vowels = "ẹọịụẸỌỊỤ";

function composeTones(title: string) {
  return title
    .normalize("NFC")
    .replace(/([ẹọịụẸỌỊỤ])([\u0300\u0301])/g, (_, vowel: string, tone: string) =>
      String.fromCharCode(0xe000 + vowels.indexOf(vowel) * 2 + (tone === "\u0300" ? 1 : 0)),
    );
}

export async function shareCard(card: Card) {
  const { roman, italic, mono, image, face } = await loadCardAssets(card.motif);
  return new ImageResponse(
    cardLayout({ ...card, title: composeTones(card.title) }, face, image),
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
