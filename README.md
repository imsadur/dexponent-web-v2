# Dexponent website v2

A lean rebuild of the Dexponent marketing site (Next.js 15). It contains only the source files and
images the site actually uses. Pages and URLs are the same as v1.

```bash
npm install
npm run dev      # http://localhost:3002
npm run build && npm start
```

## What changed from v1

### Speed
Measured with Lighthouse, mobile preset, median of 3 runs. Both versions were run back to back
on the same machine.

| | v1 home | v2 home | v1 /about | v2 /about |
|---|---|---|---|---|
| Performance score | 35 | 56 | 70 | 86 |
| Largest Contentful Paint | 8.9s | 4.3s | 4.2s | 3.9s |
| Page weight | 4,284 KiB | 844 KiB | 3,729 KiB | 749 KiB |
| First-load JS (`next build`) | 360 kB | 205 kB | 190 kB | 193 kB |

- **Images:** heavy PNG/JPG backgrounds converted to WebP. The footer background went from 1.9 MB
  to 46 KB and the FAQ background from 841 KB to 55 KB. `public/` went from 9.1 MB to 2.1 MB.
- **Loader:** the page loader no longer waits for every image. It shows for 0.35–1.2s instead
  of up to 4.6s.
- **3D scenes:** each scene's code (three.js) is split out of the initial download and only runs
  while the scene is near the screen (`components/effects/lazy.tsx`, `LazyMount.tsx`). It is
  released again once the reader scrolls well past.
- **Weak devices:** `lib/perf.ts` caps canvas resolution on phones and low-power devices. The hero
  skips its blur effects there, and the token strip becomes a CSS marquee.
- **Removed:** unused dependencies (gsap, lenis, @react-three/fiber, drei, ogl), unused
  components, and unused images.

### Android fix
- **WebGL 1 support:** three.js (r163+) only runs on WebGL 2, and some Android phones (several
  Samsung Galaxy models among them) only offer WebGL 1 in Chrome. There the hero orb and the
  "About Dexponent" loop failed silently. Both now draw with plain WebGL (`lib/gl.ts`), which works
  on WebGL 1 and 2, and no longer download three.js. If a phone has no WebGL at all, the hero shows
  a CSS orb and the loop shows the logo.
- **Context limit:** v1 created 13 WebGL contexts on the home page and kept 10 alive. Android
  Chrome allows about 8 and dropped the oldest. v2 starts with one and peaks at five.
- **Reduced motion:** the "About Dexponent" loop was blank with "Remove animations" on. Fixed.

### Layout
- **DTF Strategies:** static green stripe background. The animated coins are gone.
- **Footer wordmark:** static SVG outline at the same size and with the same gradient stroke. The
  texture fill and fluid effect are gone.
- **Capabilities:** centred section title. Four borderless cards with larger text, in a sticky stack (`components/ui/StackedCards.tsx`). Each card is
  70% of the container width, centred, with copy on the left and the graphic on the right. On
  desktop the next card slides over the previous one while scrolling; on phones the cards follow
  each other normally. The cards have no buttons. The portfolio graphic has no block strip and
  shows three holdings.
- **How it works:** a deck of cards (`components/ui/DeckCards.tsx`). Each card has the graphic on
  the left and the steps on the right. The investor card waits behind the manager card with its top
  edge showing. Scrolling pins the deck, swipes the manager card up and brings the investor card
  forward. On phones the cards follow each other, and the steps sit under the graphic and swipe
  sideways. The headings are "DTF Managers" and "Investors".
- **Hero:** the colour ring fades out on every side. The "DTF beta live on Base" badge uses the
  purple of the footer banner.
- **Navigation:** logo and menu button only.
- **Press page:** hero background in the style of the Beta guide: the same glowing dot field, with
  rings spreading out from the horizon (`DotWaveField variant="ripple"`).

### Content
- **Hero:** says what Dexponent is ("Onchain funds for investors and strategy managers"), with
  trust points (Audited by Hacken · Non-custodial · USDC in and out). "Explore DTFs" is the main
  (green) button everywhere.
- **DTF name:** one spelling across the site, "Decentralized Token Fund". The intro paragraph is
  shortened.
- **DTF Strategies:** each DTF has a cover image (`public/images/dtfs/<id>.webp`) instead of an
  icon. The column header reads "DTF & Lead". The figures still come from `lib/content.ts`
  (`STRATEGY_MARKETPLACE`, `STRATEGIES`) until live data is connected.
- **FAQ:** the withdrawal answer now matches the lock-in period.
- **Footer:** links regrouped as Product / Learn / Company / Community. American spelling used
  throughout ("Tokenized").
- **Text size:** the minimum is 12px, and small print is 13px.
