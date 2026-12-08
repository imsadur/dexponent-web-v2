"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Anuphan } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_MENU } from "../../lib/content";
import Letter3DButton from "../ui/Letter3DButton";
import RollLink from "../ui/RollLink";
import { BRAND } from "../../lib/brand";

// Wordmark font: one weight, not preloaded (the system fallback is visually close for 23px text).
const anuphan = Anuphan({ subsets: ["latin"], weight: ["500"], display: "swap", preload: false });

const EASE = [0.22, 1, 0.36, 1] as const;
const PILL_H = 68; // Figma: 18px padding + 32px row
const PAD_X = 24;
const GAP = 24;
const BUTTON = 32;
const OPEN_MAX_W = 700;
const SPRING = { type: "spring", stiffness: 190, damping: 26, mass: 0.9 } as const;
const isExternal = (href: string) => /^https?:\/\//.test(href);
const linkProps = (href: string) => (isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

// Floating pill nav (Figma 50:33). Tapping it grows the pill into a mega menu panel, in the
// spirit of nubo.framer.website: same dark surface, logo + close on top, link groups and a
// feature card inside, tagline and socials along the bottom.
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Measured geometry: the pill animates one box (width, height, radius) between these, so
  // open/close is a single continuous spring instead of a layout swap.
  const [dims, setDims] = useState<{ closedW: number; openW: number; bodyH: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const brand = brandRef.current;
      const body = bodyRef.current;
      if (!brand || !body) return;
      const openW = Math.min(OPEN_MAX_W, window.innerWidth - 32);
      body.style.width = `${openW}px`;
      setDims({
        closedW: Math.ceil(PAD_X * 2 + brand.offsetWidth + GAP + BUTTON),
        openW,
        bodyH: body.scrollHeight,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (bodyRef.current) ro.observe(bodyRef.current);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const close = () => setOpen(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      {/* Dim and blur the page while the menu is open. */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-40 bg-black/45"
            aria-hidden
          />
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 lg:top-[40px]">
        <motion.div
          ref={panelRef}
          initial={false}
          animate={
            dims
              ? {
                  width: open ? dims.openW : dims.closedW,
                  height: open ? Math.min(PILL_H + dims.bodyH, window.innerHeight - 32) : PILL_H,
                  borderRadius: open ? 24 : PILL_H / 2,
                }
              : undefined
          }
          transition={SPRING}
          style={{ height: PILL_H, borderRadius: PILL_H / 2 }}
          className={`${GeistSans.className} pointer-events-auto relative overflow-hidden bg-[#0d0f0f] text-white shadow-[0px_5px_8px_rgba(0,0,0,0.25)]`}
        >
          <div className="flex h-[68px] items-center justify-between gap-[24px] px-[24px]">
            <Link ref={brandRef} href="/" onClick={close} className="flex shrink-0 items-center gap-[4px]" aria-label="Dexponent home">
              <img src={BRAND.shimmer} alt="" className="size-[32px] shrink-0" />
              <span className={`${anuphan.className} text-[23px] font-medium leading-none text-white`}>Dexponent</span>
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="dex-mega-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative flex h-[32px] w-[32px] items-center justify-center"
            >
              <AnimatePresence initial={false} mode="wait">
                {open ? (
                  <motion.svg
                    key="close"
                    initial={{ opacity: 0, rotate: -90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.25 }}
                    width="22"
                    height="22"
                    viewBox="0 0 22 22"
                    fill="none"
                    aria-hidden
                  >
                    <path d="M3 3l16 16M19 3L3 19" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  </motion.svg>
                ) : (
                  <motion.img
                    key="menu"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    src="/images/hero/menu-icon.svg"
                    alt=""
                    className="h-[14px] w-[24px]"
                  />
                )}
              </AnimatePresence>
            </button>
          </div>

          <motion.div
            ref={bodyRef}
            id="dex-mega-menu"
            aria-hidden={!open}
            initial={false}
            animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
            transition={open ? { duration: 0.45, ease: EASE, delay: 0.12 } : { duration: 0.2, ease: EASE }}
            className={`absolute left-0 top-[68px] max-h-[calc(100svh-100px)] overflow-y-auto px-[24px] pb-[24px] pt-4 ${open ? "" : "pointer-events-none"}`}
            {...(!open ? { inert: true } : {})}
          >
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-[1fr_360px] sm:items-start">
                  {/* One column of links; each fades up 10px on open (staggered) and
                      rolls its letters + dims on hover, like nubo. */}
                  <ul className="flex flex-col">
                    {NAV_MENU.links.map((link, i) => (
                      <li key={link.label}>
                        {/* Fade + short rise, not clipped: the link stays inside its own row while
                            animating, so a click mid-animation still lands on it. */}
                        <motion.div
                          initial={false}
                          animate={open ? { y: 0, opacity: 1 } : { y: 10, opacity: 0 }}
                          transition={open ? { duration: 0.6, ease: EASE, delay: 0.16 + i * 0.045 } : { duration: 0.15 }}
                        >
                          <RollLink
                            text={link.label.toUpperCase()}
                            href={link.href}
                            {...linkProps(link.href)}
                            onClick={close}
                            className="block w-full py-[12px] text-[14px] leading-[1.2] text-white"
                          />
                        </motion.div>
                      </li>
                    ))}
                  </ul>

                  <motion.div
                    initial={false}
                    animate={open ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 14, scale: 0.98 }}
                    transition={open ? { duration: 0.55, ease: EASE, delay: 0.26 } : { duration: 0.15 }}
                    className="star-border rounded-[16px] p-px"
                  >
                    {/* Inner card; the 1px ring around it is the animated star border. */}
                    <div
                      style={{
                        background:
                          "radial-gradient(120% 90% at 80% 0%, rgba(61,196,134,0.35), transparent 60%), radial-gradient(90% 80% at 0% 100%, rgba(201,122,50,0.35), transparent 60%), #05070b",
                      }}
                      className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-[15px] p-5"
                    >
                    <div className="flex flex-col gap-2">
                      <p className="flex items-center gap-[6px] text-[12px] uppercase tracking-[0.08em] text-[#d03f05]">
                        <span className="live-dot text-[10px]" aria-hidden>●</span>
                        {NAV_MENU.feature.eyebrow}
                      </p>
                      <p className="text-[22px] font-medium leading-[28px]">{NAV_MENU.feature.title}</p>
                      <p className="text-[14px] font-light leading-[20px] text-white/70">{NAV_MENU.feature.body}</p>
                    </div>
                    <Letter3DButton
                      href={NAV_MENU.feature.cta.href}
                      text={NAV_MENU.feature.cta.text}
                      icon="/images/hero/arrow-up-right-ink.svg"
                      className="bg-[#3dc486] !flex-none self-start !gap-[6px] !px-[19px]"
                      textClassName="text-[#0d0f0f]"
                      sizeClassName="h-[35px] w-auto"
                      textSizeClassName="text-[13px]"
                      iconClassName="size-[19px]"
                    />
                    </div>
                  </motion.div>
                </div>

                <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[13px] uppercase text-white/50">{NAV_MENU.tagline}</p>
                  <ul className="flex items-center gap-5">
                    {NAV_MENU.social.map((s) => (
                      <li key={s.label}>
                        <a
                          href={s.href}
                          {...linkProps(s.href)}
                          aria-label={s.label}
                          className="block opacity-60 transition-opacity duration-300 hover:opacity-100 focus-visible:opacity-100"
                        >
                          <img src={s.icon} alt="" className="size-[18px]" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
