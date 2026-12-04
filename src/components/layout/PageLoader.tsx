"use client";

import { useEffect, useRef, useState } from "react";
import { markLoaderDone } from "../../lib/loader";

// Port of "Dex Loader.html": the Dexponent mark fills with liquid while green and gold
// streaks orbit it, over the warm/blue/green ring glow. Shown from the first paint (it is
// server-rendered) and faded out as soon as the document is interactive and fonts are ready.
// v2: it no longer waits for window "load" (images, textures), which on slow networks held the
// whole page behind the overlay for up to 4s. SVG ids are prefixed to avoid collisions.

const MIN_VISIBLE_MS = 350;
// Never hold the page longer than this, even if fonts are still loading.
const MAX_WAIT_MS = 1200;
const FADE_MS = 350;

const CSS = `
.dex-loader{
  --bg:#05070b;
  --track:rgba(150,185,195,.12);
  --green:#3fe0a0; --green-deep:#1d8a5c;
  --copper:#c97a32; --gold:#ffd36b;
  --base:rgba(235,235,235,.09);
  --size:clamp(94px, 17vmin, 143px);
  --cycle:3.2s;
  position:fixed;inset:0;display:grid;place-items:center;background:var(--bg);
  transition:opacity .35s ease, visibility .35s;
  z-index:9999;
}
.dex-loader.is-done{opacity:0;visibility:hidden}
.dex-loader__stage{position:relative;width:var(--size);aspect-ratio:1}

/* soft glow behind, same warm / blue / green ring as the hero */
.dex-loader__glow{
  position:absolute;inset:-12%;border-radius:50%;
  background:conic-gradient(from 200deg, #c27a2c, #6b3a2a 22%, #2b2f5a 40%, #2f5d9a 55%, #1d8a5c 72%, #14402f 84%, #c27a2c);
  -webkit-mask:radial-gradient(circle, transparent 28%, #000 42%, #000 55%, transparent 70%);
          mask:radial-gradient(circle, transparent 28%, #000 42%, #000 55%, transparent 70%);
  filter:blur(12px);opacity:.45;
  animation:dexl-glowSpin 9s linear infinite, dexl-glowPulse var(--cycle) ease-in-out infinite;
}
@keyframes dexl-glowSpin{to{rotate:360deg}}
@keyframes dexl-glowPulse{0%,100%{scale:.94;opacity:.35}70%{scale:1.04;opacity:.55}}

.dex-loader svg{position:relative;width:100%;height:100%;overflow:visible}

/* orbiting streaks */
.dex-loader .orbit{transform-origin:100px 100px;transform-box:view-box}
.dex-loader .orbit--a{animation:dexl-spin 1.8s linear infinite}
.dex-loader .orbit--b{animation:dexl-spin 2.9s linear infinite reverse}
@keyframes dexl-spin{to{transform:rotate(360deg)}}
.dex-loader .streak{fill:none;stroke-linecap:round}
.dex-loader .streak--a{stroke:var(--green);stroke-width:2.4;stroke-dasharray:46 444;filter:drop-shadow(0 0 4px var(--green))}
.dex-loader .streak--a-tail{stroke:var(--green);stroke-width:1.4;stroke-dasharray:110 380;stroke-dashoffset:60;opacity:.25}
.dex-loader .streak--b{stroke:var(--gold);stroke-width:1.8;stroke-dasharray:28 525;filter:drop-shadow(0 0 4px var(--gold))}

/* liquid fill rising inside the logo */
.dex-loader .liquid{animation:dexl-rise var(--cycle) cubic-bezier(.45,.05,.35,1) infinite}
@keyframes dexl-rise{
  0%  {transform:translateY(74px);opacity:1}
  68% {transform:translateY(6px);opacity:1}
  88% {transform:translateY(-4px);opacity:1}
  100%{transform:translateY(-4px);opacity:0}
}
.dex-loader .wave{animation:dexl-flow 1.6s linear infinite}
.dex-loader .wave--back{animation-duration:2.3s;opacity:.55}
@keyframes dexl-flow{from{transform:translateX(-94px)}to{transform:translateX(0)}}

/* original white logo shines through once full */
.dex-loader .reveal{animation:dexl-reveal var(--cycle) ease-in-out infinite}
@keyframes dexl-reveal{0%,62%{opacity:0}80%,90%{opacity:1}100%{opacity:0}}

@media (prefers-reduced-motion: reduce){
  .dex-loader{--cycle:6s}
  .dex-loader .orbit--a,.dex-loader .orbit--b,.dex-loader .wave,.dex-loader__glow{animation-duration:8s}
}
`;

export default function PageLoader() {
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = performance.now();
    let finished = false;
    const timers: number[] = [];

    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, MIN_VISIBLE_MS - (performance.now() - start));
      timers.push(
        window.setTimeout(() => {
          el.classList.add("is-done");
          markLoaderDone();
          timers.push(window.setTimeout(() => setGone(true), FADE_MS + 50));
        }, wait),
      );
    };

    // Effects run after hydration, so the DOM is ready here; only wait for the web fonts.
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) fonts.ready.then(finish, finish);
    else finish();
    timers.push(window.setTimeout(finish, MAX_WAIT_MS));
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={ref} className="dex-loader" role="status" aria-label="Loading">
      <style>{CSS}</style>
      <div className="dex-loader__stage">
        <div className="dex-loader__glow" />

        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            {/* the Dexponent mark (from white-dex-icon.svg), unchanged */}
            <path
              id="dexl-mark"
              d="M38.6768 13C49.9669 13 58.6767 16.0001 64.8057 22C70.9346 27.9354 73.999 36.4191 73.999 47.4512C73.999 58.4188 70.9668 66.8702 64.9023 72.8057C58.9024 78.741 50.3544 81.709 39.2578 81.709H21.29C20.5776 81.7088 20.0002 81.1313 20 80.4189V24.8545L40.1074 46.332L25.8066 61.3867H33.1689L43.5762 49.5713H43.7881L53.6289 61.3867H65.8057L50.7266 44.7119L64.1777 30.4189H57.2393L47.3994 41.5195H47.1865L20.6572 13.165C20.8441 13.0597 21.0602 13 21.29 13H38.6768Z"
            />
            <clipPath id="dexl-clip">
              <use href="#dexl-mark" />
            </clipPath>

            <linearGradient id="dexl-liquidGrad" x1="0" y1="13" x2="0" y2="82" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#5ff0b4" />
              <stop offset=".45" stopColor="#1d8a5c" />
              <stop offset="1" stopColor="#c97a32" />
            </linearGradient>

            {/* green brand logo colours (from Dex_icon_logo.svg) */}
            <mask id="dexl-mask" maskUnits="userSpaceOnUse" x="20" y="13" width="54" height="69" style={{ maskType: "alpha" }}>
              <use href="#dexl-mark" fill="#fff" />
            </mask>
            <linearGradient id="dexl-grad" x1="38.0862" y1="23.8244" x2="56.3412" y2="54.3257" gradientUnits="userSpaceOnUse">
              <stop stopColor="#098C60" />
              <stop offset="1" stopColor="#42FBA6" />
            </linearGradient>
          </defs>

          {/* logo: 94×94 artwork centred in the 200×200 stage */}
          <g transform="translate(58.875 58.875) scale(.875)">
            <use href="#dexl-mark" fill="var(--base)" />

            <g clipPath="url(#dexl-clip)">
              <g className="liquid">
                <g className="wave wave--back">
                  <path
                    fill="url(#dexl-liquidGrad)"
                    transform="translate(0 2)"
                    d="M0 13 Q11.75 9 23.5 13 T47 13 T70.5 13 T94 13 T117.5 13 T141 13 T164.5 13 T188 13 V100 H0 Z"
                  />
                </g>
                <g className="wave">
                  <path
                    fill="url(#dexl-liquidGrad)"
                    d="M0 13 Q11.75 17 23.5 13 T47 13 T70.5 13 T94 13 T117.5 13 T141 13 T164.5 13 T188 13 V100 H0 Z"
                  />
                </g>
              </g>
            </g>

            <g className="reveal">
              <use href="#dexl-mark" fill="#3DC486" />
              <g mask="url(#dexl-mask)">
                <path d="M18.3871 11.0647L75.8059 72.0318L74.8382 12.355L18.3871 11.0647Z" fill="url(#dexl-grad)" />
              </g>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
