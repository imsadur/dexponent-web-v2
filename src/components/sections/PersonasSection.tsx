"use client";

import { motion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { PERSONAS } from "../../lib/content";
import Letter3DButton from "../ui/Letter3DButton";
import PillarGrid from "../ui/PillarGrid";
import { RevealHeading, fadeUp } from "../ui/SectionHeading";

// "Built for people like you": who can become a DTF Manager. Centred header like Capabilities
// (heading, lead paragraphs, green tagline, CTA), then six persona tiles (three across on
// desktop, two on tablets). Solid background: it slides over the sticky hero like the section
// before it.
export default function PersonasSection() {
  const { heading, body, tagline, cta, items } = PERSONAS;
  return (
    <section aria-labelledby="personas-heading" className={`${GeistSans.className} relative bg-[#0d0f0f] pt-20 lg:pt-[120px]`}>
      <div className="page-container mx-auto max-w-[1440px]">
        <div className="mx-auto mb-10 flex max-w-[760px] flex-col items-center gap-[12px] text-center lg:mb-[64px]">
          <RevealHeading id="personas-heading" lines={[heading]} />
          {body.map((para, i) => (
            <motion.p
              key={i}
              {...fadeUp(0.3 + i * 0.08)}
              className="mt-2 text-balance text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] sm:leading-[28px]"
            >
              {para}
            </motion.p>
          ))}
          <motion.p {...fadeUp(0.5)} className="mt-2 text-balance text-[18px] font-medium leading-[28px] text-[#3dc486] sm:text-[20px] sm:leading-[30px]">
            {tagline}
          </motion.p>
          <motion.div {...fadeUp(0.6)} className="mt-4 flex">
            <Letter3DButton
              href={cta.href}
              text={cta.text}
              icon="/images/hero/arrow-up-right-ink.svg"
              className="bg-[#3dc486]"
              textClassName="text-[#0d0f0f]"
              sizeClassName="h-[48px] sm:w-[190px]"
            />
          </motion.div>
        </div>
        <PillarGrid pillars={items} layout="grid" />
      </div>
    </section>
  );
}
