import type { MetadataRoute } from "next";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "../lib/seo";
import { BRAND } from "../lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME}: Onchain Funds on Base`,
    short_name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#0d0f0f",
    theme_color: "#0d0f0f",
    icons: [
      { src: BRAND.icon192, sizes: "192x192", type: "image/png" },
      { src: BRAND.icon512, sizes: "512x512", type: "image/png" },
      { src: BRAND.faviconSvg, sizes: "any", type: "image/svg+xml" },
    ],
  };
}
