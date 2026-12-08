import MARKS from "./brand-marks.json";

// Dexponent logo versions. Every logo on the site (navbar, footer, page loader, hero orb,
// eyebrow marks, About, favicons, share image) reads from here, so switching versions is this
// one line. "2.0" is the previous mark; "2.1" the current one.
//   public/images/brand/dexpo_logo_<version>/  holds that version's files (icon, shimmer, favicons, ...)
//   src/lib/brand-marks.json                  holds its geometry for inline SVGs (loader, hero texture)
export type LogoVersion = keyof typeof MARKS;
export const LOGO_VERSION: LogoVersion = "2.1";

export const BRAND_DIR = `/images/brand/dexpo_logo_${LOGO_VERSION}`;
export const BRAND = {
  /** green mark on a transparent square (44 / 208 frame) */
  icon: `${BRAND_DIR}/icon.svg`,
  /** green mark with the animated shimmer (navbar, footer, hero fallback) */
  shimmer: `${BRAND_DIR}/shimmer.svg`,
  /** green mark cropped to its own bounds (About, eyebrows) */
  mark: `${BRAND_DIR}/mark.svg`,
  eyebrow: `${BRAND_DIR}/mark-eyebrow.svg`,
  /** white mark placed for the hero orb texture */
  heroWhite: `${BRAND_DIR}/hero-white.svg`,
  favicon: `${BRAND_DIR}/favicon.ico`,
  faviconSvg: `${BRAND_DIR}/favicon.svg`,
  appleIcon: `${BRAND_DIR}/app-icon-180.png`,
  icon192: `${BRAND_DIR}/app-icon-192.png`,
  icon512: `${BRAND_DIR}/app-icon-512.png`,
  ogImage: `${BRAND_DIR}/og-image.png`,
} as const;

export type Mark = (typeof MARKS)[LogoVersion];
export const MARK: Mark = MARKS[LOGO_VERSION];

/** SVG transform that fits the active mark's bounds into `box` (same aspect for every version). */
export function fitMark(box: { x: number; y: number; w: number; h: number }) {
  const b = MARK.bbox;
  const s = Math.min(box.w / b.w, box.h / b.h);
  const tx = box.x + (box.w - b.w * s) / 2 - b.x * s;
  const ty = box.y + (box.h - b.h * s) / 2 - b.y * s;
  return `translate(${tx.toFixed(4)} ${ty.toFixed(4)}) scale(${s.toFixed(6)})`;
}
