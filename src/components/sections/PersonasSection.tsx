"use client";

import { motion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { PERSONAS } from "../../lib/content";
import Letter3DButton from "../ui/Letter3DButton";
import PersonaTabs from "./PersonaTabs";
import { RevealHeading, fadeUp } from "../ui/SectionHeading";

// "Built for people like you": who can become a DTF Manager. Split header: big heading with the
// green tagline (Geist) under it on the left, the lead and CTA on the right (stacked on phones),
// then the six personas as selectable tabs with one changing description (PersonaTabs). Solid
// background (the FAQ grey): it slides over the sticky hero like the section before it.
export default function PersonasSection() {
  const { heading, body, tagline, cta, items } = PERSONAS;
  return (
    <section aria-labelledby="personas-heading" className={`${GeistSans.className} relative bg-[#202222] section-y`}>
      <div className="page-container mx-auto max-w-[1440px]">
        <div className="mb-10 grid grid-cols-1 gap-6 lg:mb-[64px] lg:grid-cols-2 lg:items-start lg:gap-20">
          <div className="flex flex-col gap-4">
            <RevealHeading id="personas-heading" lines={[heading]} />
            <motion.p {...fadeUp(0.3)} className="max-w-[560px] text-balance text-[24px] font-medium leading-[30px] text-[#3dc486] sm:text-[28px] sm:leading-[34px]">
              {tagline}
            </motion.p>
          </div>
          <div className="flex flex-col items-start gap-4">
            {body.map((para, i) => (
              <motion.p key={i} {...fadeUp(0.35 + i * 0.08)} className="text-pretty text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] sm:leading-[28px]">
                {para}
              </motion.p>
            ))}
            <motion.div {...fadeUp(0.55)} className="mt-2 flex">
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
        </div>
        <PersonaTabs items={items} />
      </div>
    </section>
  );
}
