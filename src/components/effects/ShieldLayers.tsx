"use client";

// About › "What we're building" visual: the Figma "Neon Glass Security Stack" artwork
// (public/images/about/security-stack.webp, 929×1024, cropped to the Figma frame) brought to
// life by one WebGL1 shader. The artwork shows three glass plates on a bright green field:
// top = Transparent (blockchain cubes + check shield), middle = Non-custodial (wallet + key),
// bottom = Audited (Hacken "H" shield), on a glowing base.
//  - each plate floats gently on its own phase (a smooth vertical offset per plate band, the
//    base stays put), and the pointer adds a little depth parallax;
//  - rings ripple out across each plate in perspective;
//  - a soft light sweep glides diagonally over the glass, the highlights breathe, sparks rise;
//  - `active` (0 = Transparent/top, 1 = Non-custodial/middle, 2 = Audited/bottom) lights that
//    plate and lets the other two settle back toward the field colour.
// The artwork is drawn at 70% of the card-covering size (ART_SCALE), centred, and fades into
// the card at its edges; its field colour (#01F976) is the card colour.
// Renders only while on screen and the tab is visible; DPR capped at 1.75; reduced motion draws
// one still frame; no WebGL → onFail (the caller shows the static image).

import React, { useEffect, useRef } from "react";
import { releaseWhenDetached } from "../../lib/webgl";
import { capDpr } from "../../lib/perf";

import { PROTECTION_LAYERS_IMG } from "./sceneConfig";

const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

// Image-space constants (px, y from the top of the artwork)
const FS = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform vec3 uLvl;
uniform sampler2D uImg;

const vec2 IMG = vec2(929.0, 1024.0);
const vec2 FOCUS = vec2(464.5, 512.0);
// plate centres: top, middle, bottom
const vec2 C0 = vec2(456.0, 305.0);
const vec2 C1 = vec2(456.0, 500.0);
const vec2 C2 = vec2(456.0, 690.0);
const vec3 BG = vec3(0.004, 0.976, 0.463); // #01F976, the artwork's field
const vec3 MINT = vec3(0.78, 1.0, 0.9);
const float ART_SCALE = 0.7; // artwork size inside the card (1.0 = covers it)

float hash(float n){ return fract(sin(n) * 43758.5453); }

float ripple(vec2 ip, vec2 c, float t, float ph){
  float d = length((ip - c) / vec2(1.0, 0.36));
  float r = mod(t * 70.0 + ph, 380.0);
  return exp(-pow((d - r) / 2.4, 2.0)) * smoothstep(380.0, 200.0, r) * smoothstep(30.0, 80.0, r);
}

void main(){
  float t = uTime;
  // cover the card, then draw the stack at 70% of that, centred on the card field
  float k = max(uRes.x / IMG.x, uRes.y / IMG.y) * 1.02 * ART_SCALE;
  vec2 frag = gl_FragCoord.xy - 0.5 * uRes;
  vec2 ip = FOCUS + vec2(frag.x, -frag.y) / k;

  // plate bands (top band includes the shield and cubes above it; the base below stays put)
  float w0 = 1.0 - smoothstep(392.0, 440.0, ip.y);
  float w1 = smoothstep(392.0, 440.0, ip.y) * (1.0 - smoothstep(586.0, 630.0, ip.y));
  float w2 = smoothstep(586.0, 630.0, ip.y) * (1.0 - smoothstep(768.0, 808.0, ip.y));
  float plates = w0 + w1 + w2;

  // float + parallax (nearer, lower plates move more with the pointer)
  float off = w0 * sin(t * 0.9) * 6.0 + w1 * sin(t * 0.9 + 2.1) * 5.0 + w2 * sin(t * 0.9 + 4.2) * 4.0;
  vec2 par = uMouse * (3.0 + 7.0 * (w0 * 0.5 + w1 * 0.75 + w2 + (1.0 - plates) * 0.3));
  vec2 sp = ip - vec2(par.x, off + par.y);
  vec3 col = texture2D(uImg, clamp(sp / IMG, vec2(0.0005), vec2(0.9995))).rgb;
  // beyond the artwork: fade into the flat field instead of smearing its edge pixels
  vec2 inside = smoothstep(vec2(0.0), vec2(70.0), sp) * smoothstep(IMG, IMG - vec2(70.0), sp);
  col = mix(BG, col, inside.x * inside.y);

  // masks: anything that is not the flat field; bright glass highlights (the field has ~no red)
  float obj = smoothstep(0.05, 0.22, length(col - BG));
  float hi = smoothstep(0.28, 0.8, col.r);

  // highlighted plate: brighter glass + soft glow; the other plates ease back toward the field
  float lv = uLvl.x * w0 + uLvl.y * w1 + uLvl.z * w2;
  float any = uLvl.x + uLvl.y + uLvl.z;
  col = mix(col, BG, 0.28 * max(any - lv, 0.0) * plates * obj);
  col += vec3(0.45, 0.3, 0.4) * hi * lv * 0.55;
  vec2 cc = uLvl.x * C0 + uLvl.y * C1 + uLvl.z * C2;
  col += MINT * 0.10 * lv * exp(-pow(length((sp - cc) / vec2(340.0, 120.0)), 2.0));

  // breathing highlights
  col += MINT * hi * 0.07 * (0.5 + 0.5 * sin(t * 1.6));

  // diagonal light sweep over the glass
  float sweepX = mod(t * 260.0, 2200.0) - 500.0;
  float sw = exp(-pow((ip.x * 0.55 + ip.y - sweepX) / 60.0, 2.0));
  col += MINT * sw * obj * (0.12 + 0.3 * hi);

  // ripples on each plate
  float rp = ripple(sp, C0, t, 0.0) * (0.5 + uLvl.x) + ripple(sp, C1, t, 125.0) * (0.5 + uLvl.y) + ripple(sp, C2, t, 250.0) * (0.5 + uLvl.z);
  col = mix(col, MINT, clamp(rp * 0.4, 0.0, 0.6));

  // rising sparks around the stack
  for (int i = 0; i < 18; i++){
    float fi = float(i);
    float sx = 130.0 + hash(fi * 1.7) * 670.0;
    float sp2 = 20.0 + 26.0 * hash(fi * 3.3);
    float sy = 900.0 - mod(t * sp2 + hash(fi * 5.1) * 760.0, 760.0);
    float d = length(ip - vec2(sx + sin(t * 0.7 + fi) * 10.0, sy));
    float fade = smoothstep(900.0, 800.0, sy) * smoothstep(140.0, 260.0, sy);
    col += vec3(0.9, 1.0, 0.95) * fade * (exp(-d * 0.5) * 0.85 + exp(-d * 0.1) * 0.05);
  }

  gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
}`;

export default function ShieldLayers({
  active,
  className = "",
  onFail,
}: {
  active: number | null; // 0 top (Transparent), 1 middle (Non-custodial), 2 bottom (Audited)
  className?: string;
  onFail?: () => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  const failRef = useRef(onFail);
  failRef.current = onFail;

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current;
    if (!box || !canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return failRef.current?.();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return failRef.current?.();
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return failRef.current?.();
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uLvl = gl.getUniformLocation(prog, "uLvl");
    gl.uniform1i(gl.getUniformLocation(prog, "uImg"), 0);

    // artwork texture (NPOT: clamp, no mipmaps)
    const tex = gl.createTexture();
    let ready = false;
    let disposed = false;
    const img = new Image();
    img.onload = () => {
      if (disposed) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
      canvas.style.opacity = "1";
      frame(performance.now());
      if (visible && !document.hidden) start();
    };
    img.onerror = () => failRef.current?.();
    img.src = PROTECTION_LAYERS_IMG;

    const resize = () => {
      const r = box.getBoundingClientRect();
      const dpr = capDpr(1.75);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (ready) frame(performance.now());
    };

    let mx = 0, my = 0, tmx = 0, tmy = 0;
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      tmx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      tmy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    };
    const lvl = [0, 0, 0];
    const t0 = performance.now();

    function frame(now: number) {
      if (!ready) return;
      const t = reduce ? 3 : (now - t0) / 1000;
      mx += (tmx - mx) * 0.05;
      my += (tmy - my) * 0.05;
      const a = activeRef.current;
      for (let i = 0; i < 3; i++) lvl[i] += ((a === i ? 1 : 0) - lvl[i]) * (reduce ? 1 : 0.08);
      gl!.uniform2f(uRes, canvas!.width, canvas!.height);
      gl!.uniform1f(uTime, t);
      gl!.uniform2f(uMouse, reduce ? 0 : mx, reduce ? 0 : my);
      gl!.uniform3f(uLvl, lvl[0], lvl[1], lvl[2]);
      gl!.activeTexture(gl!.TEXTURE0);
      gl!.bindTexture(gl!.TEXTURE_2D, tex);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    let raf = 0, running = false, visible = false;
    const loop = (now: number) => {
      frame(now);
      raf = running ? requestAnimationFrame(loop) : 0;
    };
    function start() {
      if (running || !ready) return;
      if (reduce) return void frame(performance.now());
      running = true;
      raf = requestAnimationFrame(loop);
    }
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
    window.addEventListener("pointermove", onMove, { passive: true });
    const redraw = reduce ? window.setInterval(() => visible && frame(performance.now()), 200) : 0;

    return () => {
      disposed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      if (redraw) window.clearInterval(redraw);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      releaseWhenDetached(canvas);
    };
  }, []);

  return (
    <div ref={boxRef} aria-hidden className={`absolute inset-0 ${className}`}>
      {/* canvas fades in over the static artwork once the texture is ready */}
      <canvas ref={canvasRef} className="block size-full opacity-0 transition-opacity duration-500" />
    </div>
  );
}
