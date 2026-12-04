"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { PRESS_RELEASE, type PressPost } from "../../lib/content";
import { RollText } from "../../components/ui/RollLink";
import { SectionHeader } from "../../components/ui/SectionHeading";
import { DotWaveField } from "../../components/effects/lazy";
import { EASE, GEIST_HEADING, PageHero, PillTabs, Section } from "../../components/page/PagePrimitives";

// Same language as the DTF guide / Beta pages: centred hero over a live backdrop, SectionHeader
// title block, #161719 borderless cards (lighter than the #0D0F0F page). Every post sits in one
// uniform grid; cards share one height (title clamped to 2 lines, excerpt to 3, both with
// reserved space) so rows line up (DESIGN.md §8b).

const sortedPosts = [...PRESS_RELEASE.posts].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
const CATEGORIES = ["All", ...Array.from(new Set(PRESS_RELEASE.posts.map((p) => p.category)))];

// Cards rise and sharpen in, staggered; on hover the card lightens and lifts, the image zooms
// and the "Read article" label letter-rolls (DESIGN.md §6, .roll-trigger).
const reveal = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)" },
};

function PostCard({ post, index }: { post: PressPost; index: number }) {
  return (
    <motion.a
      href={post.href}
      target="_blank"
      rel="noopener noreferrer"
      layout
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
      variants={reveal}
      transition={{ duration: 0.55, delay: Math.min(index, 8) * 0.06, ease: EASE }}
      whileHover="hover"
      className="roll-trigger group flex h-full flex-col rounded-[16px] bg-[#161719] p-3 transition-[background-color,transform] duration-500 hover:-translate-y-1 hover:bg-[#1a1c1e]"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-[10px]">
        <motion.div variants={{ hover: { scale: 1.06 } }} transition={{ duration: 0.6, ease: EASE }} className="absolute inset-0">
          <Image
            src={`/images/press/${post.id}.jpg`}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f0f]/50 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-[#0d0f0f]/70 px-3 py-1 text-[12px] uppercase tracking-[0.08em] text-white backdrop-blur">
          {post.category}
        </span>
      </div>

      <div className="mt-6 flex flex-1 flex-col px-3 pb-3 sm:mt-7">
        <h3
          className={`${GEIST_HEADING} line-clamp-2 min-h-[60px] text-[22px] font-medium leading-[30px] text-white sm:min-h-[64px] sm:text-[24px] sm:leading-[32px]`}
        >
          {post.title}
        </h3>
        <p className="mt-3 line-clamp-3 min-h-[78px] text-[16px] font-light leading-[26px] text-white/70">{post.excerpt}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <span className="text-[14px] tabular-nums text-white/50">
            {post.readTime} <span className="mx-1.5">•</span> {post.date}
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[14px] uppercase text-[#3dc486]">
            <RollText text="Read article" />
            <img
              src="/images/hero/arrow-up-right-ink.svg"
              alt=""
              className="size-[18px] rounded-full bg-[#3dc486] p-[3px] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </motion.a>
  );
}

export default function PressReleaseContent() {
  const [filter, setFilter] = useState(0);
  const category = CATEGORIES[filter];
  const posts = useMemo(() => (category === "All" ? sortedPosts : sortedPosts.filter((p) => p.category === category)), [category]);

  const [before, after] = PRESS_RELEASE.notice.split(PRESS_RELEASE.noticeLinkText);

  return (
    <>
      <PageHero
        backdrop={<DotWaveField variant="ripple" />}
        eyebrow={PRESS_RELEASE.eyebrow}
        titleLines={["News and insights on", "Dexponent strategies"]}
      >
        <p className="max-w-[720px] text-[18px] font-light leading-[26px] text-white/80 sm:text-[22px] sm:leading-[30px]">
          {before}
          <a href="/beta" className="text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white">
            {PRESS_RELEASE.noticeLinkText}
          </a>
          {after}
        </p>
      </PageHero>

      <Section>
        <SectionHeader
          mark={false}
          eyebrow={PRESS_RELEASE.list.eyebrow}
          headingLines={PRESS_RELEASE.list.headingLines}
          aside={PRESS_RELEASE.list.aside}
          cta={<PillTabs items={CATEGORIES} active={filter} onChange={setFilter} />}
        />

        <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {posts.map((post, i) => (
              <PostCard key={post.id} post={post} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>

        {posts.length === 0 && <p className="py-12 text-center text-[16px] text-white/50">No posts in this category yet.</p>}
      </Section>
    </>
  );
}
