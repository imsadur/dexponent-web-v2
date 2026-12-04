"use client";

// Contact hero backdrop: an onchain "globe" scene in brand green, drawn with canvas 2D.
//  - Dotted globe: the land dots from src/content/world-dots.json wrapped onto a sphere,
//    spinning slowly; front dots bright, back dots faint, soft rim glow.
//  - Network shell: nodes spread evenly on a larger sphere, each linked to its nearest
//    neighbours, turning the other way; small pulses travel along the links.
//  - Floating blocks: wireframe and solid cubes around the globe, tumbling and bobbing, each
//    with a glowing core.
//  - The pointer tilts the whole scene a little (parallax).
// Sized to its parent; renders only while on screen and the tab is visible; DPR capped at 1.5;
// reduced motion draws one still frame.

import React, { useEffect, useRef } from "react";
import MAP from "../../content/world-dots.json";
import { capDpr } from "../../lib/perf";

const { step: STEP, lon0: LON0, lat0: LAT0, dots: DOTS } = MAP as { step: number; lon0: number; lat0: number; dots: number[] };
const D2R = Math.PI / 180;

// Unit vectors for every land dot.
const LAND: Float32Array = (() => {
  const n = DOTS.length / 3;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const c = DOTS[i * 3], r = DOTS[i * 3 + 1];
    const lon = (LON0 + (c + 0.5 + (r % 2) * 0.5) * STEP) * D2R;
    const lat = (LAT0 - r * STEP) * D2R;
    out[i * 3] = Math.cos(lat) * Math.sin(lon);
    out[i * 3 + 1] = Math.sin(lat);
    out[i * 3 + 2] = Math.cos(lat) * Math.cos(lon);
  }
  return out;
})();

// Network nodes: Fibonacci sphere, edges to the 3 nearest neighbours.
const NODES = (() => {
  const n = 28, pts: [number, number, number][] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), th = g * i;
    pts.push([Math.cos(th) * rr, y, Math.sin(th) * rr]);
  }
  const edges = new Set<string>();
  pts.forEach((p, i) => {
    pts
      .map((q, j) => ({ j, d: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ j }) => edges.add(i < j ? `${i}-${j}` : `${j}-${i}`));
  });
  return { pts, edges: [...edges].map((e) => e.split("-").map(Number) as [number, number]) };
})();

// Floating blocks: position as a fraction of the box, size as a fraction of the globe radius.
const CUBES = [
  { x: 0.16, y: 0.3, s: 0.13, solid: true, d: 1.0, sp: 0.5 },
  { x: 0.1, y: 0.7, s: 0.2, solid: false, d: 1.3, sp: 0.35 },
  { x: 0.27, y: 0.86, s: 0.08, solid: true, d: 0.7, sp: 0.8 },
  { x: 0.31, y: 0.16, s: 0.1, solid: false, d: 0.6, sp: 0.6 },
  { x: 0.43, y: 0.08, s: 0.07, solid: false, d: 0.5, sp: 0.7 },
  { x: 0.63, y: 0.12, s: 0.08, solid: true, d: 0.6, sp: 0.9 },
  { x: 0.8, y: 0.2, s: 0.17, solid: false, d: 1.1, sp: 0.4 },
  { x: 0.9, y: 0.45, s: 0.14, solid: true, d: 1.2, sp: 0.45 },
  { x: 0.84, y: 0.74, s: 0.16, solid: false, d: 1.0, sp: 0.5 },
  { x: 0.66, y: 0.9, s: 0.12, solid: true, d: 0.9, sp: 0.55 },
  { x: 0.4, y: 0.92, s: 0.06, solid: false, d: 0.5, sp: 0.9 },
];
const CUBE_V = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
];
const CUBE_E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
const CUBE_F = [
  { v: [0, 1, 2, 3], n: [0, 0, -1] }, { v: [5, 4, 7, 6], n: [0, 0, 1] },
  { v: [4, 0, 3, 7], n: [-1, 0, 0] }, { v: [1, 5, 6, 2], n: [1, 0, 0] },
  { v: [3, 2, 6, 7], n: [0, 1, 0] }, { v: [4, 5, 1, 0], n: [0, -1, 0] },
];

type V3 = [number, number, number];
// Rotate around Y by a, then around X by b.
const rot = (x: number, y: number, z: number, ca: number, sa: number, cb: number, sb: number): V3 => {
  const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
  return [x1, y * cb - z1 * sb, y * sb + z1 * cb];
};

export default function CryptoGlobe({
  className = "",
  side = "center",
}: {
  className?: string;
  side?: "center" | "right"; // right: globe sits large on the right half (copy on the left), from lg up
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!box || !canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      const r = box.getBoundingClientRect();
      dpr = capDpr(1.5);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (reduce) draw(40);
    };

    // Pointer parallax (eased).
    let px = 0, py = 0, tx = 0, ty = 0;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const glow = (x: number, y: number, r: number, a: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(190,255,225,${a})`);
      g.addColorStop(0.3, `rgba(61,196,134,${a * 0.55})`);
      g.addColorStop(1, "rgba(61,196,134,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    function draw(t: number) {
      px += (tx - px) * 0.04;
      py += (ty - py) * 0.04;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);
      const narrow = w < 640;
      const right = side === "right" && w >= 1024;
      const R = right ? Math.min(w * 0.25, h * 0.4) : Math.min(w * (narrow ? 0.42 : 0.24), h * 0.36);
      const cx = (right ? w * 0.72 : w / 2) + px * 10, cy = h * 0.52 + py * 8;
      // blocks: spread over the right half when the globe is on the right
      const bx = (fx: number) => (right ? 0.44 + fx * 0.56 : fx);

      // Light from above + halo behind the globe
      const top = ctx!.createRadialGradient(w / 2, -h * 0.1, 0, w / 2, -h * 0.1, h * 0.9);
      top.addColorStop(0, "rgba(61,196,134,0.22)");
      top.addColorStop(1, "rgba(61,196,134,0)");
      ctx!.fillStyle = top;
      ctx!.fillRect(0, 0, w, h);
      const halo = ctx!.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.6);
      halo.addColorStop(0, "rgba(20,90,58,0.45)");
      halo.addColorStop(0.6, "rgba(10,50,32,0.18)");
      halo.addColorStop(1, "rgba(5,7,11,0)");
      ctx!.fillStyle = halo;
      ctx!.beginPath();
      ctx!.arc(cx, cy, R * 1.6, 0, Math.PI * 2);
      ctx!.fill();

      // Globe dots
      const a = t * 0.12 + px * 0.25, b = -0.32 + py * 0.12;
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const n = LAND.length / 3;
      const ds = Math.max(1, R / 150);
      for (let i = 0; i < n; i++) {
        const [x, y, z] = rot(LAND[i * 3], LAND[i * 3 + 1], LAND[i * 3 + 2], ca, sa, cb, sb);
        const sx = cx + x * R, sy = cy - y * R;
        if (z < 0) {
          ctx!.fillStyle = "rgba(61,196,134,0.07)";
          ctx!.fillRect(sx - ds * 0.5, sy - ds * 0.5, ds, ds);
        } else {
          const k = 0.25 + 0.75 * z;
          ctx!.fillStyle = `rgba(${Math.round(61 + 120 * z * z)},${Math.round(196 + 50 * z)},${Math.round(134 + 80 * z * z)},${0.2 + 0.7 * k})`;
          const s = ds * (0.9 + 0.8 * z);
          ctx!.fillRect(sx - s / 2, sy - s / 2, s, s);
        }
      }
      // Rim
      ctx!.strokeStyle = "rgba(110,231,183,0.18)";
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.arc(cx, cy, R, 0, Math.PI * 2);
      ctx!.stroke();

      // Network shell
      const a2 = -t * 0.07 + px * 0.35, b2 = 0.35 + py * 0.15;
      const ca2 = Math.cos(a2), sa2 = Math.sin(a2), cb2 = Math.cos(b2), sb2 = Math.sin(b2);
      const SR = R * 1.28;
      const P = NODES.pts.map(([x, y, z]) => rot(x, y, z, ca2, sa2, cb2, sb2));
      ctx!.lineWidth = 1;
      NODES.edges.forEach(([i, j], k) => {
        const p = P[i], q = P[j];
        const dz = (p[2] + q[2]) / 2;
        ctx!.strokeStyle = `rgba(110,231,183,${0.06 + 0.22 * (dz + 1) / 2})`;
        ctx!.beginPath();
        ctx!.moveTo(cx + p[0] * SR, cy - p[1] * SR);
        ctx!.lineTo(cx + q[0] * SR, cy - q[1] * SR);
        ctx!.stroke();
        // pulse on a few edges
        if (!reduce && k % 4 === 0) {
          const u = ((t * 0.3 + k * 0.137) % 1 + 1) % 1;
          const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
          if (dz > -0.2) glow(cx + x * SR, cy - y * SR, 6, 0.5 * (dz + 1) / 2);
        }
      });
      P.forEach((p) => {
        const k = (p[2] + 1) / 2;
        const x = cx + p[0] * SR, y = cy - p[1] * SR;
        if (k > 0.45) glow(x, y, 8 + 6 * k, 0.35 * k);
        ctx!.fillStyle = `rgba(200,255,230,${0.2 + 0.7 * k})`;
        ctx!.beginPath();
        ctx!.arc(x, y, 1.2 + 1.4 * k, 0, Math.PI * 2);
        ctx!.fill();
      });

      // Floating blocks
      CUBES.forEach((c, i) => {
        if (narrow && i % 2) return;
        const s = c.s * R * 0.55;
        const x = bx(c.x) * w - px * 18 * c.d, y = c.y * h - py * 14 * c.d + Math.sin(t * 0.6 * c.sp + i) * 8 * c.d;
        const ra = t * 0.35 * c.sp + i, rb = t * 0.22 * c.sp + i * 0.7;
        const cra = Math.cos(ra), sra = Math.sin(ra), crb = Math.cos(rb), srb = Math.sin(rb);
        const V = CUBE_V.map(([vx, vy, vz]) => rot(vx, vy, vz, cra, sra, crb, srb));
        const pt = (v: V3) => [x + v[0] * s, y - v[1] * s] as const;
        glow(x, y, s * (c.solid ? 3 : 2.4), c.solid ? 0.32 : 0.4);
        if (c.solid) {
          CUBE_F.forEach((f) => {
            const nz = rot(f.n[0], f.n[1], f.n[2], cra, sra, crb, srb);
            if (nz[2] <= 0) return;
            const l = 0.35 + 0.65 * nz[2];
            ctx!.fillStyle = `rgba(${Math.round(20 + 60 * l)},${Math.round(110 + 110 * l)},${Math.round(70 + 90 * l)},0.88)`;
            ctx!.beginPath();
            f.v.forEach((vi, m) => {
              const [qx, qy] = pt(V[vi]);
              if (m) ctx!.lineTo(qx, qy);
              else ctx!.moveTo(qx, qy);
            });
            ctx!.closePath();
            ctx!.fill();
          });
        } else {
          ctx!.strokeStyle = "rgba(110,231,183,0.55)";
          ctx!.lineWidth = 1;
          ctx!.beginPath();
          CUBE_E.forEach(([p0, p1]) => {
            const [x0, y0] = pt(V[p0]);
            const [x1, y1] = pt(V[p1]);
            ctx!.moveTo(x0, y0);
            ctx!.lineTo(x1, y1);
          });
          ctx!.stroke();
        }
        glow(x, y, Math.max(3, s * 0.45), 0.9);
      });
    }

    let raf = 0, running = false, visible = false;
    const t0 = performance.now();
    const loop = (now: number) => {
      draw((now - t0) / 1000);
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
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !document.hidden) start();
      else stop();
    });
    io.observe(box);
    const onVis = () => (document.hidden ? stop() : visible && start());
    document.addEventListener("visibilitychange", onVis);
    if (!reduce) window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
    };
  }, [side]);

  return (
    <div
      ref={boxRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className}`}
      // light-to-dark green wash behind the scene, brightest around the globe
      style={{
        background:
          side === "right"
            ? "radial-gradient(55% 75% at 72% 45%, rgba(61,196,134,0.34) 0%, rgba(18,86,56,0.38) 35%, rgba(6,32,22,0.6) 65%, rgba(5,7,11,0) 100%), linear-gradient(120deg, #05100b 0%, #0a2a1c 55%, #0d3a26 100%)"
            : "radial-gradient(60% 70% at 50% 45%, rgba(61,196,134,0.3) 0%, rgba(18,86,56,0.3) 40%, rgba(5,7,11,0) 100%), linear-gradient(180deg, #0a2a1c 0%, #05100b 100%)",
      }}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
