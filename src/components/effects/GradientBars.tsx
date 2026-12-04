"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

// Port of 21st.dev "Gradient bars Background" (waleedkibhen/gradient-bars-background):
// equal-width bars with a bottom-up gradient, heights in a U curve (100% at the edges, 30%
// in the middle), each pulsing between its height and 70% of it, staggered 0.1s per bar.
// Changes: the bar count follows the container width so each bar stays ~BAR_W px wide, and
// bars overlap by 1px so fractional widths never show hairline seams.

// One bar per 100px, then +30% and another +20% bars.
const BAR_W = 100 / 1.3 / 1.2;

// Same curve as the original calculateHeight(): 30..100 (%).
const barHeight = (index: number, total: number) => {
  const position = index / (total - 1);
  const distance = Math.abs(position - 0.5);
  const curve = Math.pow(distance * 2, 1.2);
  return 30 + (100 - 30) * curve;
};

export default function GradientBars({
  gradientFrom = "#8B5CF6",
  gradientTo = "transparent",
  animationDuration = 2,
}: {
  gradientFrom?: string;
  gradientTo?: string;
  animationDuration?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [numBars, setNumBars] = useState(14);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const update = () => setNumBars(Math.max(5, Math.round(root.clientWidth / BAR_W)));
    const observer = new ResizeObserver(update);
    observer.observe(root);
    update();
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <style>{`
        @keyframes pulseBar {
          0% { transform: scaleY(var(--initial-scale)); }
          100% { transform: scaleY(calc(var(--initial-scale) * 0.7)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .gradient-bar { animation: none !important; }
        }
      `}</style>
      <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          className="flex h-full"
          style={{ width: "100%", transform: "translateZ(0)", backfaceVisibility: "hidden", WebkitFontSmoothing: "antialiased" }}
        >
          {Array.from({ length: numBars }, (_, i) => {
            const height = barHeight(i, numBars);
            return (
              <div
                key={i}
                className="gradient-bar"
                style={
                  {
                    flex: `1 0 calc(100% / ${numBars} + 1px)`,
                    maxWidth: `calc(100% / ${numBars} + 1px)`,
                    // 1px overlap hides sub-pixel seams between fractional-width bars.
                    marginRight: i === numBars - 1 ? 0 : -1,
                    height: "100%",
                    background: `linear-gradient(to top, ${gradientFrom}, ${gradientTo})`,
                    transform: `scaleY(${height / 100})`,
                    transformOrigin: "bottom",
                    transition: "transform 0.5s ease-in-out",
                    animation: `pulseBar ${animationDuration}s ease-in-out infinite alternate`,
                    animationDelay: `${i * 0.1}s`,
                    outline: "1px solid rgba(0, 0, 0, 0)",
                    boxSizing: "border-box",
                    "--initial-scale": height / 100,
                  } as CSSProperties
                }
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
