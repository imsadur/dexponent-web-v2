"use client";

import { motion } from "framer-motion";
import { TRADE_FOR_OTHERS } from "../../lib/content";
import { fadeUp } from "../ui/SectionHeading";
import PillLink from "../ui/PillLink";
import ScrollStepsSection from "./ScrollStepsSection";
import { EarnGraphic, GrowGraphic, TradeGraphic } from "./TradeGraphics";

// "Why trade only for yourself?": the manager pitch right after the hero, in the same layout as
// the Protocol page's "How DTFs work": heading, the two paragraphs and the docs pill link sticky on
// the left over the pinned hex-circuit pattern (shared with Protocol, zoomed 30%); Trade / Grow / Earn as frosted cards with
// animated graphics scrolling up on the right. Opaque, so it slides over the sticky hero.

const GRAPHICS = { trade: TradeGraphic, grow: GrowGraphic, earn: EarnGraphic } as const;

export default function TradeForOthers() {
  const { heading, body, cta, pillars } = TRADE_FOR_OTHERS;
  return (
    <ScrollStepsSection
      id="trade-for-others-heading"
      headingLines={[heading]}
      pattern="/images/protocol/hex-circuit.svg"
      patternScale={1.05 * 1.3} // hexagons 30% larger than on the Protocol page
      intro={
        <>
          {body.map((para, i) => (
            <motion.p key={i} {...fadeUp(0.2 + i * 0.1)} className="text-[16px] font-light leading-[26px] text-white/75 sm:text-[18px] sm:leading-[28px]">
              {para}
            </motion.p>
          ))}
          <motion.div {...fadeUp(0.4)} className="flex">
            <PillLink href={cta.href} label={cta.text} />
          </motion.div>
        </>
      }
      steps={pillars.map((p) => ({ title: p.title, body: p.body, Graphic: GRAPHICS[p.icon] }))}
    />
  );
}
