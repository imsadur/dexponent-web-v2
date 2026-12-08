import type { Metadata } from "next";
import { BRAND } from "./brand";

// Site-wide SEO: one place for the canonical origin, brand strings, share image and the
// per-page metadata builder, so every page gets the same title / description / canonical /
// Open Graph / X card shape. Titles are written in full per page ("About Dexponent", ...),
// kept under ~60 characters; descriptions ~140-160 characters.

export const SITE_URL = "https://dexponent.com";
export const SITE_NAME = "Dexponent";
export const X_HANDLE = "@0xDexponent";

export const DEFAULT_TITLE = "Dexponent: Launch & Invest in Onchain Trading Strategies";
export const DEFAULT_DESCRIPTION =
  "Dexponent lets traders launch onchain funds (DTFs) and lets investors deposit into Index, Spot and Perpetual strategies on Base. Non-custodial, transparent, in beta.";

export const OG_IMAGE = { url: BRAND.ogImage, width: 1200, height: 630, alt: "Dexponent: Where Strategy meets Capital" };

export const KEYWORDS = [
  "Dexponent",
  "DTF",
  "onchain fund",
  "crypto fund",
  "DeFi vault",
  "crypto trading strategies",
  "launch a crypto fund",
  "index DTF",
  "spot DTF",
  "perpetual DTF",
  "liquidity providers",
  "Base",
  "ERC-4626 vault",
  "non-custodial",
];

export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website", locale: "en_US", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", site: X_HANDLE, creator: X_HANDLE, title, description, images: [OG_IMAGE.url] },
  };
}
