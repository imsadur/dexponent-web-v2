"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, animate, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { FAQ } from "../../lib/content";
import { AccordionItem } from "../ui/Accordion";
import { SectionEyebrow } from "../ui/SectionHeading";

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, margin: "-80px" } as const;

type QA = { question: string; answer: string };

// Heading words rise out of a clipped line, one after another. The trigger sits on the
// <h2> itself: the words start clipped, so they can't be their own in-view triggers.
const RevealHeading = ({ lines }: { lines: string[] }) => (
  <motion.h2
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT}
    variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}
    // Opt out of the global h1-h4 display font so the heading stays in Geist like the rest of the section.
    className="text-[40px] font-medium leading-[50px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] sm:text-[48px] sm:leading-[58px]"
  >
    {lines.map((line, li) => (
      <span key={li} className="block overflow-hidden pb-[0.08em]">
        {line.split(" ").map((word, wi) => (
          <motion.span
            key={wi}
            variants={{
              hidden: { y: "110%", opacity: 0 },
              visible: { y: "0%", opacity: 1, transition: { duration: 0.9, ease: EASE } },
            }}
            className="mr-[0.25em] inline-block last:mr-0"
          >
            {word}
          </motion.span>
        ))}
      </span>
    ))}
  </motion.h2>
);

const FADE_MASK = "url(/images/faq/faq-bg-mask.svg)";
const SLAT = 26; // px width of one blind slat

// Coin-stack render: slides up into place while vertical blinds open across it, then rests.
// The Figma fade mask stays in section space; only the render is mirrored.
// v2: no endless float after the reveal. Moving the render re-ran the masks and the luminosity
// blend over the whole section every frame (~25 fps here on integrated GPUs, ~57 without).
const FaqBackdrop = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduceMotion = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const open = useMotionValue(reduceMotion ? 1 : 0);
  const rise = useMotionValue(reduceMotion ? 0 : 160);

  useEffect(() => {
    // Wait for the render itself so the blinds never open onto an empty frame.
    if (!inView || !loaded || reduceMotion) return;
    const controls = [
      animate(rise, 0, { duration: 2.2, ease: EASE }),
      animate(open, 1, { duration: 1.8, ease: [0.65, 0, 0.35, 1], delay: 0.15 }),
    ];
    return () => controls.forEach((c) => c.stop());
  }, [inView, loaded, reduceMotion, open, rise]);

  // Each slat widens from its left edge, like blinds tilting open.
  const blinds = useTransform(open, (o) => {
    if (o >= 1) return "linear-gradient(#000, #000)"; // fully open: a plain layer is cheaper than 26px slats
    const w = Math.min(SLAT, o * SLAT + 0.01).toFixed(2);
    return `repeating-linear-gradient(90deg, #000 0px, #000 ${w}px, transparent ${w}px, transparent ${SLAT}px)`;
  });
  const maskImage = useTransform(blinds, (b) => `${FADE_MASK}, ${b}`);

  return (
    <motion.div
      ref={ref}
      className="absolute inset-0 mix-blend-luminosity"
      style={{
        WebkitMaskImage: maskImage,
        maskImage,
        WebkitMaskRepeat: "no-repeat, repeat",
        maskRepeat: "no-repeat, repeat",
        WebkitMaskSize: "100% 100%, auto",
        maskSize: "100% 100%, auto",
        WebkitMaskComposite: "source-in",
        maskComposite: "intersect",
      }}
    >
      {/* Figma: 1524×750 box in the 1122px frame, flush bottom, 75px past the left edge.
          Height scales with the section (750/1122) so a shorter viewport keeps the same composition. */}
      <motion.div
        className="absolute bottom-0 left-0 aspect-[1524/750] h-[66.85%] max-h-[750px]"
        style={{ y: rise, x: "-4.92%", scaleX: -1 }}
      >
        <img
          src="/images/faq/faq-bg.webp"
          alt=""
          loading="lazy"
          decoding="async"
          ref={(img) => {
            if (img?.complete) setLoaded(true);
          }}
          onLoad={() => setLoaded(true)}
          className="absolute inset-0 size-full max-w-none object-cover object-center"
          // Feather the visible right edge (the img's own left, since the box is mirrored) and the
          // top edge, so the render's darker backdrop melts into the section bg instead of cutting off.
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, #000 45%), linear-gradient(to bottom, transparent 0%, #000 30%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, #000 45%), linear-gradient(to bottom, transparent 0%, #000 30%)",
            WebkitMaskComposite: "source-in",
            maskComposite: "intersect",
          }}
        />
      </motion.div>
    </motion.div>
  );
};

// Homepage FAQ by default; a page can pass its own title and questions and
// get the same section: coin render backdrop, frozen intro, scrolling Q&A panel.
export default function FAQSection({
  eyebrow = "Before you commit",
  headingLines = ["Clarity before", "capital."],
  lead = "Straight answers for DTF Managers on launching, earning and running a fund, from the Dexponent docs.",
  items = FAQ,
  schema = true,
  mark = false,
  // The Q&A list keeps 16px above and 64px below of its own (room for its scroll fade), so the
  // section pads 144 / 96 on desktop to land on the 160px rhythm; the height fits five questions.
  pad = "section-y lg:h-[calc(min(596px,100svh)+160px)] lg:min-h-[720px] lg:pb-24 lg:pt-36",
}: {
  eyebrow?: string;
  headingLines?: string[];
  lead?: string;
  items?: QA[];
  schema?: boolean;
  mark?: boolean;
  pad?: string; // vertical padding/height classes (default: the site-wide section rhythm)
} = {}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      className={`${GeistSans.className} relative overflow-hidden bg-[#202222] ${pad}`}
    >
      {/* Background: mirrored coin-stack render, flush bottom-left, fading out toward the top right. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
        <FaqBackdrop />
      </div>

      {/* Desktop: the section has a fixed height. The intro stays put and only the Q&A list
          scrolls inside it, so opening an answer never grows the section or its background. */}
      <div className="page-container relative flex flex-col gap-14 lg:h-full lg:flex-row lg:items-start lg:justify-between lg:gap-0">
        {/* Left: intro */}
        <div className="flex w-full flex-col gap-[14px] text-white lg:mt-[17px] lg:w-[38%]">
          <SectionEyebrow mark={mark}>{eyebrow}</SectionEyebrow>
          <div className="flex flex-col">
            <div className="flex flex-col gap-[12px]">
              <RevealHeading lines={headingLines} />
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.7, ease: EASE, delay: 0.45 }}
                className="max-w-[449px] text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] sm:leading-[30px]"
              >
                {lead}
              </motion.p>
            </div>
          </div>
        </div>

        {/* Right: accordion */}
        <div className="flex w-full flex-col gap-[30px] lg:h-full lg:w-[52%] lg:overflow-y-auto lg:pb-16 lg:pr-3 lg:pt-4 lg:[mask-image:linear-gradient(to_bottom,transparent,#000_20px,#000_calc(100%-64px),transparent)] lg:[scrollbar-color:rgba(255,255,255,0.15)_transparent] lg:[scrollbar-width:thin] [&>*]:shrink-0">
          {items.map((item, idx) => (
            <React.Fragment key={idx}>
              <AccordionItem
                question={item.question}
                answer={item.answer}
                index={idx}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? null : idx)}
              />
              <img src="/images/faq/faq-divider.svg" alt="" aria-hidden className="block h-px w-full max-w-none" />
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* FAQ Schema JSON-LD */}
      {schema && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
              },
            })),
          }),
        }}
      />}
    </section>
  );
}
