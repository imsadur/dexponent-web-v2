"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { BRAND } from "../../lib/brand";

// Static footer wordmark: the "DEXPONENT" outline at the same size, weight, spacing and
// gradient stroke as the v1 liquid version, without the WebGL texture fill or flow effect.
// Letters are measured once (and on resize) so the glyph ink spans the container width exactly,
// then drawn as plain SVG text. No canvas, no GPU, no per-frame work.
// With `markHref`, the shimmer logo mark sits in front of the word as one lockup: the mark's ink
// is exactly the cap height and the row (mark + gap + word) still spans the container width.

const WORD = "DEXPONENT";
const FONT_WEIGHT = 800;
const LETTER_SPACING_EM = 0.1;
const STROKE_PX = 2;
const PAD_PX = STROKE_PX + 1;

// Ink box of the mark inside the 96×96 shimmer artwork.
const MARK_ART = 96;
const MARK_INK = { x: 18.1, y: 10, w: 59.7, h: 76 };
const MARK_GAP = 0.28; // gap between mark and word, in cap heights

type Layout = {
  width: number;
  height: number;
  fontSize: number;
  xs: number[];
  baseline: number;
  mark: { size: number; left: number; top: number } | null;
};

function measureLayout(width: number, withMark: boolean): Layout | null {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx || width <= 0) return null;
  const family = GeistSans.style.fontFamily;
  const ref = 100;
  ctx.font = `${FONT_WEIGHT} ${ref}px ${family}`;

  const chars = Array.from(WORD);
  const metrics = chars.map((c) => ctx.measureText(c));
  const spacing = LETTER_SPACING_EM * ref;
  let x = 0;
  const refXs: number[] = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let ascent = 0;
  let descent = 0;
  metrics.forEach((m, i) => {
    refXs.push(x);
    minX = Math.min(minX, x - m.actualBoundingBoxLeft);
    maxX = Math.max(maxX, x + m.actualBoundingBoxRight);
    ascent = Math.max(ascent, m.actualBoundingBoxAscent);
    descent = Math.max(descent, m.actualBoundingBoxDescent);
    x += m.width + (i < chars.length - 1 ? spacing : 0);
  });

  // Word ink width w and cap height h = w * ratio; the mark adds (inkW/inkH + gap) * h in front.
  const ratio = ascent / (maxX - minX);
  const lead = withMark ? (MARK_INK.w / MARK_INK.h + MARK_GAP) * ratio : 0;
  const scale = (width - PAD_PX * 2) / ((maxX - minX) * (1 + lead));
  const capH = ascent * scale;
  const offset = withMark ? (MARK_INK.w / MARK_INK.h + MARK_GAP) * capH : 0;
  const markSize = (capH * MARK_ART) / MARK_INK.h;
  return {
    width,
    height: Math.ceil((ascent + descent) * scale + PAD_PX * 2),
    fontSize: ref * scale,
    xs: refXs.map((rx) => PAD_PX + offset + (rx - minX) * scale),
    baseline: PAD_PX + capH,
    mark: withMark
      ? { size: markSize, left: PAD_PX - (MARK_INK.x / MARK_ART) * markSize, top: PAD_PX - (MARK_INK.y / MARK_ART) * markSize }
      : null,
  };
}

export default function FooterWordmark({ markHref }: { markHref?: string }) {
  const withMark = !!markHref;
  const ref = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const update = () => {
      if (!cancelled) setLayout(measureLayout(el.clientWidth, withMark));
    };
    const ro = new ResizeObserver(update);
    ro.observe(el);
    // Re-measure once the web font is in, so metrics match the real glyphs.
    document.fonts?.ready.then(update, update);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [withMark]);

  return (
    <div
      ref={ref}
      className="relative w-full select-none"
      style={layout ? { height: layout.height } : { aspectRatio: "1392 / 170" }}
    >
      {layout?.mark && markHref && (
        <Link
          href={markHref}
          aria-label="Dexponent home"
          className="absolute"
          style={{ left: layout.mark.left, top: layout.mark.top, width: layout.mark.size, height: layout.mark.size }}
        >
          <img src={BRAND.shimmer} alt="" className="block size-full max-w-none" />
        </Link>
      )}
      {layout && (
        <svg width={layout.width} height={layout.height} viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label="Dexponent" className="block">
          <defs>
            {/* Outline: deep green #092518 at the ends, #3DC486 in the middle (as in v1). */}
            <linearGradient id="footer-wordmark-stroke" x1="0" y1="0" x2={layout.width} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#092518" />
              <stop offset="0.5" stopColor="#3DC486" />
              <stop offset="1" stopColor="#092518" />
            </linearGradient>
          </defs>
          <g
            fill="none"
            stroke="url(#footer-wordmark-stroke)"
            strokeWidth={STROKE_PX}
            strokeLinejoin="round"
            style={{ fontFamily: GeistSans.style.fontFamily, fontWeight: FONT_WEIGHT, fontSize: layout.fontSize }}
          >
            {Array.from(WORD).map((c, i) => (
              <text key={i} x={layout.xs[i]} y={layout.baseline}>
                {c}
              </text>
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}
