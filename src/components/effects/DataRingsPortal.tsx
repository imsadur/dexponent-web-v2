"use client";

// About hero backdrop: a "data portal". A teal-green glow with many concentric rings of dots and
// dashes around a central coin bearing the Dexponent mark. Every ring turns at its own speed and
// direction; a few bold mint arcs sweep around faster; thin full circles sit between them; dot
// density and brightness fall off with distance. The coin floats with a slow tilt and a lens-flare
// glint that twinkles on its rim.
// Rings: one WebGL2 fragment shader. Coin: HTML/CSS layered on top, centred on the same point.
// Desktop: portal centred on the right half (copy sits on the left). Narrow screens: the portal
// rises from the bottom edge, coin hidden. Renders only on screen in a visible tab; DPR ≤ 1.5;
// reduced motion draws one still frame; no WebGL2 → the coin and a CSS glow still show.

import React, { useEffect, useRef } from "react";
import { releaseWhenDetached } from "../../lib/webgl";
import { capDpr } from "../../lib/perf";
import { BRAND } from "../../lib/brand";

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec2 uC; uniform float uS; uniform float uT;
out vec4 o;
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
const float TAU = 6.2831853;
void main(){
  vec2 px = gl_FragCoord.xy - uC;
  float r = length(px) / uS;                 // in coin radii
  float a = atan(px.y, px.x);
  float aa = 1.2 / uS;                       // ~one pixel in these units

  // background: teal glow around the coin, dark green toward the edges
  vec3 edge = vec3(0.020, 0.105, 0.080), mid = vec3(0.055, 0.300, 0.225), core = vec3(0.30, 0.86, 0.68);
  vec3 col = mix(edge, mid, exp(-pow(max(r - 0.6, 0.0) / 3.2, 2.0)));
  col += core * 0.55 * exp(-pow(max(r - 1.0, 0.0) / 0.45, 1.6));     // bright halo hugging the coin
  col += core * 0.25 * exp(-max(r - 1.0, 0.0) * 0.55);

  vec3 dotC = vec3(0.36, 0.95, 0.74), arcC = vec3(0.56, 1.0, 0.86);
  float lum = 0.0;

  // concentric rings of dots / dashes
  float W = 0.085;
  float rr = (r - 1.12) / W;
  if (rr > 0.0 && r < 9.0) {
    float i = floor(rr), f = fract(rr);
    float kind = h1(i + 3.0);
    float sp = (h1(i + 11.0) - 0.5) * 0.30 / (1.0 + 0.08 * i);
    float n = floor(36.0 + i * 9.0 + h1(i + 5.0) * 20.0);
    float s = (a / TAU + 0.5 + uT * sp) * n;
    float cell = floor(s), loc = fract(s);
    float on = step(0.38 + 0.25 * h1(i + 7.0), h2(vec2(cell, i)));
    float arcLen = TAU * r / n;                 // cell length along the ring
    float fall = exp(-(r - 1.1) * 0.42) * 0.95 + 0.12;
    if (kind < 0.55) {
      // dots
      vec2 q = vec2((loc - 0.5) * arcLen, (f - 0.5) * W);
      float rad = 0.016 + 0.01 * h2(vec2(cell, i + 1.0));
      lum += on * smoothstep(rad + aa, rad - aa, length(q)) * fall;
    } else if (kind < 0.85) {
      // short dashes
      float dl = 0.5 * arcLen;
      vec2 q = vec2(abs(loc - 0.5) * arcLen - dl * 0.5, abs(f - 0.5) * W - 0.012);
      float d = length(max(q, 0.0));
      lum += on * smoothstep(aa, -aa, d - 0.004) * fall * 0.8;
    }
  }

  // thin full circles
  for (int k = 0; k < 5; k++) {
    float R = 1.24 + float(k) * 0.82 + 0.1 * h1(float(k) + 20.0);
    lum += 0.32 * smoothstep(aa * 1.2, 0.0, abs(r - R)) * exp(-(R - 1.2) * 0.25);
  }

  // bold arcs sweeping around
  float arcs = 0.0;
  for (int k = 0; k < 7; k++) {
    float fk = float(k);
    float R = 1.32 + fk * 0.55 + 0.2 * h1(fk + 40.0);
    float w = 0.022 + 0.022 * h1(fk + 50.0);
    float span = 0.10 + 0.16 * h1(fk + 60.0);
    float spd = (h1(fk + 70.0) - 0.5) * 0.5;
    float ang = fract(a / TAU + 0.5 - uT * spd - h1(fk + 80.0));
    float inArc = smoothstep(0.0, 0.01, ang) * smoothstep(span, span - 0.01, ang);
    float band = smoothstep(w + aa, w - aa, abs(r - R));
    arcs += inArc * band * (0.85 - fk * 0.07);
  }

  col += dotC * lum + arcC * arcs * 0.9;
  // vignette
  vec2 uv = gl_FragCoord.xy / uRes;
  col *= 0.55 + 0.45 * smoothstep(1.2, 0.3, length((uv - 0.5) * vec2(1.3, 1.6)));
  o = vec4(col, 1.0);
}`;

export default function DataRingsPortal({ className = "" }: { className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coinRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current, coin = coinRef.current;
    if (!box || !canvas || !coin) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = capDpr(1.5);

    // Portal centre + coin radius in CSS px, shared by the shader and the HTML coin.
    let cx = 0, cy = 0, cr = 100;
    const place = () => {
      const w = box.clientWidth, h = box.clientHeight;
      if (w >= 900) { cx = w * 0.72; cy = h * 0.5; cr = Math.min(h * 0.17, w * 0.1); coin.style.display = ""; }
      else { cx = w * 0.5; cy = h * 1.02; cr = Math.max(90, w * 0.26); coin.style.display = "none"; }
      coin.style.left = `${cx}px`; coin.style.top = `${cy}px`;
      coin.style.width = coin.style.height = `${cr * 1.9}px`;
    };

    let gl: WebGL2RenderingContext | null = null;
    try { gl = canvas.getContext("webgl2", { antialias: false, alpha: false }); } catch { gl = null; }
    let cleanupGL = () => {};
    let draw = (_t: number) => {};
    if (gl) {
      const compile = (type: number, src: string) => {
        const sh = gl!.createShader(type)!; gl!.shaderSource(sh, src); gl!.compileShader(sh);
        if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) { console.error("[DataRingsPortal]", gl!.getShaderInfoLog(sh)); return null; }
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, VS), fs = compile(gl.FRAGMENT_SHADER, FS);
      const prog = vs && fs ? gl.createProgram()! : null;
      if (prog && vs && fs) {
        gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          gl.useProgram(prog);
          const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
          const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
          const uRes = gl.getUniformLocation(prog, "uRes"), uC = gl.getUniformLocation(prog, "uC"), uS = gl.getUniformLocation(prog, "uS"), uT = gl.getUniformLocation(prog, "uT");
          draw = (t: number) => {
            const W = canvas.width, H = canvas.height;
            gl!.viewport(0, 0, W, H);
            gl!.uniform2f(uRes, W, H); gl!.uniform2f(uC, cx * dpr, H - cy * dpr); gl!.uniform1f(uS, cr * dpr); gl!.uniform1f(uT, t);
            gl!.drawArrays(gl!.TRIANGLES, 0, 3);
          };
          cleanupGL = () => { gl!.deleteBuffer(buf); gl!.deleteProgram(prog); gl!.deleteShader(vs); gl!.deleteShader(fs); releaseWhenDetached(canvas); };
        } else canvas.style.display = "none";
      } else canvas.style.display = "none";
    } else canvas.style.display = "none";

    const resize = () => {
      canvas.width = Math.max(1, Math.round(box.clientWidth * dpr)); canvas.height = Math.max(1, Math.round(box.clientHeight * dpr));
      place(); if (reduced) draw(8);
    };
    const ro = new ResizeObserver(resize); ro.observe(box); resize();
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(box);

    let raf = 0;
    const t0 = performance.now();
    if (!reduced) {
      const frame = (now: number) => { raf = requestAnimationFrame(frame); if (visible && !document.hidden) draw((now - t0) / 1000 + 8); };
      raf = requestAnimationFrame(frame);
    }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); cleanupGL(); };
  }, []);

  return (
    <div ref={boxRef} aria-hidden className={`pointer-events-none absolute inset-0 bg-[#05221a] ${className}`}>
      <canvas ref={canvasRef} className="block size-full" />
      {/* Coin with the Dexponent mark, centred on the portal */}
      <div ref={coinRef} className="dex-portal-coin absolute -translate-x-1/2 -translate-y-1/2 [perspective:900px]">
        <div className="dex-portal-coin-body relative size-full rounded-full">
          {/* bevelled rim */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: "conic-gradient(from 210deg, #0b1f1a, #3a6b5f 18%, #0e2621 36%, #1c3e36 55%, #6fb9a2 70%, #0d231e 86%, #0b1f1a)",
              boxShadow: "0 0 60px rgba(61,196,134,0.45), 0 0 140px rgba(61,196,134,0.25)",
            }}
          />
          {/* face */}
          <div
            className="absolute inset-[6%] rounded-full"
            style={{
              background: "radial-gradient(circle at 38% 30%, #1d3a33 0%, #102621 45%, #0a1b17 100%)",
              boxShadow: "inset 0 6px 18px rgba(255,255,255,0.06), inset 0 -10px 24px rgba(0,0,0,0.55)",
            }}
          />
          <div className="absolute inset-[11%] rounded-full border border-white/[0.06]" />
          <img src={BRAND.icon} alt="" className="absolute left-1/2 top-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_18px_rgba(61,196,134,0.55)]" />
          {/* lens-flare glint on the rim */}
          <div className="dex-portal-glint absolute right-[10%] top-[12%] size-[26%]">
            <div className="absolute left-1/2 top-1/2 size-[40%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white blur-[3px]" />
            <div className="absolute left-1/2 top-1/2 h-[6%] w-[260%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-white/90 to-transparent blur-[1px]" />
            <div className="absolute left-1/2 top-1/2 size-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(160,255,225,0.7),transparent_65%)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
