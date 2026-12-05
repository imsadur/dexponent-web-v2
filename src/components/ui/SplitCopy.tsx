"use client";

import React from "react";
import { motion } from "framer-motion";
import { RevealHeading, SectionEyebrow, fadeUp } from "./SectionHeading";
import { accentItalic } from "../../lib/accentFont";

// Heading block (optional eyebrow, heading, optional green subheading) and paragraphs ending in
// an optional tagline and CTA. The subheading and tagline are punch lines, set in the accent
// italic. `align="center"`: everything stacked and centred.
// Without `visual`: heading on the left, paragraphs on the right. With `visual`: heading and
// paragraphs stacked on the left, the visual on the right. Stacks below lg.
// Used by the LP page's copy sections.
export default function SplitCopy({
  id,
  eyebrow,
  heading,
  subheading,
  body,
  tagline,
  visual,
  align = "split",
  children,
  className = "",
}: {
  id?: string;
  eyebrow?: string;
  heading: string;
  subheading?: string;
  body: readonly string[];
  tagline?: string;
  visual?: React.ReactNode;
  align?: "split" | "center"; // center: everything stacked and centred (ignored with `visual`)
  children?: React.ReactNode;
  className?: string;
}) {
  const center = align === "center" && !visual;
  const head = (
    <div className={`flex flex-col gap-3 ${center ? "items-center text-center" : "items-start lg:max-w-[520px]"}`}>
      {eyebrow && <SectionEyebrow mark={false}>{eyebrow}</SectionEyebrow>}
      <RevealHeading id={id} lines={[heading]} />
      {subheading && (
        <motion.p {...fadeUp(0.2)} className={`${accentItalic.className} mt-1 text-balance text-[28px] leading-[34px] text-[#3dc486] sm:text-[34px] sm:leading-[40px]`}>
          {subheading}
        </motion.p>
      )}
    </div>
  );
  const copy = (
    <div className={`flex flex-col gap-6 ${center ? "items-center text-center" : "items-start lg:max-w-[640px]"}`}>
      {body.map((para, i) => (
        <motion.p key={i} {...fadeUp(0.2 + i * 0.08)} className="text-[16px] font-light leading-[25px] text-white/80 sm:text-[18px] sm:leading-[28px]">
          {para}
        </motion.p>
      ))}
      {tagline && (
        <motion.p
          {...fadeUp(0.2 + body.length * 0.08)}
          className={`${accentItalic.className} text-balance text-[28px] leading-[34px] text-[#3dc486] sm:text-[34px] sm:leading-[40px]`}
        >
          {tagline}
        </motion.p>
      )}
      {children && <motion.div {...fadeUp(0.3 + body.length * 0.08)}>{children}</motion.div>}
    </div>
  );

  if (visual) {
    return (
      <div className={`grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center lg:gap-16 ${className}`}>
        <div className="flex flex-col items-start gap-8">
          {head}
          {copy}
        </div>
        <motion.div {...fadeUp(0.15)}>{visual}</motion.div>
      </div>
    );
  }
  if (center) {
    return (
      <div className={`mx-auto flex max-w-[800px] flex-col items-center gap-8 ${className}`}>
        {head}
        {copy}
      </div>
    );
  }
  return (
    <div className={`flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-12 ${className}`}>
      {head}
      {copy}
    </div>
  );
}
