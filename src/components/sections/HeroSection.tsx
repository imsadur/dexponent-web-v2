"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { HERO } from "../../lib/content";
import { useLoaderDone } from "../../lib/loader";
import DexHeroBackground from "../effects/DexHeroBackground";
import Letter3DButton from "../ui/Letter3DButton";
import { TokenRing } from "./TokenCylinder";

const EASE = [0.22, 1, 0.36, 1] as const;

// Figma hero (node 7:6): full-height WebGL scene, title block bottom-left, blurb + CTAs
// bottom-right, and the rotating token strip centred beneath them. Entrance animations
// wait for the page loader so they play in view rather than under the overlay.
//
// Scroll: the hero is sticky (the footer reveal, in reverse). It scrolls normally until its
// bottom meets the viewport bottom, then stays put while the next section slides up over it;
// during that hand-off the copy drifts up and fades and the orb + glow grow 50%.
export default function HeroSection() {
  const ready = useLoaderDone();
  const heroRef = useRef<HTMLElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [stickyTop, setStickyTop] = useState(0);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    // Negative top = hero taller than the viewport: it sticks once its bottom is in view.
    const update = () => setStickyTop(Math.min(0, window.innerHeight - hero.offsetHeight));
    const ro = new ResizeObserver(update);
    ro.observe(hero);
    window.addEventListener("resize", update);
    update();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  // 0 when the hero's bottom reaches the viewport bottom (it sticks), 1 when the next
  // section has fully covered it. Tracked on an in-flow marker right after the hero: a sticky
  // element reports its stuck position, which would freeze the progress.
  const { scrollYProgress } = useScroll({ target: endRef, offset: ["start end", "start start"] });
  // Function transforms on purpose: framer can hand range-mapped opacity to the browser's
  // native ScrollTimeline, which mis-measures the zero-height marker and pins it at 0.
  const contentY = useTransform(scrollYProgress, (v) => v * -180);
  const contentOpacity = useTransform(scrollYProgress, (v) => Math.max(0, 1 - v / 0.55));
  const zoom = useTransform(scrollYProgress, (v) => 1 + v * 0.5);
  const state = ready ? "visible" : "hidden";

  const fade = (delay: number) => ({
    initial: "hidden",
    animate: state,
    // v2: copy is visible from the first paint (it slides into place instead of fading in from
    // invisible), so the page reads immediately and the largest text paints without waiting.
    variants: {
      hidden: { opacity: 1, y: 14 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay } },
    },
  });

  return (
    <>
    {/* Sticky range: the hero may only stay pinned for one viewport of scroll (the hand-off).
        The wrapper is hero + 100svh tall and pulls the next section back up by 100svh so it
        slides over the pinned hero; after that the hero scrolls away instead of staying
        pinned (and rendering) behind the rest of the page. */}
    <div className="relative" style={{ height: "calc(max(100svh + 240px, 880px) + 100svh)", marginBottom: "-100svh" }}>
    <section
      ref={heroRef}
      style={{ top: stickyTop }}
      className={`${GeistSans.className} sticky z-0 h-[calc(100svh+240px)] min-h-[880px] w-full overflow-hidden bg-[#05070b]`}
    >
      <DexHeroBackground zoom={zoom} />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="page-container pointer-events-none relative z-10 flex h-full flex-col justify-start pb-[100px] pt-[112px] sm:justify-end sm:pt-0 lg:pb-[140px]"
      >
        <div className="pointer-events-auto flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          {/* Title */}
          <div className="flex w-full flex-col gap-[20px] lg:max-w-[669px]">
            <div className="flex flex-col items-start gap-[18px]">
              <motion.p
                {...fade(0.05)}
                className="star-ring relative flex items-center gap-[6px] rounded-[82.6px] border-[0.826px] border-[#8b5cf6] bg-[rgba(139,92,246,0.12)] px-[16.5px] py-[8.26px] uppercase leading-[19.8px] text-[#c4b5fd]"
              >
                <span className="live-dot text-[13.2px]" aria-hidden>●</span>
                <span className="text-[14px] sm:text-[16.5px]">{HERO.badge}</span>
              </motion.p>
              <motion.h1
                initial="hidden"
                animate={state}
                variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } } }}
                className="text-[38px] font-medium leading-[42px] min-[375px]:text-[44px] min-[375px]:leading-[48px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] sm:text-[60px] sm:leading-[66px] lg:text-[80px] lg:leading-[87px]"
              >
                {HERO.titleLines.map((line) => (
                  <span key={line} className="block overflow-hidden pb-[0.06em]">
                    <motion.span
                      className="block"
                      variants={{
                        hidden: { y: "110%", opacity: 0 },
                        visible: { y: "0%", opacity: 1, transition: { duration: 0.95, ease: EASE } },
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </motion.h1>
            </div>
            <motion.p {...fade(0.45)} className="text-[18px] font-normal leading-[26px] text-white/80 sm:text-[22px] sm:leading-[30px]">
              {HERO.subtitle}
            </motion.p>
          </div>

          {/* Blurb + CTAs */}
          <div className="flex w-full flex-col gap-[24px] lg:w-[480px] lg:shrink-0">
            <motion.p {...fade(0.55)} className="text-pretty text-[17px] font-light leading-[27px] text-white sm:text-[20px] sm:leading-[30px]">
              {HERO.blurb}
            </motion.p>
            <motion.div {...fade(0.65)} className="flex flex-col gap-3 sm:flex-row sm:gap-[24px]">
              {/* Managers are the hero's audience: Become DTF Manager is the primary (green) action. */}
              <Letter3DButton
                href={HERO.primary.href}
                text={HERO.primary.text}
                icon="/images/hero/arrow-up-right-ink.svg"
                className="bg-[#3dc486]"
                textClassName="text-[#0d0f0f]"
                sizeClassName="h-[54px] w-full flex-none sm:w-auto"
              />
              <Letter3DButton
                href={HERO.secondary.href}
                text={HERO.secondary.text}
                icon="/images/nudge/arrow-up-right-dark.svg"
                className="bg-white"
                textClassName="text-[#0d0f0f] opacity-80"
                sizeClassName="h-[54px] w-full flex-none sm:w-auto"
              />
            </motion.div>
            <motion.ul {...fade(0.75)} aria-label="Why trust Dexponent" className="flex flex-wrap gap-x-4 gap-y-2 text-[14px] leading-[20px] text-white/70">
              {HERO.proof.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span aria-hidden className="size-[6px] rounded-full bg-[#3dc486]" />
                  {item}
                </li>
              ))}
            </motion.ul>
          </div>
        </div>

        {/* Crypto token rotation (Figma: 840 × 72, colour-dodge) */}
        <motion.div {...fade(0.8)} className="pointer-events-auto mx-auto mt-[46px] w-[840px] max-w-full lg:mt-[90px]">
          <TokenRing size="sm" className="mix-blend-color-dodge" />
        </motion.div>
      </motion.div>
    </section>
    </div>
    <div ref={endRef} aria-hidden className="h-0" />
    </>
  );
}
