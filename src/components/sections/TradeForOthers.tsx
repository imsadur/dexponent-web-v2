"use client";

import { motion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { TRADE_FOR_OTHERS } from "../../lib/content";
import { RevealHeading, fadeUp } from "../ui/SectionHeading";
import Letter3DButton from "../ui/Letter3DButton";
import PillarGrid from "../ui/PillarGrid";

// "Why trade only for yourself?": the manager pitch right after the hero's token strip.
// Heading left, the two paragraphs + docs link right, then Trade / Grow / Earn tiles.
// Solid background so it slides over the sticky hero like the sections after it.
export default function TradeForOthers() {
  const { heading, body, cta, pillars } = TRADE_FOR_OTHERS;
  return (
    <section
      aria-labelledby="trade-for-others-heading"
      className={`${GeistSans.className} relative bg-[#0d0f0f] pt-20 lg:pt-[120px]`}
    >
      <div className="page-container mx-auto max-w-[1440px]">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <div className="lg:max-w-[520px]">
            <RevealHeading id="trade-for-others-heading" lines={[heading]} />
          </div>
          <div className="flex flex-col items-start gap-6 lg:max-w-[640px]">
            {body.map((para, i) => (
              <motion.p
                key={i}
                {...fadeUp(0.2 + i * 0.1)}
                className="text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] sm:leading-[30px]"
              >
                {para}
              </motion.p>
            ))}
            <motion.div {...fadeUp(0.4)} className="flex">
              <Letter3DButton
                href={cta.href}
                text={cta.text}
                icon="/images/nudge/arrow-up-right-dark.svg"
                className="bg-white"
                textClassName="text-[#0d0f0f] opacity-80"
                sizeClassName="h-[48px] sm:w-[180px]"
              />
            </motion.div>
          </div>
        </div>

        <PillarGrid pillars={pillars} className="mt-12 lg:mt-[72px]" />
      </div>
    </section>
  );
}
