"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { FOOTER } from "../../lib/content";
import FooterWordmark from "./FooterWordmark";
import FooterBackground from "./FooterBackground";
import RollLink from "../ui/RollLink";

// Same entrance language as the How it works steps and FAQ rows.
const VIEWPORT = { once: true, margin: "-40px" } as const;

const isExternal = (href: string) => /^https?:\/\//.test(href);
const externalProps = (href: string) =>
  isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};

const COLUMNS = [
  { title: "Product", links: FOOTER.links.product },
  { title: "Learn", links: FOOTER.links.learn },
  { title: "Company", links: FOOTER.links.company },
  { title: "Community", links: FOOTER.links.community },
];

const Footer = () => {
  // Reveal footer: it sits sticky at the bottom under the page. When it's taller than the
  // viewport (phones, short laptops) a plain `bottom: 0` would hide its top forever, so the
  // sticky offset goes negative by the overflow: the reveal shows the top first, then the
  // rest scrolls into view normally.
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [stickyBottom, setStickyBottom] = useState(0);
  const pathname = usePathname();

  // The section above the footer (nudge banner) is transparent, so the pinned footer shows
  // through it. Only its background should: the content fades in with the reveal progress
  // (share of the footer no longer covered by <main>), so the wordmark and links never peek
  // out around the banner.
  useEffect(() => {
    const footer = footerRef.current;
    const content = contentRef.current;
    const main = document.querySelector("main");
    if (!footer || !content || !main) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const f = footer.getBoundingClientRect();
      const coveredTo = Math.max(main.getBoundingClientRect().bottom, f.top);
      const progress = Math.min(1, Math.max(0, (f.bottom - coveredTo) / f.height));
      content.style.opacity = String(Math.min(1, Math.max(0, (progress - 0.12) / 0.38)));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const update = () => setStickyBottom(Math.min(0, window.innerHeight - footer.offsetHeight));
    const observer = new ResizeObserver(update);
    observer.observe(footer);
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      style={{ bottom: stickyBottom }}
      className={`${GeistSans.className} sticky z-0 overflow-hidden bg-[#0d0f0f] font-light`}
    >
      <FooterBackground />

      <div ref={contentRef} className="page-container relative pb-10 pt-20 lg:pb-[60px] lg:pt-[120px]">
        <FooterWordmark markHref={FOOTER.homeHref} />

        <div className="mt-10 flex max-w-[800px] lg:mt-[58px] flex-col items-start gap-3">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="max-w-full text-sm font-light leading-6 text-white/80"
          >
            {FOOTER.riskDisclaimer}
            <Link
              href={FOOTER.riskDisclaimerHref}
              className="underline decoration-from-font underline-offset-2 transition-colors duration-300 hover:text-white"
            >
              {FOOTER.riskDisclaimerLink}
            </Link>
          </motion.p>
        </div>

        <div className="mt-[60px] grid grid-cols-2 gap-x-10 gap-y-10 text-white sm:grid-cols-4 lg:flex lg:flex-row lg:justify-between">
          {COLUMNS.map((column, col) => (
            <div key={column.title} className="flex flex-col items-start gap-0">
              <motion.p
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.5, delay: col * 0.08 }}
                className="text-xs uppercase leading-[34px] text-white/50"
              >
                {column.title}
              </motion.p>
              <ul className="text-sm uppercase leading-[34px] text-white/80">
                {column.links.map((link, i) => (
                  <motion.li
                    key={link.label}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={VIEWPORT}
                    transition={{ duration: 0.5, delay: col * 0.08 + (i + 1) * 0.06 }}
                  >
                    <RollLink text={link.label} href={link.href} className="!opacity-100 transition-colors duration-300 hover:text-white" {...externalProps(link.href)} />
                  </motion.li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-[30px] flex flex-col gap-[30px]"
        >
          <div className="h-px w-full bg-white/10" />
          <div className="flex flex-col gap-4 text-xs font-light text-white sm:flex-row sm:items-center sm:justify-between">
            <p className="opacity-80">{FOOTER.copyright}</p>
            <div className="flex items-center gap-4 opacity-80">
              {FOOTER.legalLinks.map((link) => (
                <RollLink key={link.label} text={link.label} href={link.href} {...externalProps(link.href)} />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
