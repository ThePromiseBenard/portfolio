import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { engraving, type Section } from "@/components/portfolio/engraving";
import { profile } from "@/content/profile";

export type Card = { title: string; label: string; motif: Section; home?: boolean };

const iris = "#bfc1fc";
const directory = join(process.cwd(), "src/app/share/fonts");

export async function shareCard({ title, label, motif, home }: Card) {
  // Static instances of the site fonts. ImageResponse cannot read the browser's WOFF2 files.
  const [roman, italic, mono] = await Promise.all([
    readFile(join(directory, "fraunces.ttf")),
    readFile(join(directory, "fraunces-italic.ttf")),
    readFile(join(directory, "ibm-plex-mono.ttf")),
  ]);
  const size = title.length < 20 ? 105 : title.length < 48 ? 77 : title.length < 78 ? 63 : 52;
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "54px 72px 58px",
        backgroundColor: "#121219",
        color: "#f2efe8",
        fontFamily: "Fraunces",
        backgroundImage: "radial-gradient(ellipse at 83% 49%, #222235, #121219 65%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div
          style={{
            fontSize: 58,
            letterSpacing: "-6px",
            lineHeight: 1,
            fontStyle: "italic",
            color: iris,
          }}
        >
          pb
        </div>
        <div
          style={{
            fontFamily: "Plex",
            fontSize: 22,
            textTransform: "uppercase",
            letterSpacing: "3px",
            color: iris,
          }}
        >
          {label}
        </div>
      </div>
      <div style={{ position: "absolute", display: "flex", top: 105, right: 20 }}>
        <svg
          viewBox="-105 -105 210 210"
          width="420"
          height="420"
          fill="none"
          stroke={iris}
          strokeWidth="0.56"
        >
          {engraving(motif)}
        </svg>
      </div>
      {home ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 146,
            lineHeight: 0.95,
            letterSpacing: "-5px",
          }}
        >
          <span>Promise</span>
          <span style={{ marginLeft: 76, fontStyle: "italic", color: iris }}>Benard</span>
        </div>
      ) : (
        <div
          style={{
            width: 718,
            fontSize: size,
            lineHeight: 1.1,
            letterSpacing: "-0.023em",
            lineClamp: 5,
            overflow: "hidden",
            wordBreak: "break-word",
          }}
        >
          {title}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", height: 48 }}>
        {home ? (
          <span style={{ fontSize: 36 }}>Software engineer in Nigeria</span>
        ) : (
          <span style={{ fontSize: 40, fontStyle: "italic", color: iris }}>
            {profile.name}
          </span>
        )}
      </div>
    </div>,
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
