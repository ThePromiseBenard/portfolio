import { buildTheme } from "@sanity/themer";

// Match the public site's Iris palette. See src/app/tokens.css.
const theme = buildTheme({
  dark: { accent: "#bfc1fc", background: "#121219", text: "#8f8d9b" },
  light: { accent: "#514296", background: "#f9f8f4", text: "#74717f" },
});

// The Studio layout supplies these variables with the site's font files.
const sans = "var(--font-sans), 'Sans Fallback', -apple-system, sans-serif";
const mono = "var(--font-mono), 'Mono Fallback', ui-monospace, monospace";

function brandFonts<T extends typeof theme.fonts>(fonts: T): T {
  return {
    ...fonts,
    text: { ...fonts.text, family: sans },
    label: { ...fonts.label, family: sans },
    heading: { ...fonts.heading, family: sans },
    code: { ...fonts.code, family: mono },
  };
}

export const studioTheme = {
  ...theme,
  fonts: brandFonts(theme.fonts),
  ...(theme.v2 && { v2: { ...theme.v2, font: brandFonts(theme.v2.font) } }),
};
