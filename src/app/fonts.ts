import localFont from "next/font/local";

const display = localFont({
  src: [
    { path: "./fonts/fraunces.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/fraunces-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-display",
  adjustFontFallback: "Times New Roman",
  display: "swap",
});

const body = localFont({
  src: [
    { path: "./fonts/newsreader.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/newsreader-italic.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--font-body",
  adjustFontFallback: "Times New Roman",
  display: "swap",
});

const sans = localFont({
  src: "./fonts/instrument-sans.woff2",
  weight: "400 700",
  variable: "--font-sans",
  display: "swap",
  preload: false,
});

const mono = localFont({
  src: "./fonts/ibm-plex-mono.woff2",
  weight: "400",
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

export const fontVariables = [
  display.variable,
  body.variable,
  sans.variable,
  mono.variable,
].join(" ");
