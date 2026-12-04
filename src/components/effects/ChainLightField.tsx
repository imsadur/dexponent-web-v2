"use client";

// Hero backdrops built from a brand-green light and glass hexagon "blocks". Two variants:
//
//   liquidity (LP page): the light hovers over a dark water surface (ripple rings spread from
//     it, a shimmering reflection runs down) while glass hex blocks rise slowly through the
//     scene and turn: capital flowing up.
//   network (Protocol page): the light hovers over a honeycomb lattice that runs to the
//     horizon. Lattice lines brighten under the light and around the cursor, pulses spread
//     out from under the light, and random cells light up (blocks confirming). A few glass hex
//     blocks float and bob above the lattice.
//
// Both: two WebGL2 passes (full-screen background shader, then instanced hex blocks drawn far
// → near with premultiplied blending). Blocks have a bevelled top face that catches the light,
// a bright rim, a cyan / violet fringe and a glint on the side facing the light, and now and
// then a face fills green.
// Interaction: the light glides to the pointer (stopping short of the copy column on the
// left); blocks shift with depth and move out of the cursor's way. Scrolling the hero away
// scatters and fades the blocks and dims the light (network: the horizon also rises).
// Portrait screens park the light top-right. Renders only on screen in a visible tab; DPR
// capped, fewer blocks on low-power devices; reduced motion draws one still frame.

import React, { useEffect, useRef } from "react";
import { releaseWhenDetached } from "../../lib/webgl";
import { capDpr, isLowPower } from "../../lib/perf";

export type ChainLightVariant = "liquidity" | "network";

const FULL_VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

// Shared head of both background shaders: uniforms, noise, the light.
const BG_HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uLight; uniform float uScroll;
uniform vec2 uMouse; uniform float uMouseOn;
out vec4 o;
const vec3 BRAND = vec3(0.239, 0.769, 0.525);   // #3DC486
const vec3 MINT  = vec3(0.780, 1.000, 0.900);
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 lightGlow(vec2 uv, float dim){
  vec2 d = uv - uLight; float r2 = dot(d, d);
  vec2 dh = d * vec2(0.65, 1.0);
  return BRAND * 0.20 * exp(-dot(dh, dh) * 2.6) * dim     // wide haze
       + BRAND * 0.30 * exp(-r2 * 20.0) * dim              // halo
       + MINT  * 0.85 * exp(-r2 * 380.0) * dim             // bloom
       + vec3(1.0) * 0.95 * exp(-r2 * 3000.0) * dim;       // core
}
vec3 finish(vec3 col){
  vec2 c = gl_FragCoord.xy / uRes - 0.5;
  col *= 1.0 - 0.9 * dot(c, c);                                   // vignette
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;    // dither
  return col;
}
`;

const WATER_FS = BG_HEAD + `
void main(){
  vec2 uv = gl_FragCoord.xy / uRes.y;
  float t = uTime, dim = 1.0 - 0.6 * uScroll;
  vec3 col = mix(vec3(0.008, 0.028, 0.020), vec3(0.016, 0.030, 0.034), gl_FragCoord.y / uRes.y);
  col += lightGlow(uv, dim);
  vec2 d = uv - uLight;
  float below = uLight.y - uv.y;
  if (below > 0.0) {
    vec2 q = vec2(d.x, below * 3.4);
    float rr = length(q);
    float w = sin(rr * 72.0 - t * 2.1 + noise(uv * 5.0 + t * 0.15) * 2.2);
    col += BRAND * 0.16 * smoothstep(0.55, 1.0, w) * exp(-rr * 3.6) * smoothstep(0.0, 0.03, below) * dim;
    float streak = exp(-d.x * d.x * 800.0 / (1.0 + below * 10.0)) * exp(-below * 6.5);
    float shimmer = 0.5 + 0.5 * sin(below * 150.0 - t * 3.2 + noise(vec2(uv.x * 38.0, t * 0.8)) * 3.0);
    col += MINT * 0.32 * streak * shimmer * dim;
  }
  col += BRAND * 0.05 * exp(-below * below * 300.0) * exp(-d.x * d.x * 6.0) * dim;   // horizon sheen
  o = vec4(finish(col), 1.0);
}`;

const LATTICE_FS = BG_HEAD + `
void main(){
  vec2 uv = gl_FragCoord.xy / uRes.y;
  float aspect = uRes.x / uRes.y, cx = aspect * 0.5;
  float t = uTime, dim = 1.0 - 0.6 * uScroll;
  float horizon = 0.40 + uScroll * 0.14;
  vec3 col = mix(vec3(0.006, 0.022, 0.016), vec3(0.014, 0.026, 0.032), gl_FragCoord.y / uRes.y);
  col += lightGlow(uv, dim);

  float below = horizon - uv.y;
  if (below > 0.0) {
    // Ground plane seen from a low camera: depth grows towards the horizon.
    const float camH = 0.09;
    float z = camH / below;
    vec2 g = vec2((uv.x - cx) * z, z);
    vec2 hp = (g + vec2(0.0, t * 0.12)) * 3.6;            // slow drift towards the horizon
    // Hex tiling: nearest of two offset grids gives the cell centre.
    const vec2 R = vec2(1.0, 1.7320508);
    vec2 a = mod(hp, R) - R * 0.5, b = mod(hp - R * 0.5, R) - R * 0.5;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b;
    vec2 id = hp - gv;
    vec2 ap = abs(gv);
    float e = 0.5 - max(dot(ap, normalize(R)), ap.x);     // 0 on the cell edge
    float line = 1.0 - smoothstep(0.0, fwidth(e) * 1.2 + 0.012, e);
    float fog = exp(-z * 0.14) * smoothstep(0.0, 0.06, below);   // fades before lines alias at the horizon

    vec2 fp = (uv - vec2(uLight.x, horizon - 0.06)) * vec2(1.0, 3.2);
    float illum = exp(-dot(fp, fp) * 7.0);                   // pool of light on the ground
    vec2 g0 = vec2((uLight.x - cx) * (camH / 0.06), camH / 0.06);
    float pd = length(g - g0);
    float pulse = smoothstep(0.82, 1.0, sin(pd * 2.4 - t * 2.4)) * exp(-pd * 0.22);  // rings spreading out
    float h = hash(id + floor(t * 0.35 + hash(id) * 3.0));
    float confirm = smoothstep(0.965, 1.0, h);               // a cell confirming
    vec2 mp = (uv - uMouse) * vec2(1.0, 2.5);
    float mo = exp(-dot(mp, mp) * 30.0) * uMouseOn;          // cursor over the lattice

    col += BRAND * line * (0.10 + 1.3 * illum + 0.6 * pulse + 0.9 * mo) * fog * dim;
    col += BRAND * 0.22 * confirm * smoothstep(0.0, 0.25, e) * fog * dim;
    col += MINT * 0.10 * illum * fog * dim;
  }
  col += BRAND * 0.10 * exp(-pow((uv.y - horizon) * 40.0, 2.0)) * exp(-pow(uv.x - uLight.x, 2.0) * 1.5) * dim;
  o = vec4(finish(col), 1.0);
}`;

const BLOCK_VS = `#version 300 es
in vec2 aCorner; in vec2 aPos; in float aZ; in float aR; in float aPhase;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uMouseOn;
uniform vec2 uParallax; uniform float uScroll; uniform vec2 uLight; uniform float uRise;
out vec2 vUv; out float vZ; out float vLit; out float vFade; out vec2 vToLight; out float vRot; out float vPhase;

void main(){
  float aspect = uRes.x / uRes.y;
  float t = uTime;
  vec2 p = vec2(aPos.x * aspect, 0.0);
  // liquidity: rise and wrap; network: float in place and bob.
  p.y = uRise > 0.5 ? fract(aPos.y + t * 0.005 * (0.35 + aZ)) * 1.3 - 0.15 : aPos.y + sin(t * 0.35 + aPhase) * 0.012;
  p.x += sin(t * 0.25 + aPhase) * 0.012 * (0.5 + aZ);
  p += uParallax * 0.05 * aZ;
  vec2 dm = p - uMouse;
  p += normalize(dm + 1e-4) * exp(-dot(dm, dm) * 26.0) * uMouseOn * 0.07 * (0.4 + aZ);
  p.y += uScroll * (0.2 + 0.55 * aZ);
  p += (p - uLight) * uScroll * 0.4 * aZ;

  float r = aR * (0.4 + 0.6 * aZ) * (1.0 + uScroll * 0.35 * aZ);
  vec2 pos = p + aCorner * r;
  gl_Position = vec4(pos.x / aspect * 2.0 - 1.0, pos.y * 2.0 - 1.0, 0.0, 1.0);

  vUv = aCorner; vZ = aZ; vPhase = aPhase;
  vRot = aPhase + t * 0.12 * (fract(aPhase * 7.13) > 0.5 ? 1.0 : -1.0);
  vec2 tl = uLight - p;
  vLit = exp(-dot(tl, tl) * 4.5);
  vToLight = normalize(tl + 1e-4);
  vFade = 1.0 - uScroll * 0.85;
}`;

const BLOCK_FS = `#version 300 es
precision highp float;
in vec2 vUv; in float vZ; in float vLit; in float vFade; in vec2 vToLight; in float vRot; in float vPhase;
uniform float uTime;
out vec4 o;

// Signed distance to a hexagon with inradius r (negative inside).
float sdHex(vec2 p, float r){
  const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
  p = abs(p);
  p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
  p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
  return length(p) * sign(p.y);
}

void main(){
  float c = cos(vRot), s = sin(vRot);
  mat2 R = mat2(c, -s, s, c);
  vec2 p = R * vUv;
  float d = sdHex(p, 0.76);                 // block outline (corners reach ~0.88 of the quad)
  float aa = fwidth(d);
  if (d > aa) discard;
  float cover = 1.0 - smoothstep(-aa, aa, d);
  float face = sdHex(p, 0.54);              // top face; the ring between is the bevel
  float onBevel = step(0.0, face) * cover;
  float onFace = (1.0 - step(0.0, face)) * cover;

  vec2 tl = R * vToLight;
  float facing = dot(normalize(p + 1e-4), tl) * 0.5 + 0.5;
  float lit = 0.22 + 1.7 * vLit;
  float rim = exp(-pow(d * 16.0, 2.0));
  float faceEdge = exp(-pow(face * 22.0, 2.0));
  float confirm = smoothstep(0.93, 1.0, sin(uTime * 0.55 + vPhase * 5.0));

  vec3 brand = vec3(0.239, 0.769, 0.525), mint = vec3(0.780, 1.000, 0.900);
  vec3 cyan = vec3(0.330, 0.860, 0.950), violet = vec3(0.620, 0.500, 1.000);
  vec3 col = brand * 0.05 * cover;
  col += brand * onBevel * (0.04 + 0.28 * pow(facing, 2.0)) * lit;              // bevel catches the light
  col += brand * rim * 0.55 * lit + mint * faceEdge * 0.25 * lit;
  col += (cyan * exp(-pow((d + 0.03) * 20.0, 2.0)) + violet * 0.7 * exp(-pow((d + 0.08) * 20.0, 2.0))) * pow(facing, 2.0) * 0.35 * lit;
  col += mint * pow(facing, 18.0) * rim * 1.3 * lit;                            // glint on the lit corner
  col += brand * confirm * onFace * 0.4;                                         // block confirming
  float alpha = cover * 0.14 + rim * 0.5 + onBevel * 0.08 + confirm * onFace * 0.25;

  float k = mix(0.3, 1.0, vZ) * vFade;
  o = vec4(col * k, min(1.0, alpha) * k);   // premultiplied
}`;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Block layout per variant, seeded so it is the same on every load; sorted far → near.
//   liquidity: most blocks cluster around `cluster`, the rest scatter with a lean to the right.
//   network: fewer, larger blocks floating above the horizon, right of the copy.
function makeBlocks(count: number, seed: number, cluster: [number, number], variant: ChainLightVariant) {
  const r = rng(seed);
  const gauss = () => (r() + r() + r() - 1.5) / 1.5;
  const blocks = Array.from({ length: count }, (_, i) => {
    let x: number, y: number, size: number;
    if (variant === "network") {
      x = 0.42 + r() * 0.58;
      y = 0.52 + Math.pow(r(), 0.8) * 0.46;
      size = 0.012 + Math.pow(r(), 2) * 0.045;
    } else {
      const clustered = i < count * 0.6;
      x = clustered ? cluster[0] + gauss() * 0.22 : 0.15 + Math.pow(r(), 0.7) * 0.9;
      y = clustered ? cluster[1] + gauss() * 0.3 : r();
      size = 0.01 + Math.pow(r(), 2.5) * 0.05;
    }
    return { x, y, z: Math.pow(r(), 1.3), size, phase: r() * Math.PI * 2 };
  });
  blocks.sort((a, b) => a.z - b.z);
  const data = new Float32Array(count * 5);
  blocks.forEach((b, i) => data.set([b.x, b.y, b.z, b.size, b.phase], i * 5));
  return data;
}

const DEFAULTS: Record<ChainLightVariant, { seed: number; rest: [number, number]; cluster: [number, number]; count: number; minY: number }> = {
  liquidity: { seed: 7, rest: [0.7, 0.46], cluster: [0.78, 0.68], count: 110, minY: 0.12 },
  network: { seed: 21, rest: [0.68, 0.62], cluster: [0.8, 0.75], count: 42, minY: 0.56 },
};

export default function ChainLightField({
  variant = "liquidity",
  className = "",
  minLightX = 0.48,
}: {
  variant?: ChainLightVariant;
  className?: string;
  minLightX?: number; // leftmost the light may follow the pointer, 0..1 of the box width
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current;
    if (!box || !canvas) return;
    const cfg = DEFAULTS[variant];
    let gl: WebGL2RenderingContext | null = null;
    try { gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: true }); } catch { gl = null; }
    if (!gl) { canvas.style.display = "none"; return; }
    const g = gl;

    const shaders: WebGLShader[] = [];
    const compile = (type: number, src: string) => {
      const sh = g.createShader(type)!; g.shaderSource(sh, src); g.compileShader(sh);
      if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) { console.error("[ChainLightField]", g.getShaderInfoLog(sh)); return null; }
      shaders.push(sh);
      return sh;
    };
    const link = (vsSrc: string, fsSrc: string) => {
      const vs = compile(g.VERTEX_SHADER, vsSrc), fs = compile(g.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const prog = g.createProgram()!; g.attachShader(prog, vs); g.attachShader(prog, fs); g.linkProgram(prog);
      if (!g.getProgramParameter(prog, g.LINK_STATUS)) { console.error("[ChainLightField]", g.getProgramInfoLog(prog)); return null; }
      return prog;
    };
    const bgProg = link(FULL_VS, variant === "network" ? LATTICE_FS : WATER_FS);
    const blockProg = link(BLOCK_VS, BLOCK_FS);
    if (!bgProg || !blockProg) { canvas.style.display = "none"; return; }

    const bgVao = g.createVertexArray()!; g.bindVertexArray(bgVao);
    const bgBuf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, bgBuf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const pLoc = g.getAttribLocation(bgProg, "p"); g.enableVertexAttribArray(pLoc); g.vertexAttribPointer(pLoc, 2, g.FLOAT, false, 0, 0);

    const count = isLowPower() ? Math.round(cfg.count / 2) : cfg.count;
    const blockVao = g.createVertexArray()!; g.bindVertexArray(blockVao);
    const quadBuf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, quadBuf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), g.STATIC_DRAW);
    const cLoc = g.getAttribLocation(blockProg, "aCorner"); g.enableVertexAttribArray(cLoc); g.vertexAttribPointer(cLoc, 2, g.FLOAT, false, 0, 0);
    const instBuf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, instBuf);
    g.bufferData(g.ARRAY_BUFFER, makeBlocks(count, cfg.seed, cfg.cluster, variant), g.STATIC_DRAW);
    const attr = (name: string, size: number, offset: number) => {
      const loc = g.getAttribLocation(blockProg, name);
      g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, size, g.FLOAT, false, 20, offset); g.vertexAttribDivisor(loc, 1);
    };
    attr("aPos", 2, 0); attr("aZ", 1, 8); attr("aR", 1, 12); attr("aPhase", 1, 16);
    g.bindVertexArray(null);

    const U = (prog: WebGLProgram, names: string[]) => Object.fromEntries(names.map((n) => [n, g.getUniformLocation(prog, n)]));
    const bgU = U(bgProg, ["uRes", "uTime", "uLight", "uScroll", "uMouse", "uMouseOn"]);
    const blU = U(blockProg, ["uRes", "uTime", "uMouse", "uMouseOn", "uParallax", "uScroll", "uLight", "uRise"]);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = capDpr(1.5);
    let W = 1, H = 1, aspect = 1;

    // Inputs in "height = 1" units, y up; smoothed every frame.
    const s = { tx: 0, ty: 0, mx: 0, my: 0, onT: 0, on: 0, lx: 0, ly: 0, px: 0, py: 0, scrollT: 0, scroll: 0 };
    const restAt = (): [number, number] => (aspect < 1 ? [0.8 * aspect, 0.88] : [cfg.rest[0] * aspect, cfg.rest[1]]);

    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      s.onT = inside && e.pointerType !== "touch" ? 1 : 0;
      s.tx = (e.clientX - r.left) / r.height; s.ty = (r.bottom - e.clientY) / r.height;
    };
    const onLeave = () => { s.onT = 0; };
    const onScroll = () => {
      const r = box.getBoundingClientRect();
      s.scrollT = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height * 0.85)));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const draw = (t: number) => {
      g.viewport(0, 0, W, H);
      g.disable(g.BLEND);
      g.useProgram(bgProg); g.bindVertexArray(bgVao);
      g.uniform2f(bgU.uRes, W, H); g.uniform1f(bgU.uTime, t);
      g.uniform2f(bgU.uLight, s.lx, s.ly); g.uniform1f(bgU.uScroll, s.scroll);
      g.uniform2f(bgU.uMouse, s.mx, s.my); g.uniform1f(bgU.uMouseOn, s.on);
      g.drawArrays(g.TRIANGLES, 0, 3);

      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      g.useProgram(blockProg); g.bindVertexArray(blockVao);
      g.uniform2f(blU.uRes, W, H); g.uniform1f(blU.uTime, t);
      g.uniform2f(blU.uMouse, s.mx, s.my); g.uniform1f(blU.uMouseOn, s.on);
      g.uniform2f(blU.uParallax, s.px, s.py); g.uniform1f(blU.uScroll, s.scroll);
      g.uniform2f(blU.uLight, s.lx, s.ly); g.uniform1f(blU.uRise, variant === "liquidity" ? 1 : 0);
      g.drawArraysInstanced(g.TRIANGLES, 0, 6, count);
      g.bindVertexArray(null);
    };

    const step = (t: number) => {
      const [restX, restY] = restAt();
      const following = s.onT > 0.5;
      // Follow the pointer, but stay right of the copy column and (network) above the horizon.
      const goX = following ? Math.max(minLightX * aspect, Math.min(aspect - 0.06, s.tx)) : restX + Math.sin(t * 0.13) * 0.08 * aspect;
      const goY = following ? Math.min(0.92, Math.max(cfg.minY, s.ty)) : restY + Math.sin(t * 0.21 + 1.3) * 0.05;
      s.lx += (goX - s.lx) * 0.045; s.ly += (goY - s.ly) * 0.045;
      s.mx += (s.tx - s.mx) * 0.1; s.my += (s.ty - s.my) * 0.1;
      s.on += (s.onT - s.on) * 0.06;
      const ptx = following ? (s.tx / aspect - 0.5) * 2 : 0, pty = following ? (s.ty - 0.5) * 2 : 0;
      s.px += (ptx - s.px) * 0.05; s.py += (pty - s.py) * 0.05;
      s.scroll += (s.scrollT - s.scroll) * 0.1;
    };

    const resize = () => {
      W = Math.max(1, Math.round(box.clientWidth * dpr)); H = Math.max(1, Math.round(box.clientHeight * dpr));
      canvas.width = W; canvas.height = H; aspect = W / H;
      if (reduced) { [s.lx, s.ly] = restAt(); draw(24); }
    };
    const ro = new ResizeObserver(resize); ro.observe(box); resize();
    [s.lx, s.ly] = restAt();
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(box);

    let raf = 0;
    const t0 = performance.now();
    if (!reduced) {
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        const t = (now - t0) / 1000 + 24;
        step(t);
        draw(t);
      };
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      g.deleteBuffer(bgBuf); g.deleteBuffer(quadBuf); g.deleteBuffer(instBuf);
      g.deleteVertexArray(bgVao); g.deleteVertexArray(blockVao);
      g.deleteProgram(bgProg); g.deleteProgram(blockProg); shaders.forEach((sh) => g.deleteShader(sh));
      releaseWhenDetached(canvas);
    };
  }, [variant, minLightX]);

  return (
    <div ref={boxRef} aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
