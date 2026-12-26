import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import {
  letterLines,
  orbitDrawing,
  signal,
  type Section,
} from "@/components/portfolio/engraving";
import { Signature } from "@/components/portfolio/signature";
import { profile } from "@/content/profile";

export type Card = { title: string; label: string; motif: Section; home?: boolean };

const iris = "#bfc1fc";
const directory = join(process.cwd(), "src/app/share/fonts");
// The share renderer needs PNG copies of the transparent WebP prints.
const art = join(process.cwd(), "src/app/share/art");

async function cardArt(motif: Section) {
  if (motif === "about") {
    return (
      <svg
        viewBox="-105 -105 210 210"
        width="420"
        height="420"
        fill="none"
        stroke={iris}
        strokeWidth="0.56"
      >
        {orbitDrawing()}
      </svg>
    );
  }
  const file = motif === "work" ? "computer.png" : "typewriter.png";
  const image = await readFile(join(art, file), "base64");
  return (
    <div
      style={{
        display: "flex",
        width: 340,
        height: 340,
        margin: 40,
        backgroundImage: `url(data:image/png;base64,${image})`,
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
      }}
    >
      {motif === "work" ? (
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 68,
            top: 73,
            transform: "rotate(4deg)",
          }}
        >
          <svg
            width="160"
            height="94"
            viewBox="0 0 660 320"
            stroke={iris}
            strokeWidth="4"
            fill="none"
          >
            {signal()}
          </svg>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 130,
            top: 26,
            transform: "rotate(2deg)",
            flexDirection: "column",
            fontFamily: "Plex",
            fontSize: 14,
            lineHeight: 1.15,
            color: "#302e36",
          }}
        >
          {letterLines.map((line, i) => (
            <span key={line} style={{ marginBottom: i === 0 ? 6 : 0 }}>
              {line}
            </span>
          ))}
          <span
            style={{
              fontFamily: "Fraunces",
              marginTop: 5,
              fontSize: 16,
              letterSpacing: "-0.5px",
              fontStyle: "italic",
              color: "#514296",
            }}
          >
            {profile.alias}
          </span>
        </div>
      )}
    </div>
  );
}

export async function shareCard({ title, label, motif, home }: Card) {
  // Static instances of the site fonts. ImageResponse cannot read the browser's WOFF2 files.
  const [roman, italic, mono, illustration, face] = await Promise.all([
    readFile(join(directory, "fraunces.ttf")),
    readFile(join(directory, "fraunces-italic.ttf")),
    readFile(join(directory, "ibm-plex-mono.ttf")),
    cardArt(motif),
    readFile(join(process.cwd(), "src/components/portfolio/art/face.png"), "base64"),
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
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              backgroundImage: `url(data:image/png;base64,${face})`,
              backgroundSize: "cover",
            }}
          />
          <Signature width={194} color={iris} />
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
        {illustration}
      </div>
      {home ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 96,
            lineHeight: 0.95,
            letterSpacing: "-3px",
          }}
        >
          <span>{profile.givenNames}</span>
          <span style={{ marginLeft: 55, fontSize: 135, fontStyle: "italic", color: iris }}>
            {profile.surname}
          </span>
        </div>
      ) : (
        <div
          style={{
            width: 718,
            fontSize: size,
            lineHeight: 1.1,
            paddingBottom: size * 0.15,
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
          <span style={{ fontSize: 36 }}>
            {profile.title} in {profile.location}
          </span>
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
