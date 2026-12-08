import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../styles/globals.css";
import Navbar from "../components/layout/Navbar";
import NewFooter from "../components/layout/NewFooter";
import PageLoader from "../components/layout/PageLoader";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, KEYWORDS, SITE_NAME, SITE_URL, pageMeta } from "../lib/seo";
import { siteJsonLd } from "../lib/jsonld";
import { BRAND } from "../lib/brand";

const archivo = localFont({
  src: "../assets/fonts/archivo-latin-wdth-normal.woff2",
  weight: "100 900",
  style: "normal",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--font-archivo",
  display: "swap",
});

const publicSans = localFont({
  src: "../assets/fonts/public-sans-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-public-sans",
  display: "swap",
});

const jetbrains = localFont({
  src: "../assets/fonts/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-jetbrains",
  display: "swap",
  // Only used for small labels; not worth a critical-path download.
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMeta({ title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, path: "/" }),
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "finance",
  formatDetection: { telephone: false, email: false, address: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  appleWebApp: { title: SITE_NAME, statusBarStyle: "black-translucent" },
  // favicons of the active logo version (lib/brand)
  icons: {
    icon: [
      { url: BRAND.favicon, sizes: "48x48" },
      { url: BRAND.faviconSvg, type: "image/svg+xml" },
    ],
    apple: [{ url: BRAND.appleIcon, sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0d0f0f",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${archivo.variable} ${publicSans.variable} ${jetbrains.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: siteJsonLd() }} />
        <PageLoader />
        <main className="relative z-10 min-h-screen w-full overflow-x-clip">
          <Navbar />
          {children}
        </main>
        <NewFooter />
      </body>
    </html>
  )
}
