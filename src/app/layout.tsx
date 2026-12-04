import localFont from "next/font/local";
import "../styles/globals.css";
import Navbar from "../components/layout/Navbar";
import NewFooter from "../components/layout/NewFooter";
import PageLoader from "../components/layout/PageLoader";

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

export const metadata = {
  metadataBase: new URL("https://dexponent.com"),
  title: "Dexponent | Launch and invest in onchain funds",
  description:
    "Launch and explore Index, Spot and Perpetual DTFs on the Base mainnet beta. Onchain funds for strategy managers and LPs.",
  icons: { icon: "/images/brand/dex_logo_icon_green.svg" },
  openGraph: {
    title: "Dexponent | Launch and invest in onchain funds",
    description: "Index, Spot and Perpetual DTFs, live in beta on Base.",
    url: "https://dexponent.com",
    siteName: "Dexponent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: { card: "summary_large_image", site: "@0xDexponent" },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f6fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0f0f" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${archivo.variable} ${publicSans.variable} ${jetbrains.variable}`}>
      <body>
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
