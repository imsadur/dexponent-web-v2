import localFont from "next/font/local";

// Accent italic for punch lines (e.g. the LP page "You choose the strategy…" line): Instrument
// Serif Italic, self-hosted like the other fonts (SIL Open Font License). Not preloaded: it is
// only used below the fold.
export const accentItalic = localFont({
  src: "../assets/fonts/instrument-serif-latin-italic.woff2",
  weight: "400",
  style: "italic",
  display: "swap",
  preload: false,
});
