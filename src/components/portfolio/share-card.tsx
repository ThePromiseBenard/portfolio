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
type Fonts = { roman: string; mono: string };

function cardArt(motif: Section, image: string, fonts: Fonts) {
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
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: 340,
        height: 340,
        margin: 40,
        backgroundImage: `url(${image})`,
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
            fontFamily: fonts.mono,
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
              fontFamily: fonts.roman,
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

// Studio renders the same layout locally, without sending a draft to a public route.
export function cardLayout(
  { title, label, motif, home }: Card,
  face: string,
  image: string,
  fonts: Fonts = { roman: "Fraunces", mono: "Plex" },
) {
  const illustration = cardArt(motif, image, fonts);
  const size = title.length < 20 ? 105 : title.length < 48 ? 77 : title.length < 78 ? 63 : 52;
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "54px 72px 58px",
        backgroundColor: "#121219",
        color: "#f2efe8",
        fontFamily: fonts.roman,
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
              backgroundImage: `url(${face})`,
              backgroundSize: "cover",
            }}
          />
          <Signature width={194} color={iris} />
        </div>
        <div
          style={{
            fontFamily: fonts.mono,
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
    </div>
  );
}
