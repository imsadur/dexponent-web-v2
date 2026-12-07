"use client";

import { motion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { NUDGE_BANNER } from "../../lib/content";
import GradientBars from "../effects/GradientBars";
import CtaButton from "../ui/Letter3DButton";

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, margin: "-80px" } as const;

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: VIEWPORT,
  transition: { duration: 0.8, ease: EASE, delay },
});

type Banner = typeof NUDGE_BANNER & { eyebrow?: string };

// Copy defaults to the homepage banner; a page can pass its own (e.g. the LP page).
export default function NudgeBanner({
  content = NUDGE_BANNER,
  pad = "section-y",
}: {
  content?: Banner;
  pad?: string; // vertical padding classes (default: the site-wide section rhythm)
}) {
  return (
    <section className={`${GeistSans.className} relative ${pad}`}>

      <div className="page-container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.9, ease: EASE }}
          className={`relative flex min-h-[606px] w-full items-center justify-center overflow-hidden rounded-[12px] bg-[#040216] px-4 py-16 sm:px-6`}
        >
          {/* Gradient bars background (21st.dev reference) on the #040216 base. */}
          <GradientBars />

          <div className="relative flex w-full flex-col items-center gap-[38px] text-center">
            <div className="flex flex-col items-center gap-[8px] text-white">
              {content.eyebrow && (
                <motion.p
                  {...fadeUp(0.15)}
                  className="text-[14px] font-normal uppercase leading-[24px] sm:text-[20px]"
                >
                  {content.eyebrow}
                </motion.p>
              )}
              <motion.h2
                {...fadeUp(0.25)}
                className="text-[36px] font-medium leading-[44px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] sm:text-[48px] sm:leading-[58px] lg:whitespace-nowrap"
              >
                {content.heading}
              </motion.h2>
              <motion.p
                {...fadeUp(0.35)}
                className="text-[16px] font-normal leading-[24px] text-white/80 sm:text-[18px] sm:leading-[30px]"
              >
                {content.body}
              </motion.p>
            </div>

            {/* Equal-size CTAs, always side by side. */}
            <motion.div
              {...fadeUp(0.45)}
              className="flex w-full max-w-[360px] flex-row items-center justify-center gap-3 sm:w-auto sm:max-w-none sm:gap-[24px]"
            >
              <CtaButton
                href={content.primary.href}
                text={content.primary.text}
                icon="/images/nudge/arrow-up-right-dark.svg"
                className="bg-white"
                textClassName="text-[#0d0f0f] opacity-80"
              />
              <CtaButton
                href={content.secondary.href}
                text={content.secondary.text}
                icon="/images/nudge/arrow-up-right-light.svg"
                className="bg-[#0d0f0f]"
                textClassName="text-white"
              />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
