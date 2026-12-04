"use client";

// Dotted world map for About › Our presence. Land is a hex-offset dot grid (src/content/world-dots.json,
// generated once from Natural Earth 1:50m via world-atlas; each dot carries the region it falls in).
// Only the countries we operate in are lit in brand green; everything else is a faint grey dot.
//
// Animation (canvas 2D, one rAF loop):
//  - entrance: dots rise in on a left-to-right sweep, then the lit countries fade up to green,
//    then arcs draw between the offices (USA → UK → UAE → India → Singapore → Japan);
//  - idle: lit dots twinkle, each office pulses a ring, a light travels along every arc;
//  - `active` (hovered office, from the legend or the map) brightens that country and dims the rest.
// Pauses off screen / hidden tab. Reduced motion draws one finished frame.

import React, { useEffect, useRef, useState } from "react";
import MAP from "../../content/world-dots.json";
import { capDpr } from "../../lib/perf";

export type PresenceOffice = { name: string; city: string; lon: number; lat: number };

const GREEN = [61, 196, 134] as const;
const { step: STEP, lon0: LON0, lat0: LAT0, cols: COLS, rows: ROWS, dots: DOTS } = MAP as {
  step: number;
  lon0: number;
  lat0: number;
  cols: number;
  rows: number;
  dots: number[];
};

// Map space: one cell = 1 unit, so the canvas aspect is COLS:ROWS.
const project = (lon: number, lat: number) => ({ x: (lon - LON0) / STEP, y: (LAT0 - lat) / STEP + 0.5 });
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

export default function WorldPresenceMap({
  offices,
  active,
  onActiveChange,
  className = "",
}: {
  offices: PresenceOffice[]; // order = region index in world-dots.json (1-based) and arc order
  active: number | null; // 0-based office index
  onActiveChange?: (i: number | null) => void;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  const [started, setStarted] = useState(false);
  const [entered, setEntered] = useState(false); // label entrance stagger only runs once
  useEffect(() => {
    if (!started) return;
    const id = window.setTimeout(() => setEntered(true), 2600);
    return () => window.clearTimeout(id);
  }, [started]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pts = offices.map((o) => project(o.lon, o.lat));
    // Per-dot entrance delay: sweep by column plus a little hash jitter.
    const n = DOTS.length / 3;
    const delay = new Float32Array(n);
    const phase = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const c = DOTS[i * 3];
      const h = Math.sin(i * 12.9898) * 43758.5453;
      const j = h - Math.floor(h);
      delay[i] = (c / COLS) * 0.9 + j * 0.25;
      phase[i] = j * Math.PI * 2;
    }

    let w = 0, h = 0, unit = 1, dpr = 1;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      dpr = capDpr(2);
      w = r.width;
      h = r.height;
      unit = w / COLS;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // Arc between two offices: quadratic curve lifted toward the top of the map.
    const arcPoint = (a: { x: number; y: number }, b: { x: number; y: number }, t: number) => {
      const dx = b.x - a.x, dy = b.y - a.y;
      const lift = Math.min(18, Math.hypot(dx, dy) * 0.32);
      const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 - lift;
      const u = 1 - t;
      return { x: u * u * a.x + 2 * u * t * cx + t * t * b.x, y: u * u * a.y + 2 * u * t * cy + t * t * b.y };
    };

    let t0 = 0;
    let raf = 0;
    let running = false;
    let visible = false;

    const draw = (time: number) => {
      const t = reduce ? 99 : (time - t0) / 1000; // seconds since entrance began
      const act = activeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const r0 = unit * 0.3;

      // Land dots
      for (let i = 0; i < n; i++) {
        const c = DOTS[i * 3], row = DOTS[i * 3 + 1], hl = DOTS[i * 3 + 2];
        const p = easeOut((t - delay[i]) / 0.6);
        if (p <= 0) continue;
        const x = (c + 0.5 + (row % 2) * 0.5) * unit;
        const y = (row + 0.5) * unit + (1 - p) * unit * 0.8;
        if (hl) {
          const lit = easeOut((t - 1.1 - delay[i] * 0.3) / 0.8);
          const on = act === null || act === hl - 1;
          const tw = 0.78 + 0.22 * Math.sin(t * 1.6 + phase[i]);
          const a = p * (0.16 + lit * ((on ? 0.95 : 0.35) * tw - 0.16));
          ctx.fillStyle = `rgba(${GREEN[0]},${GREEN[1]},${GREEN[2]},${a})`;
          const rr = r0 * (1 + lit * (act === hl - 1 ? 0.45 : 0.18));
          ctx.beginPath();
          ctx.arc(x, y, rr, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255,255,255,${0.13 * p * (act === null ? 1 : 0.7)})`;
          ctx.fillRect(x - r0 * 0.8, y - r0 * 0.8, r0 * 1.6, r0 * 1.6);
        }
      }

      // Arcs between offices, drawn in sequence, then a light runs along each one.
      const arcStart = 1.9;
      ctx.lineCap = "round";
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const prog = easeOut((t - arcStart - k * 0.22) / 0.9);
        if (prog <= 0) continue;
        const touches = act === null || act === k || act === k + 1;
        ctx.strokeStyle = `rgba(${GREEN[0]},${GREEN[1]},${GREEN[2]},${touches ? 0.42 : 0.12})`;
        ctx.lineWidth = Math.max(1, unit * 0.12);
        ctx.setLineDash([unit * 0.45, unit * 0.45]);
        ctx.lineDashOffset = -t * unit * 1.2;
        ctx.beginPath();
        for (let s = 0; s <= 40; s++) {
          const q = arcPoint(a, b, (s / 40) * prog);
          if (s === 0) ctx.moveTo(q.x * unit, q.y * unit);
          else ctx.lineTo(q.x * unit, q.y * unit);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        if (prog >= 1 && !reduce) {
          const lt = ((t * 0.35 + k * 0.37) % 1 + 1) % 1;
          const q = arcPoint(a, b, lt);
          const g = ctx.createRadialGradient(q.x * unit, q.y * unit, 0, q.x * unit, q.y * unit, unit * 1.6);
          g.addColorStop(0, `rgba(220,255,236,${touches ? 0.95 : 0.3})`);
          g.addColorStop(0.35, `rgba(${GREEN[0]},${GREEN[1]},${GREEN[2]},${touches ? 0.5 : 0.15})`);
          g.addColorStop(1, "rgba(61,196,134,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(q.x * unit, q.y * unit, unit * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Office markers: pulse ring + core.
      pts.forEach((pt, k) => {
        const appear = easeOut((t - 1.5 - k * 0.12) / 0.6);
        if (appear <= 0) return;
        const x = pt.x * unit, y = pt.y * unit;
        const on = act === null || act === k;
        const pulse = reduce ? 0.5 : ((t * 0.55 + k * 0.17) % 1 + 1) % 1;
        ctx.strokeStyle = `rgba(${GREEN[0]},${GREEN[1]},${GREEN[2]},${(1 - pulse) * 0.7 * appear * (on ? 1 : 0.35)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(x, y, unit * (0.6 + pulse * (act === k ? 3.6 : 2.6)), 0, Math.PI * 2);
        ctx.stroke();
        const glow = ctx.createRadialGradient(x, y, 0, x, y, unit * 1.4);
        glow.addColorStop(0, `rgba(${GREEN[0]},${GREEN[1]},${GREEN[2]},${0.55 * appear * (on ? 1 : 0.4)})`);
        glow.addColorStop(1, "rgba(61,196,134,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, unit * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = on ? "#eafff3" : "rgba(234,255,243,0.5)";
        ctx.beginPath();
        ctx.arc(x, y, Math.max(2, unit * (act === k ? 0.5 : 0.36)) * appear, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const loop = (time: number) => {
      draw(time);
      raf = running ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          if (!t0) {
            t0 = performance.now();
            setStarted(true);
          }
          if (reduce) draw(0);
          else if (!document.hidden) start();
        } else stop();
      },
      { threshold: 0.2 }
    );
    io.observe(wrap);
    const onVis = () => (document.hidden ? stop() : visible && start());
    document.addEventListener("visibilitychange", onVis);
    // Reduced motion: repaint when the active office changes.
    const redraw = reduce ? window.setInterval(() => visible && draw(0), 150) : 0;

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (redraw) window.clearInterval(redraw);
    };
  }, [offices]);

  // Pointer → nearest office within ~4 cells.
  const onMove = (e: React.PointerEvent) => {
    if (!onActiveChange || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const u = r.width / COLS;
    const mx = (e.clientX - r.left) / u, my = (e.clientY - r.top) / u;
    let best: number | null = null, bd = 4;
    offices.forEach((o, i) => {
      const p = project(o.lon, o.lat);
      const d = Math.hypot(p.x - mx, p.y - my);
      if (d < bd) (bd = d), (best = i);
    });
    if (best !== active) onActiveChange(best);
  };

  return (
    <div
      ref={wrapRef}
      className={`relative w-full ${className}`}
      style={{ aspectRatio: `${COLS} / ${ROWS}` }}
      onPointerMove={onMove}
      onPointerLeave={() => onActiveChange?.(null)}
      role="img"
      aria-label={`World map highlighting ${offices.map((o) => o.name).join(", ")}`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {/* Office labels (HTML for crisp type); appear with their markers. */}
      {offices.map((o, i) => {
        const p = project(o.lon, o.lat);
        const left = (p.x / COLS) * 100, top = (p.y / ROWS) * 100;
        const on = active === null || active === i;
        return (
          <span
            key={o.name}
            aria-hidden
            className="pointer-events-none absolute hidden whitespace-nowrap text-[11px] sm:block uppercase leading-none tracking-[0.06em] transition-[opacity,color,transform] duration-500 sm:text-[12px]"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              transform: `translate(${left > 80 ? "-110%" : "10px"}, ${i % 2 ? "8px" : "-22px"})`,
              opacity: started ? (on ? 1 : 0.3) : 0,
              color: active === i ? "#3dc486" : "rgba(255,255,255,0.75)",
              transitionDelay: started && !entered ? `${1.6 + i * 0.12}s` : "0s",
            }}
          >
            {o.name}
          </span>
        );
      })}
    </div>
  );
}
