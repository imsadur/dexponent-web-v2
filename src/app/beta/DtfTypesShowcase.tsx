"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { DTF_TYPES_SHOWCASE } from "../../lib/content";
import { DtfTypeScene } from "../../components/effects/lazy";
import type { DtfSceneName } from "../../components/effects/DtfTypeScene";
import ScrollTabs, { usePanelVariants, type PanelArgs } from "../../components/ui/ScrollTabs";

// DTF types, after Figma "dtf types" (323:48): one DTF on screen at a time, on the shared
// ScrollTabs mechanics (pinned scroll on desktop, tabs + swipe below lg, name list + slider
// dots). The visual is the type's live WebGL scene (DtfTypeScene); DTF_TYPES_SHOWCASE.images can
// replace it. Used on the DTF guide and the Beta guide.

const TYPES = DTF_TYPES_SHOWCASE.items;
const META = DTF_TYPES_SHOWCASE.meta;
const SCENE: Record<string, DtfSceneName> = { index: "index", spot: "spot", perpetual: "perp" };

const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

function Visual({ id, accent }: { id: string; accent: string }) {
  const [noGL, setNoGL] = useState(false);
  const src = DTF_TYPES_SHOWCASE.images[id];
  return (
    <div className="radius-graphic relative size-full overflow-hidden bg-[#041a11] [container-type:size]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(ellipse 55% 60% at 50% 46%, ${hexA(accent, 0.2)}, transparent 72%)` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_75%_at_50%_50%,#000_20%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_75%_75%_at_50%_50%,#000_20%,transparent_80%)]"
        style={{
          backgroundImage: `linear-gradient(${hexA(accent, 0.12)} 1px, transparent 1px), linear-gradient(90deg, ${hexA(accent, 0.12)} 1px, transparent 1px)`,
          backgroundSize: "calc(100cqh / 12) calc(100cqh / 12)",
          backgroundPosition: "center",
        }}
      />
      {src ? (
        <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
      ) : noGL ? null : (
        <DtfTypeScene scene={SCENE[id] ?? "index"} onFail={() => setNoGL(true)} />
      )}
    </div>
  );
}

function Panel({ index, dir, desktop }: PanelArgs) {
  const { visual, zoom, line, textParent } = usePanelVariants(dir);
  const type = TYPES[index];
  const meta = META[type.id];
  return (
    <motion.article
      initial="initial"
      animate="enter"
      exit="exit"
      id={`dtf-types-panel-${index}`}
      aria-labelledby={`dtf-type-${type.id}`}
      className="flex w-full flex-col gap-6 [grid-area:1/1] lg:h-full"
    >
      <motion.div
        variants={visual}
        // Desktop: fills the stage height left after the copy (160px section padding above and
        // below), between 180px and 445px.
        className={`relative w-full ${desktop ? "max-h-[445px] min-h-[180px] flex-1" : ""}`}
        style={desktop ? undefined : { aspectRatio: "515 / 445" }}
      >
        <motion.div variants={zoom} className="size-full">
          <Visual id={type.id} accent={meta.accent} />
        </motion.div>
      </motion.div>

      <motion.div variants={textParent} className="flex flex-col gap-5 py-[10px]">
        <div className="flex flex-col gap-3">
          <motion.p variants={line} className="text-[14px] font-medium uppercase leading-[22px]" style={{ color: meta.accent }}>
            {meta.eyebrow}
          </motion.p>
          <motion.h3
            variants={line}
            id={`dtf-type-${type.id}`}
            className="text-[24px] font-semibold leading-[30px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] lg:text-[28px] lg:leading-[34px]"
          >
            {type.name}
          </motion.h3>
        </div>
        <motion.p variants={line} className="text-[16px] leading-[26px] text-white/80 lg:text-[18px] lg:leading-[28px]">
          {type.description}
        </motion.p>
        <ul className="flex flex-col gap-[6px]">
          {type.benefits.map((b) => (
            <motion.li key={b} variants={line} className="flex items-center gap-[10px] text-[16px] leading-[28px] text-white/80">
              <img src={meta.check} alt="" width={20} height={20} className="size-[20px] shrink-0" />
              {b}
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </motion.article>
  );
}

export default function DtfTypesShowcase() {
  const heading = DTF_TYPES_SHOWCASE.heading;
  return (
    <ScrollTabs
      id="dtf-types"
      title={Array.isArray(heading) ? heading.join(" ") : heading}
      eyebrow={DTF_TYPES_SHOWCASE.eyebrow}
      labels={TYPES.map((t) => META[t.id].tab)}
      accents={TYPES.map((t) => META[t.id].accent)}
      renderPanel={(a) => <Panel {...a} />}
      centered
      panelMaxWidth={618} // default 515 + 20%
    />
  );
}
