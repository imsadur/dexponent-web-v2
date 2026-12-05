/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Self-contained server for the Docker image (see Dockerfile).
  output: "standalone",
  // WebP only: AVIF is ~20% smaller but slow to encode, so the first visitor for each image
  // size waited seconds (e.g. the press thumbnails on large iPhones and iPads).
  images: { formats: ["image/webp"] },
  // Static images (public/images) are re-validated on every visit by default. Let browsers and
  // the CDN reuse them for a day and refresh in the background for a week after that, so repeat
  // visits load instantly without pinning an image that changes under the same name.
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  // Old site URLs that moved.
  async redirects() {
    return [
      { source: "/aboutus", destination: "/about", permanent: true },
      { source: "/contactus", destination: "/contact", permanent: true },
      // The DTF guide was folded into the Liquidity Providers page.
      { source: "/dtf-guide", destination: "/liquidity-providers", permanent: true },
    ];
  },
};

export default nextConfig;
