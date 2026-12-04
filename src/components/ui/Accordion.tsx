"use client";

import { AnimatePresence, motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

// Shared Q&A accordion (homepage FAQ, DTF guide). See DESIGN.md §8.8: rows start collapsed,
// one open at a time (the parent owns `isOpen`), the panel height animates open and the
// answer then appears word by word. Question numbers use Georgia (an allowed exception).

// Answer copy drifts in word by word with a soft blur so opening feels fluid.
export const AnimatedAnswer = ({ text }: { text: string }) => (
  <motion.p
    initial="hidden"
    animate="visible"
    exit="hidden"
    variants={{ visible: { transition: { staggerChildren: 0.012, delayChildren: 0.08 } } }}
    className="text-[16px] font-light leading-[24px] text-white/80 sm:text-[18px] sm:leading-[26px]"
  >
    {text.split(" ").map((word, i) => (
      <motion.span
        key={i}
        variants={{
          hidden: { opacity: 0, y: 6, filter: "blur(4px)" },
          visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: EASE } },
        }}
        className="inline-block whitespace-pre"
      >
        {word}{" "}
      </motion.span>
    ))}
  </motion.p>
);

export const AccordionItem = ({
  question,
  answer,
  index,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) => {
  const panelId = `faq-panel-${index}`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      viewport={{ once: true, margin: "-40px" }}
      className="flex w-full flex-col"
    >
      <button
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="group flex w-full items-center gap-[18px] text-left"
      >
        <span
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          className="h-[38px] w-[21px] shrink-0 text-[38px] leading-[40px] text-white opacity-20 [text-box-edge:cap_alphabetic] [text-box-trim:trim-both]">
          {index + 1}
        </span>
        <span className="min-w-0 flex-1 text-[16px] font-semibold leading-[24px] text-white transition-opacity duration-300 group-hover:opacity-80 sm:text-[18px]">
          {question}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 0 : 180 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="relative size-[36px] shrink-0 overflow-hidden rounded-full bg-white/5 transition-colors duration-300 group-hover:bg-white/10"
        >
          <img
            src="/images/faq/faq-arrow-up.svg"
            alt=""
            className="absolute left-[calc(50%+0.44px)] top-[calc(50%+0.44px)] size-[21.073px] max-w-none -translate-x-1/2 -translate-y-1/2"
          />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pl-[36px] pt-[14px]">
              <AnimatedAnswer text={answer} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

