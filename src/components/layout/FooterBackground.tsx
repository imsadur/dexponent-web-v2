"use client";

import { useEffect, useRef, useState } from "react";

// Footer backdrop: the texture glides left → right once the footer comes into view,
// and resets when it leaves so the reveal replays on the next visit.
export default function FooterBackground() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
        else if (entry.intersectionRatio === 0) setInView(false);
      },
      { threshold: [0, 0.15] },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-0 select-none">
      <img
        src="/images/footer/footer-bg.webp"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-y-0 left-0 h-full w-[115%] max-w-none object-cover object-left opacity-90 will-change-transform motion-reduce:!translate-x-0 motion-reduce:!transition-none"
        style={{
          transform: `translate3d(${inView ? "0%" : "-13%"}, 0, 0)`,
          transition: inView
            ? "transform 3.2s cubic-bezier(0.22, 1, 0.36, 1)"
            : "transform 0s linear 0.3s",
        }}
      />
      <img
        src="/images/footer/footer-ellipse.svg"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute left-1/2 top-0 w-full min-w-[1440px] max-w-none -translate-x-1/2"
      />
    </div>
  );
}
