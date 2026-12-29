import { Buffer } from "node:buffer";
import face from "@/components/portfolio/art/face.png?url&inline";
import computer from "./art/computer.png?url&inline";
import typewriter from "./art/typewriter.png?url&inline";
import roman from "./fonts/fraunces.ttf?url&inline";
import italic from "./fonts/fraunces-italic.ttf?url&inline";
import mono from "./fonts/ibm-plex-mono.ttf?url&inline";
import type { loadCardAssets as loadNodeAssets } from "./assets";

// Inline the files at build time. Workers have no checkout to read at runtime.
function font(url: string) {
  return Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
}

const fonts = { roman: font(roman), italic: font(italic), mono: font(mono) };

export const loadCardAssets: typeof loadNodeAssets = async (motif) => ({
  ...fonts,
  face,
  image: motif === "work" ? computer : typewriter,
});
