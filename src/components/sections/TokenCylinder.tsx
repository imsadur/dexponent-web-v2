"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useAnimationFrame, useInView, useReducedMotion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { TOKEN_CYLINDER } from "../../lib/content";
import { isCoarsePointer, isLowPower } from "../../lib/perf";

// Arc length each token occupies on the cylinder; the radius is derived from it so
// the ring stays evenly packed whatever the token count. Keep the token count odd so
// tokens on the back land in the gaps between front tokens instead of behind them.
const DEG_PER_SECOND = 9;

const SIZES = {
  // standalone strip
  lg: { spacing: 190, item: "h-[56px] w-[150px] gap-3", icon: "size-11", text: "text-[26px]", stage: "h-[96px] [perspective:1400px]" },
  // compact strip inside the hero (Figma: 840 × 72)
  sm: { spacing: 150, item: "h-[44px] w-[120px] gap-2", icon: "size-8", text: "text-[20px]", stage: "h-[72px] [perspective:1200px]" },
};

// The rotating ring on its own, so it can sit inside other sections (e.g. the hero).
export function TokenRing({ size = "lg", className = "" }: { size?: keyof typeof SIZES; className?: string }) {
  const tokens = TOKEN_CYLINDER.tokens;
  const conf = SIZES[size];
  const step = 360 / tokens.length;
  const radius = Math.round((conf.spacing * tokens.length) / (2 * Math.PI));

  const ringRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const angle = useRef(0);
  const speed = useRef(DEG_PER_SECOND);
  const hovered = useRef(false);
  const reduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  // v2: stop touching the DOM while the ring is off screen.
  const inView = useInView(stageRef, { margin: "80px" });
  const cheap = useRef<boolean | null>(null);
  // Blend modes over the animated hero canvas are costly to composite on weak GPUs; drop them there.
  const [lite, setLite] = useState(false);
  useEffect(() => setLite(isLowPower() || isCoarsePointer()), []);
  const stageClass = lite ? className.replace(/\bmix-blend-\S+/g, "") : className;

  useAnimationFrame((_, delta) => {
    const ring = ringRef.current;
    if (!ring || !inView || lite) return;
    // Per-token CSS blur repaints every frame; touch / low-power devices get opacity only.
    if (cheap.current === null) cheap.current = isLowPower() || isCoarsePointer();
    // Ease toward the target speed so hover pauses and resumes smoothly.
    const target = hovered.current || reduceMotion ? 0 : DEG_PER_SECOND;
    speed.current += (target - speed.current) * Math.min(1, delta / 250);
    angle.current = (angle.current - (speed.current * delta) / 1000) % 360;
    ring.style.transform = `translateZ(${-radius}px) rotateY(${angle.current}deg)`;

    // Front face is crisp; as a token swings round to the back of the cylinder it is
    // seen mirrored (backface visible), dimmed and blurred, like looking through glass.
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      const facing = Math.cos(((i * step + angle.current) * Math.PI) / 180); // 1 front, -1 back
      const back = Math.max(0, -facing);
      const front = Math.max(0, facing);
      el.style.opacity = String(0.38 + 0.62 * front ** 0.8 - 0.06 * back);
      if (!cheap.current) el.style.filter = `blur(${(Math.round(back * 16) / 4).toFixed(2)}px)`;
    });
  });

  // Touch / low-power devices: a flat CSS marquee of the same tokens. It runs on the compositor
  // (no per-frame JavaScript, no 3D layer to repaint), unlike the 3D ring below.
  if (lite) {
    return (
      <>
        <div
          className={`relative overflow-hidden ${conf.stage} [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent)] ${stageClass}`}
        >
          <div className="dex-marquee absolute left-0 top-1/2 flex w-max -translate-y-1/2">
            {[0, 1].map((copy) => (
              <div key={copy} aria-hidden className="flex shrink-0">
                {tokens.map((token) => (
                  <div key={token.symbol} className={`flex items-center justify-center ${conf.item}`}>
                    <img src={token.icon} alt="" className={`${conf.icon} shrink-0 rounded-full`} />
                    <span className={`${conf.text} font-medium tracking-wide text-white`}>{token.symbol}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <ul className="sr-only">
          {tokens.map((token) => (
            <li key={token.symbol}>
              {token.name} ({token.symbol})
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <>
      <motion.div
        ref={stageRef}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.9, delay: 0.1 }}
        onPointerEnter={() => (hovered.current = true)}
        onPointerLeave={() => (hovered.current = false)}
        className={`relative ${conf.stage} [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent)] ${stageClass}`}
      >
        <div
          ref={ringRef}
          className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d]"
          style={{ transform: `translateZ(${-radius}px)` }}
        >
          {tokens.map((token, i) => (
            <div
              key={token.symbol}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              className={`absolute left-0 top-0 flex items-center justify-center will-change-[opacity] ${conf.item}`}
              style={{ transform: `translate(-50%, -50%) rotateY(${i * step}deg) translateZ(${radius}px)` }}
            >
              <img src={token.icon} alt="" className={`${conf.icon} shrink-0 rounded-full`} />
              <span className={`${conf.text} font-medium tracking-wide text-white`}>{token.symbol}</span>
            </div>
          ))}
        </div>
      </motion.div>
      <ul className="sr-only">
        {tokens.map((token) => (
          <li key={token.symbol}>
            {token.name} ({token.symbol})
          </li>
        ))}
      </ul>
    </>
  );
}

export default function TokenCylinder() {
  return (
    <section
      aria-label={TOKEN_CYLINDER.label}
      className={`${GeistSans.className} relative w-full overflow-hidden bg-slate-950 py-20 lg:py-[120px]`}
    >
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.6 }}
        className="mb-8 text-center text-xs uppercase tracking-[0.18em] text-white/50"
      >
        {TOKEN_CYLINDER.label}
      </motion.p>

      <TokenRing className="page-container" />
    </section>
  );
}
