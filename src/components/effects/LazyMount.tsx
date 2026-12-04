"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Mounts its children only while their container is near the viewport.
//
// Every decorative scene on the site owns a canvas (most of them a WebGL context). Mounting them
// all at page load compiled every shader in one long task and kept up to nine GPU contexts alive
// at once, which made slow phones and laptops stutter and lets iOS Safari drop contexts. This
// wrapper:
//   - observes the *parent* element (scenes are absolutely positioned inside it, so no wrapper
//     element is added and the layout is untouched; the marker span is `hidden`),
//   - mounts the children once the parent comes within `mountMargin` of the viewport,
//   - unmounts them again once the parent is further than `unmountMargin` away, which releases
//     the scene's GPU context (see lib/webgl.ts) until the reader scrolls back.
export default function LazyMount({
  children,
  placeholder = null,
  mountMargin = "30% 0px",
  unmountMargin = "160% 0px",
}: {
  children: ReactNode;
  placeholder?: ReactNode;
  mountMargin?: string;
  unmountMargin?: string;
}) {
  const markerRef = useRef<HTMLSpanElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const target = markerRef.current?.parentElement;
    if (!target) return;
    if (typeof IntersectionObserver === "undefined") {
      setMounted(true);
      return;
    }
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMounted(true);
      },
      { rootMargin: mountMargin },
    );
    const far = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) setMounted(false);
      },
      { rootMargin: unmountMargin },
    );
    near.observe(target);
    far.observe(target);
    return () => {
      near.disconnect();
      far.disconnect();
    };
  }, [mountMargin, unmountMargin]);

  return (
    <>
      {mounted ? children : placeholder}
      <span ref={markerRef} hidden />
    </>
  );
}
