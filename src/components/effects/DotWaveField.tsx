"use client";

// Beta guide hero backdrop: a field of glowing green dots laid out on a floor that runs to a
// horizon, rolling in slow overlapping waves (WebGL points, one draw call). Dots on the crests
// are brighter and lighter green, distant rows fade into the dark. The pointer drops a ripple
// into the field where it hovers.
// Sized to its parent; renders only while on screen and the tab is visible; DPR ≤ 1.5;
// reduced motion draws one still frame; no WebGL renders nothing (the hero colour shows).
// Under the dots: a dark green backdrop (deep base, horizon haze, near-floor wash, vignette).
//
// variant "ripple" (Press release hero): the same field, but the waves are rings spreading out
// from a point on the horizon, like news going out.

import React, { useEffect, useRef } from "react";
import { releaseWhenDetached } from "../../lib/webgl";
import { capDpr } from "../../lib/perf";

const COLS = 170;
const ROWS = 90;

const VS = `
attribute vec2 a;              // grid position: x in [-1,1], depth in [0,1] (near → far)
uniform float uT, uAspect, uDpr, uOn, uRipple;
uniform vec2 uM;               // pointer on the floor (world x, world z)
varying float vH, vFog;
float h(vec2 p){
  float rolling = 0.55 * sin(p.x * 0.34 + uT * 0.7)
       + 0.42 * sin(p.y * 0.42 - uT * 0.55)
       + 0.28 * sin((p.x + p.y) * 0.23 + uT * 0.45)
       + 0.12 * sin(p.x * 1.1 - p.y * 0.8 + uT * 1.3);
  // Rings from a source far out on the floor, fading as they travel, plus a gentle swell.
  float d = distance(p, vec2(0.0, 22.0));
  float rings = 1.05 * sin(d * 0.62 - uT * 1.3) * exp(-d * 0.035)
              + 0.22 * sin(p.x * 0.3 + uT * 0.5) + 0.15 * sin(p.y * 0.5 - uT * 0.4);
  return mix(rolling, rings, uRipple);
}
void main(){
  float z = mix(2.2, 30.0, a.y * a.y);                 // rows bunch up toward the horizon
  float x = a.x * (z * 0.95 + 4.0) * max(uAspect, 1.0);
  vec2 p = vec2(x, z);
  float y = h(p);
  float d = distance(p, uM);
  y += uOn * 0.9 * exp(-d * d * 0.05) * sin(d * 1.6 - uT * 4.0);   // pointer ripple
  vH = y;
  vFog = 1.0 - smoothstep(10.0, 30.0, z);
  float f = 1.5;
  vec3 cam = vec3(x, y - 2.6, z);                      // eye 2.6 above the mean floor
  gl_Position = vec4(cam.x * f / uAspect, cam.y * f + 0.42 * z, 0.0, z);   // horizon in the upper part
  gl_PointSize = clamp(uDpr * 15.0 / z, 1.0, 4.5 * uDpr);
}`;

const FS = `
precision mediump float;
varying float vH, vFog;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float soft = smoothstep(0.5, 0.15, r);
  float crest = smoothstep(-0.6, 1.1, vH);
  vec3 deep  = vec3(0.04, 0.32, 0.19);
  vec3 brand = vec3(0.24, 0.77, 0.53);   // #3DC486
  vec3 lite  = vec3(0.70, 1.00, 0.84);
  vec3 col = mix(deep, brand, crest);
  col = mix(col, lite, smoothstep(0.85, 1.3, vH) * 0.6);
  gl_FragColor = vec4(col, soft * vFog * (0.35 + 0.65 * crest));
}`;

// Dark green backdrop under the dots (full-screen triangle, drawn first, no blending): deep
// green base, a soft haze along the horizon that breathes slowly, a lighter wash over the
// near floor, and darker corners.
const BG_VS = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
const BG_FS = `
precision mediump float;
varying vec2 vUv;
uniform float uT, uAspect;
void main(){
  vec2 q = vec2((vUv.x - 0.5) * uAspect, vUv.y);
  vec3 base  = vec3(0.012, 0.067, 0.040);              // #03110A
  vec3 haze  = vec3(0.030, 0.200, 0.115);              // horizon green
  vec3 floorC = vec3(0.020, 0.130, 0.075);             // near-floor wash
  float horizon = exp(-pow((vUv.y - 0.64) / 0.13, 2.0)) * (0.85 + 0.15 * sin(uT * 0.4));
  horizon *= exp(-pow(q.x / (0.9 * uAspect), 2.0));    // strongest in the middle
  float near = smoothstep(0.62, 0.0, vUv.y) * exp(-pow(q.x / (0.7 * uAspect), 2.0));
  vec3 col = base + haze * horizon * 0.9 + floorC * near * 0.7;
  float vig = smoothstep(1.25, 0.35, length(vec2((vUv.x - 0.5) * 1.6, (vUv.y - 0.55) * 1.4)));
  col *= 0.55 + 0.45 * vig;
  gl_FragColor = vec4(col, 1.0);
}`;

export default function DotWaveField({ className = "", variant = "waves" }: { className?: string; variant?: "waves" | "ripple" }) {
  const ripple = variant === "ripple" ? 1 : 0;
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current;
    if (!box || !canvas) return;
    let gl: WebGLRenderingContext | null = null;
    try { gl = canvas.getContext("webgl", { antialias: true, alpha: false, premultipliedAlpha: false }); } catch { gl = null; }
    if (!gl) { canvas.style.display = "none"; return; }

    const compile = (type: number, src: string) => {
      const sh = gl!.createShader(type)!; gl!.shaderSource(sh, src); gl!.compileShader(sh);
      if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) { console.error("[DotWaveField]", gl!.getShaderInfoLog(sh)); return null; }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VS), fs = compile(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) { canvas.style.display = "none"; return; }
    const prog = gl.createProgram()!; gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.style.display = "none"; return; }
    const bvs = compile(gl.VERTEX_SHADER, BG_VS), bfs = compile(gl.FRAGMENT_SHADER, BG_FS);
    if (!bvs || !bfs) { canvas.style.display = "none"; return; }
    const bg = gl.createProgram()!; gl.attachShader(bg, bvs); gl.attachShader(bg, bfs); gl.linkProgram(bg);
    if (!gl.getProgramParameter(bg, gl.LINK_STATUS)) { canvas.style.display = "none"; return; }
    const bgBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bgBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const bgLoc = gl.getAttribLocation(bg, "p");
    const bgT = gl.getUniformLocation(bg, "uT"), bgAspect = gl.getUniformLocation(bg, "uAspect");
    gl.useProgram(prog);

    const pts = new Float32Array(COLS * ROWS * 2);
    for (let r = 0, k = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { pts[k++] = (c / (COLS - 1)) * 2 - 1; pts[k++] = r / (ROWS - 1); }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    const U = (n: string) => gl!.getUniformLocation(prog, n);
    const uT = U("uT"), uAspect = U("uAspect"), uDpr = U("uDpr"), uOn = U("uOn"), uM = U("uM"), uRipple = U("uRipple");
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE); // additive glow for the dots

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = capDpr(1.5);
    let W = 1, H = 1;
    const draw = (t: number, mx: number, mz: number, on: number) => {
      const g = gl!;
      g.viewport(0, 0, W, H);
      // 1) dark green backdrop
      g.disable(g.BLEND); g.useProgram(bg);
      g.bindBuffer(g.ARRAY_BUFFER, bgBuf); g.enableVertexAttribArray(bgLoc); g.vertexAttribPointer(bgLoc, 2, g.FLOAT, false, 0, 0);
      g.uniform1f(bgT, t); g.uniform1f(bgAspect, W / H);
      g.drawArrays(g.TRIANGLES, 0, 3);
      // 2) dots, additive
      g.enable(g.BLEND); g.useProgram(prog);
      g.bindBuffer(g.ARRAY_BUFFER, buf); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      gl!.uniform1f(uT, t); gl!.uniform1f(uAspect, W / H); gl!.uniform1f(uDpr, dpr); gl!.uniform1f(uOn, on); gl!.uniform2f(uM, mx, mz); gl!.uniform1f(uRipple, ripple);
      gl!.drawArrays(gl!.POINTS, 0, COLS * ROWS);
    };

    // Pointer → a point on the floor: x across, rows nearer the bottom of the box are closer.
    let tx = 0, tz = 8, mx = 0, mz = 8, onT = 0, on = 0;
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      onT = inside ? 1 : 0;
      // Invert the shader's projection for a floor point at mean height (y = 0):
      // ndcY = 0.42 − 2.6·1.5 / z  and  ndcX = x·1.5 / (aspect·z).
      const ndcX = ((e.clientX - r.left) / r.width) * 2 - 1, ndcY = 1 - ((e.clientY - r.top) / r.height) * 2;
      tz = Math.min(30, Math.max(2.2, 3.9 / Math.max(0.13, 0.42 - ndcY)));
      tx = (ndcX * (r.width / r.height) * tz) / 1.5;
    };
    const onLeave = () => { onT = 0; };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    const resize = () => {
      W = Math.max(1, Math.round(box.clientWidth * dpr)); H = Math.max(1, Math.round(box.clientHeight * dpr));
      canvas.width = W; canvas.height = H;
      if (reduced) draw(12, 0, 8, 0);
    };
    const ro = new ResizeObserver(resize); ro.observe(box); resize();
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(box);

    let raf = 0;
    const t0 = performance.now();
    if (!reduced) {
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        mx += (tx - mx) * 0.07; mz += (tz - mz) * 0.07; on += (onT - on) * 0.04;
        draw((now - t0) / 1000 + 12, mx, mz, on);
      };
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); document.removeEventListener("pointerleave", onLeave);
      gl!.deleteBuffer(buf); gl!.deleteProgram(prog); gl!.deleteShader(vs); gl!.deleteShader(fs);
      gl!.deleteBuffer(bgBuf); gl!.deleteProgram(bg); gl!.deleteShader(bvs); gl!.deleteShader(bfs);
      releaseWhenDetached(canvas);
    };
  }, [ripple]);

  return (
    <div ref={boxRef} aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
