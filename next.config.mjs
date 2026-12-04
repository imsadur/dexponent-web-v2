/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Self-contained server for the Docker image (see Dockerfile).
  output: "standalone",
  images: { formats: ["image/avif", "image/webp"] },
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
