"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import { releaseWhenDetached } from "../../lib/webgl";
import { capDpr, isCoarsePointer, isLowPower } from "../../lib/perf";
import { attrib, buffer, compose, createProgram, getGL, icosphere, mat3Of, multiply, perspective, translation, uniforms } from "../../lib/gl";

// Port of "Dex Hero Animation (no stripes).html", kept as authored: the warm/cool ring glow,
// the blurred floor, blockchain strokes with stars flying along them (2D canvas) and the
// liquid-glass token orb (three.js). Integration-only changes: canvases are sized to the hero
// element instead of the window, class names are prefixed, rendering pauses while the hero is
// off screen, and everything is torn down on unmount.

// Placement tweaks on top of the original: orb (and the D band / logo inside it) at 70% of
// the original size; glow + orb raised 160px above centre; the star lines raised 40% of the
// hero height, then lowered 100px. An optional `zoom` motion value (scroll-driven, from the
// hero) scales the orb + glow on top of that.
const LIFT_PX = 160;
const LINES_LIFT = 0.4;
const LINES_DROP_PX = 100;
const ORB_SCALE = 0.7;
const FOV = 35;

// Inputs three.js used to inject into the orb's vertex shader. The sphere is a unit sphere, so
// each vertex's normal is its position.
const ORB_VERT_HEADER = `
attribute vec3 position;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
#define normal position
`;

const LOGO_SVG =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTQiIGhlaWdodD0iOTQiIHZpZXdCb3g9IjAgMCA5NCA5NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTM4LjY3NjggMTNDNDkuOTY2OSAxMyA1OC42NzY3IDE2LjAwMDEgNjQuODA1NyAyMkM3MC45MzQ2IDI3LjkzNTQgNzMuOTk5IDM2LjQxOTEgNzMuOTk5IDQ3LjQ1MTJDNzMuOTk5IDU4LjQxODggNzAuOTY2OCA2Ni44NzAyIDY0LjkwMjMgNzIuODA1N0M1OC45MDI0IDc4Ljc0MSA1MC4zNTQ0IDgxLjcwOSAzOS4yNTc4IDgxLjcwOUgyMS4yOUMyMC41Nzc2IDgxLjcwODggMjAuMDAwMiA4MS4xMzEzIDIwIDgwLjQxODlWMjQuODU0NUw0MC4xMDc0IDQ2LjMzMkwyNS44MDY2IDYxLjM4NjdIMzMuMTY4OUw0My41NzYyIDQ5LjU3MTNINDMuNzg4MUw1My42Mjg5IDYxLjM4NjdINjUuODA1N0w1MC43MjY2IDQ0LjcxMTlMNjQuMTc3NyAzMC40MTg5SDU3LjIzOTNMNDcuMzk5NCA0MS41MTk1SDQ3LjE4NjVMMjAuNjU3MiAxMy4xNjVDMjAuODQ0MSAxMy4wNTk3IDIxLjA2MDIgMTMgMjEuMjkgMTNIMzguNjc2OFoiIGZpbGw9IiNFQkVCRUIiLz4KPG1hc2sgaWQ9Im1hc2swXzEzN182ODAiIHN0eWxlPSJtYXNrLXR5cGU6YWxwaGEiIG1hc2tVbml0cz0idXNlclNwYWNlT25Vc2UiIHg9IjIwIiB5PSIxMyIgd2lkdGg9IjU0IiBoZWlnaHQ9IjY5Ij4KPHBhdGggZD0iTTM4LjY3NjggMTNDNDkuOTY2OSAxMyA1OC42NzY3IDE2LjAwMDEgNjQuODA1NyAyMkM3MC45MzQ2IDI3LjkzNTQgNzMuOTk5IDM2LjQxOTEgNzMuOTk5IDQ3LjQ1MTJDNzMuOTk5IDU4LjQxODggNzAuOTY2OCA2Ni44NzAyIDY0LjkwMjMgNzIuODA1N0M1OC45MDI0IDc4Ljc0MSA1MC4zNTQ0IDgxLjcwOSAzOS4yNTc4IDgxLjcwOUgyMS4yOUMyMC41Nzc2IDgxLjcwODggMjAuMDAwMiA4MS4xMzEzIDIwIDgwLjQxODlWMjQuODU0NUw0MC4xMDc0IDQ2LjMzMkwyNS44MDY2IDYxLjM4NjdIMzMuMTY4OUw0My41NzYyIDQ5LjU3MTNINDMuNzg4MUw1My42Mjg5IDYxLjM4NjdINjUuODA1N0w1MC43MjY2IDQ0LjcxMTlMNjQuMTc3NyAzMC40MTg5SDU3LjIzOTNMNDcuMzk5NCA0MS41MTk1SDQ3LjE4NjVMMjAuNjU3MiAxMy4xNjVDMjAuODQ0MSAxMy4wNTk3IDIxLjA2MDIgMTMgMjEuMjkgMTNIMzguNjc2OFoiIGZpbGw9IiMzNUE3NzMiLz4KPC9tYXNrPgo8ZyBtYXNrPSJ1cmwoI21hc2swXzEzN182ODApIj4KPHBhdGggZD0iTTE4LjM4NzEgMTEuMDY0N0w3NS44MDU5IDcyLjAzMThMNzQuODM4MiAxMi4zNTVMMTguMzg3MSAxMS4wNjQ3WiIgZmlsbD0idXJsKCNwYWludDBfbGluZWFyXzEzN182ODApIi8+CjwvZz4KPGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0icGFpbnQwX2xpbmVhcl8xMzdfNjgwIiB4MT0iMzguMDg2MiIgeTE9IjIzLjgyNDQiIHgyPSI1Ni4zNDEyIiB5Mj0iNTQuMzI1NyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgo8c3RvcCBzdG9wLWNvbG9yPSIjQ0FDQUNBIi8+CjxzdG9wIG9mZnNldD0iMC44ODk0MjMiIHN0b3AtY29sb3I9IndoaXRlIi8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==";

const CSS = `
.dexhero{
  --bg:#05070b; --bg-hi:#0a1712;
  --line:rgba(150,185,195,.15); --node:rgba(190,215,220,.35);
  --warm:#c27a2c; --cool:#2f5d9a; --green:#1d8a5c;
  --lift:${LIFT_PX}px; /* glow + orb sit this far above centre */
  position:absolute;inset:0;overflow:hidden;
  background:radial-gradient(ellipse 70% 60% at 50% 45%, var(--bg-hi), var(--bg) 75%);
}
/* soft ring glow, warm on the left and cool on the right */
.dexhero-glow{
  position:absolute;left:50%;top:calc(50% - var(--lift));
  /* never wider than the hero, so the ring fades out before any edge instead of being cut */
  width:min(115vmin,1100px,100%);aspect-ratio:1;transform:translate(-50%,-50%);
  border-radius:50%;
  background:conic-gradient(from 200deg, var(--warm), #6b3a2a 22%, #2b2f5a 40%, var(--cool) 55%, var(--green) 72%, #14402f 84%, var(--warm));
  /* v2: the 55px CSS blur on this 1100px rotating layer was re-rasterised every frame; a soft
     mask does the same for free. Stops are relative to the circle's own radius (closest-side)
     and reach full transparency at 96%, so the ring melts into the background on every side. */
  -webkit-mask:radial-gradient(circle closest-side, transparent 26%, rgba(0,0,0,.35) 42%, rgba(0,0,0,.85) 56%, #000 66%, rgba(0,0,0,.6) 77%, rgba(0,0,0,.18) 88%, transparent 98%);
          mask:radial-gradient(circle closest-side, transparent 26%, rgba(0,0,0,.35) 42%, rgba(0,0,0,.85) 56%, #000 66%, rgba(0,0,0,.6) 77%, rgba(0,0,0,.18) 88%, transparent 98%);
  opacity:.5;
  animation:dexhero-spin 40s linear infinite;
}
@keyframes dexhero-spin{to{transform:translate(-50%,-50%) rotate(360deg)}}
/* melts the bottom of the ring glow into the background */
.dexhero-floor{position:absolute;left:0;right:0;bottom:0;height:55%;pointer-events:none;
  /* v2: plain gradient instead of a 45px backdrop blur over half the hero */
  -webkit-mask:linear-gradient(to top, #000 45%, transparent 100%);
          mask:linear-gradient(to top, #000 45%, transparent 100%);
  background:linear-gradient(to top, var(--bg) 14%, rgba(5,7,11,.7) 45%, transparent 100%)}
.dexhero canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.dexhero canvas.dexhero-lines{transform:translateY(calc(-${LINES_LIFT * 100}% + ${LINES_DROP_PX}px));
  /* the raised layer ends above the hero's bottom; fade that edge instead of a hard cut */
  -webkit-mask:linear-gradient(to bottom,#000 70%,transparent 100%);mask:linear-gradient(to bottom,#000 70%,transparent 100%)}
.dexhero-zoom{position:absolute;inset:0;transform-origin:50% calc(50% - var(--lift));will-change:transform}
/* v2: the 6px backdrop blur over the lower orb is gone: re-blurring the live WebGL orb every
   frame cost more than the orb itself on integrated GPUs (~24 → ~40 fps on the hero). */
/* CSS stand-in for the WebGL orb (dark glass, green pooled on top, copper below, soft rim) */
.dexhero-orb-css{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;
  display:flex;align-items:center;justify-content:center;transition:opacity .6s ease;
  background:
    radial-gradient(60% 45% at 50% 12%, rgba(40,200,125,.38), transparent 70%),
    radial-gradient(55% 40% at 45% 90%, rgba(215,110,40,.5), transparent 70%),
    radial-gradient(circle closest-side, rgba(4,10,8,.72) 62%, rgba(60,210,140,.22) 90%, rgba(255,170,90,.18) 97%, transparent 100%);
  box-shadow:inset 0 0 40px rgba(80,255,180,.12)}
.dexhero-orb-css img{width:46%;opacity:.55}
.dexhero--gl .dexhero-orb-css{opacity:0}
@media (prefers-reduced-motion: reduce){ .dexhero-glow{animation:none} }
`;

const NOISE = `
  vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
  vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
  vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1./6.,1./3.); const vec4 D=vec4(0.,.5,1.,2.);
    vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
    float n_=.142857142857; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.*x_);
    vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.; vec4 sh=-step(h,vec4(0.));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); m=m*m;
    return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }`;

const VERT =
  NOISE +
  `
  uniform float uTime;
  varying vec3 vN; varying vec3 vV; varying vec3 vObj; varying vec2 vLocal;
  vec3 displace(vec3 p){
    float n = snoise(p*.75 + vec3(uTime*.22, uTime*.16, -uTime*.18));
    n += .25*snoise(p*1.4 - uTime*.25);
    return p * (1. + n*.09);
  }
  void main(){
    vec3 p = displace(position);
    // rebuild the normal from two nearby displaced points
    vec3 t = normalize(cross(normal, vec3(0.,1.,.001)));
    vec3 bt = normalize(cross(normal, t));
    float e = .03;
    vec3 p1 = displace(normalize(position + t*e));
    vec3 p2 = displace(normalize(position + bt*e));
    vec3 n = normalize(cross(p1-p, p2-p));
    if (dot(n, normal) < 0.) n = -n;
    vec4 mv = modelViewMatrix * vec4(p,1.);
    vN = normalize(normalMatrix * n);
    vV = normalize(-mv.xyz);
    vObj = normalize(position);
    vLocal = mv.xy - (modelViewMatrix * vec4(0.,0.,0.,1.)).xy;
    gl_Position = projectionMatrix * mv;
  }`;

const FRAG = `
  uniform float uTime; uniform sampler2D uLogo; uniform float uLogoOn; uniform vec2 uTilt; uniform float uScale;
  varying vec3 vN; varying vec3 vV; varying vec3 vObj; varying vec2 vLocal;
  mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s, 0.,1.,0., s,0.,c);}
  mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0., 0.,c,s, 0.,-s,c);}
  void main(){
    // Local coords in "unit orb" space, so the D band and logo scale with the orb.
    vec2 vLocalU = vLocal / uScale;
    vec3 N = normalize(vN), V = normalize(vV);
    float ndv = clamp(dot(N,V),0.,1.);
    float fres = pow(1.-ndv, 2.4);

    float topW = smoothstep(-.2, .8, N.y), botW = smoothstep(.1, -.9, N.y);
    // dark glass body: green pooled at the top, copper-orange pooled at the bottom
    vec3 col = vec3(.02,.04,.03);
    col += vec3(.05,.3,.19) * topW * pow(1.-ndv,1.3) * .9;
    col += vec3(.45,.2,.07) * botW * pow(1.-ndv,1.1) * .95;

    // soft glowing "D" band in the upper right, slowly orbiting and turning
    float dt = uTime*.22;
    vec2 dc = vec2(.16 + .08*cos(dt), .4 + .06*sin(dt*1.3));
    float rot = -.3 + .22*sin(uTime*.17);
    vec2 dp = mat2(cos(rot),-sin(rot),sin(rot),cos(rot)) * (vLocalU + N.xy*.05 - dc);
    dp /= vec2(.34,.2);                       // wider than tall, so it reads as lying on the sphere
    dp = vec2(dp.y, dp.x);                    // rotate 90°: round side up, straight side down
    dp.x += .25;
    vec2 bq = abs(dp - vec2(-.5,0.)) - vec2(.5,1.);
    float sdBox = length(max(bq,0.)) + min(max(bq.x,bq.y),0.);
    float sdDshape = min(sdBox, length(dp) - 1.);
    float ring = exp(-pow(sdDshape/.38,2.));    // wide, blurred stroke
    float ang = atan(dp.y, dp.x);
    float arc = .4 + .6*smoothstep(-.5,1.,sin(ang*1. - uTime*.9));
    vec3 swirl = vec3(.25,1.,.6);
    col += swirl * ring * arc * .85 * smoothstep(.15,.6,ndv);
    col += vec3(.75,1.,.88) * pow(ring*arc,5.) * .2;

    // copper-orange band low in the orb
    vec2 sp2 = N.xy - vec2(-.1,-.38);
    float d2 = length(sp2/vec2(.5,.16));
    col += vec3(1.,.5,.17) * exp(-pow((d2-1.)*2.6,2.)) * (.45+.55*sin(atan(sp2.y,sp2.x)+uTime*.7)) * .6;

    vec2 cp = vLocalU; float r2 = dot(cp,cp);

    // Dexponent mark (white SVG, not mirrored), sitting in front of the glow
    vec2 lp = vLocalU;
    lp -= uTilt * vec2(.14,-.1);                              // shifts with the orb's tilt
    float lr = .1*sin(uTime*.45);
    lp = mat2(cos(lr),-sin(lr),sin(lr),cos(lr)) * lp;           // slow sway
    lp += vec2(.025*sin(uTime*.6), .03*sin(uTime*.8));         // gentle float
    lp *= 1. + .05*sin(uTime*.9);                              // breathing
    vec2 luv = lp / .5 + .5 + N.xy * .07;                      // bends with the liquid wobble
    float la = texture2D(uLogo, luv, 1.2).a * uLogoOn;   // slight softness
    float edge = la - texture2D(uLogo, luv + vec2(.008,-.008)).a * uLogoOn;      // soft bevel
    float inner = smoothstep(.35, .85, ndv);
    vec3 tint = mix(vec3(1.,.85,.7), vec3(.85,1.,.92), smoothstep(-.12,.12,vLocalU.y));
    col += tint * la * inner * .5;                                             // light glowing through the liquid
    col += tint * max(edge,0.) * inner * .18;

    // rim light and highlights
    col += mix(vec3(.4,1.,.7), vec3(1.,.62,.32), smoothstep(.2,-.8,N.y)) * fres * .55;
    vec3 L = normalize(vec3(-.5,.6,.8));
    float spec = pow(max(dot(reflect(-L,N),V),0.), 60.);
    col += vec3(1.,.95,.85) * spec * .45;
    vec3 L2 = normalize(vec3(.6,-.5,.6));
    col += vec3(1.,.6,.3) * pow(max(dot(reflect(-L2,N),V),0.), 25.) * .25;

    float alpha = clamp(.6 + fres*.4 + ring*arc*.3 + la*inner*.1 , 0., 1.);
    gl_FragColor = vec4(col, alpha);
  }`;

export default function DexHeroBackground({ zoom }: { zoom?: MotionValue<number> }) {
  const zoomRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLCanvasElement>(null);
  const orbRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const cv = linesRef.current;
    const orbCanvas = orbRef.current;
    const fallbackEl = fallbackRef.current;
    if (!root || !cv || !orbCanvas || !fallbackEl) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SPEED = reduce ? 0.25 : 1;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      mouse.tx = e.clientX / innerWidth - 0.5;
      mouse.ty = e.clientY / innerHeight - 0.5;
    };
    addEventListener("pointermove", onPointer);

    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
    io.observe(root);

    const cleanups: (() => void)[] = [];
    const lowPower = isLowPower();
    let disposed = false;
    const size = () => ({ w: root.clientWidth, h: root.clientHeight });

    /* =========================================================
       1) Blockchain strokes with stars flying along every line
       ========================================================= */
    (() => {
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      type Line = { ax: number; ay: number; bx: number; by: number; len: number; drift: number };
      type Star = { li: number; dir: number; p: number; v: number; tail: number; c: number[]; wait: number };
      type Node = { x: number; y: number; flash: number };
      let W = 0,
        H = 0,
        lines: Line[] = [],
        stars: Star[] = [],
        nodes: Node[] = [];
      const COLORS = [
        [255, 214, 110],
        [255, 232, 160],
        [110, 180, 255],
        [90, 240, 170],
      ];
      const styles = getComputedStyle(root);
      const LINE = styles.getPropertyValue("--line");
      const NODE = styles.getPropertyValue("--node");

      function rand(a: number, b: number) {
        return a + Math.random() * (b - a);
      }
      function edgePoint(side: number) {
        const m = 80; // start a bit off screen
        if (side === 0) return [rand(-m, W + m), -m];
        if (side === 1) return [W + m, rand(-m, H + m)];
        if (side === 2) return [rand(-m, W + m), H + m];
        return [-m, rand(-m, H + m)];
      }
      function intersect(l1: Line, l2: Line) {
        const x1 = l1.ax,
          y1 = l1.ay,
          x2 = l1.bx,
          y2 = l1.by,
          x3 = l2.ax,
          y3 = l2.ay,
          x4 = l2.bx,
          y4 = l2.by;
        const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
        if (Math.abs(d) < 1e-6) return null;
        const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d,
          u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / d;
        if (t < 0 || t > 1 || u < 0 || u > 1) return null;
        return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
      }
      function newStar(anywhere: boolean): Star {
        const li = Math.floor(Math.random() * lines.length),
          dir = Math.random() < 0.5 ? 1 : -1;
        return {
          li,
          dir,
          p: anywhere ? Math.random() : dir > 0 ? 0 : 1,
          v: rand(0.0012, 0.0034),
          tail: rand(26, 56),
          c: COLORS[Math.floor(Math.random() * COLORS.length)],
          wait: anywhere ? 0 : rand(0, 90),
        };
      }
      function build() {
        const dpr = capDpr(1.5);
        ({ w: W, h: H } = size());
        cv!.width = W * dpr;
        cv!.height = H * dpr;
        ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.round(Math.max(10, Math.min(18, W / 90)));
        lines = [];
        for (let i = 0; i < count; i++) {
          const s1 = Math.floor(Math.random() * 4);
          const s2 = (s1 + 1 + Math.floor(Math.random() * 3)) % 4;
          const a = edgePoint(s1),
            b = edgePoint(s2);
          lines.push({ ax: a[0], ay: a[1], bx: b[0], by: b[1], len: Math.hypot(b[0] - a[0], b[1] - a[1]), drift: rand(0, 6.28) });
        }
        // intersection points become the "blocks" of the chain
        nodes = [];
        for (let i = 0; i < lines.length; i++)
          for (let j = i + 1; j < lines.length; j++) {
            const p = intersect(lines[i], lines[j]);
            if (p && p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H) nodes.push({ x: p[0], y: p[1], flash: 0 });
          }
        stars = [];
        const n = Math.round(count * 1.4);
        for (let i = 0; i < n; i++) stars.push(newStar(true));
      }

      let raf = 0;
      function frame() {
        raf = requestAnimationFrame(frame);
        if (!onScreen) return;
        ctx!.clearRect(0, 0, W, H);
        const ox = mouse.x * 18,
          oy = mouse.y * 12;

        // strokes
        ctx!.lineWidth = 1;
        ctx!.strokeStyle = LINE;
        for (const l of lines) {
          ctx!.beginPath();
          ctx!.moveTo(l.ax + ox, l.ay + oy);
          ctx!.lineTo(l.bx + ox, l.by + oy);
          ctx!.stroke();
        }

        // stars
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          if (s.wait > 0) {
            s.wait -= SPEED;
            continue;
          }
          s.p += s.v * s.dir * SPEED;
          if (s.p > 1.02 || s.p < -0.02) {
            stars[i] = newStar(false);
            continue;
          }
          const l = lines[s.li],
            ux = (l.bx - l.ax) / l.len,
            uy = (l.by - l.ay) / l.len;
          const hx = l.ax + (l.bx - l.ax) * s.p + ox,
            hy = l.ay + (l.by - l.ay) * s.p + oy;
          const tx = hx - ux * s.tail * s.dir,
            ty = hy - uy * s.tail * s.dir;
          const g = ctx!.createLinearGradient(tx, ty, hx, hy);
          const [r, gg, b] = s.c;
          g.addColorStop(0, `rgba(${r},${gg},${b},0)`);
          g.addColorStop(0.75, `rgba(${r},${gg},${b},.9)`);
          g.addColorStop(1, "rgba(255,255,255,1)");
          ctx!.strokeStyle = g;
          ctx!.lineWidth = 2.2;
          ctx!.lineCap = "round";
          ctx!.shadowColor = `rgb(${r},${gg},${b})`;
          ctx!.shadowBlur = lowPower ? 0 : 10;
          ctx!.beginPath();
          ctx!.moveTo(tx, ty);
          ctx!.lineTo(hx, hy);
          ctx!.stroke();
          ctx!.shadowBlur = 0;
          // light up the block when a star passes through it
          for (const n of nodes) {
            if (Math.abs(n.x + ox - hx) < 6 && Math.abs(n.y + oy - hy) < 6) n.flash = 1;
          }
        }

        // blocks at intersections
        for (const n of nodes) {
          const s = 2.2 + n.flash * 3;
          ctx!.fillStyle = n.flash > 0.05 ? `rgba(255,225,150,${0.4 + n.flash * 0.6})` : NODE;
          if (n.flash > 0.05) {
            ctx!.shadowColor = "#ffd36b";
            ctx!.shadowBlur = lowPower ? 0 : 14 * n.flash;
          }
          ctx!.save();
          ctx!.translate(n.x + ox, n.y + oy);
          ctx!.rotate(Math.PI / 4);
          ctx!.fillRect(-s / 2, -s / 2, s, s);
          ctx!.restore();
          ctx!.shadowBlur = 0;
          n.flash *= 0.94;
        }
      }
      const ro = new ResizeObserver(build);
      ro.observe(root);
      build();
      frame();
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        ro.disconnect();
      });
    })();

    /* =========================================================
       2) Center WebGL: liquid glass token orb
       ========================================================= */
    // Plain WebGL (lib/gl.ts), so it also runs on phones that only offer WebGL 1. Built once the
    // browser is idle after first paint, so compiling the shader never competes with hydration.
    // Without WebGL (or if the shader fails) the CSS orb underneath stays visible instead.
    const camZ = () => {
      const { w, h } = size();
      return 5.9 * (w < h ? 1.7 : 1.0); // keep the orb a similar share of the screen on any aspect ratio
    };
    // Orb radius in px at the orb's depth (sphere radius 1, scaled), and px → world units.
    const pxPerWorld = () => size().h / 2 / (Math.tan((FOV * Math.PI) / 360) * camZ());
    const placeOrbBoxes = () => {
      const z = zoom?.get() ?? 1;
      if (zoomRef.current) zoomRef.current.style.transform = `scale(${z})`;
      const k = pxPerWorld();
      const { w, h } = size();
      const rf = k * ORB_SCALE * z;
      fallbackEl!.style.width = fallbackEl!.style.height = rf * 2 + "px";
      fallbackEl!.style.transform = `translate(${w / 2 - rf}px, ${h / 2 - LIFT_PX - rf}px)`;
    };
    const placeRO = new ResizeObserver(placeOrbBoxes);
    placeRO.observe(root);
    placeOrbBoxes();
    const unZoom = zoom?.on("change", placeOrbBoxes);
    cleanups.push(() => {
      placeRO.disconnect();
      unZoom?.();
    });

    const startOrb = () => {
      if (disposed) return;
      const gl = getGL(orbCanvas, { alpha: true, antialias: true });
      const prog = gl && createProgram(gl, ORB_VERT_HEADER + VERT, FRAG);
      if (!gl || !prog) return; // CSS orb stays
      const U = uniforms(gl, prog, ["uTime", "uLogo", "uLogoOn", "uTilt", "uScale", "modelViewMatrix", "projectionMatrix", "normalMatrix"]);
      // ~84k triangles at detail 64; 40 (desktop) / 24 (touch, low power) look the same at this size.
      const positions = icosphere(isLowPower() || isCoarsePointer() ? 24 : 40);
      const posBuf = buffer(gl, positions);
      const count = positions.length / 3;

      // Logo texture from the white SVG (embedded), drawn crisp at 512px (a power of two, so
      // mipmaps work on WebGL 1 too). Flipped on upload like a three.js CanvasTexture.
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      let logoOn = 0;
      const logoImg = new Image();
      logoImg.onload = () => {
        if (disposed || gl.isContextLost()) return;
        const c = document.createElement("canvas");
        c.width = c.height = 512;
        c.getContext("2d")!.drawImage(logoImg, 0, 0, 512, 512);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        logoOn = 1;
      };
      logoImg.src = LOGO_SVG;

      const dpr = capDpr(2);
      let proj = perspective(FOV, 1, 0.1, 100);
      // The canvas covers only a square around the orb instead of the whole hero (~3x fewer
      // pixels to clear, antialias and composite). It is sized for the largest scroll zoom
      // (1.5) plus room for the wobble and the bob, and the hero-wide projection is narrowed
      // to that square, so the orb lands on exactly the same screen pixels as before.
      const resize = () => {
        const { w, h } = size();
        const r = pxPerWorld() * ORB_SCALE * 1.5 * 1.3;
        const bx = w / 2 - r, by = h / 2 - LIFT_PX - r, bs = 2 * r;
        Object.assign(orbCanvas.style, { left: `${bx}px`, top: `${by}px`, width: `${bs}px`, height: `${bs}px` });
        orbCanvas.width = Math.max(1, Math.round(bs * dpr));
        orbCanvas.height = Math.max(1, Math.round(bs * dpr));
        gl.viewport(0, 0, orbCanvas.width, orbCanvas.height);
        // Clip-space crop: hero NDC → box NDC (x' = x·W/bs + (W − 2bx − bs)/bs, y likewise, y up).
        // prettier-ignore
        const crop = new Float32Array([
          w / bs, 0, 0, 0,
          0, h / bs, 0, 0,
          0, 0, 1, 0,
          (w - 2 * bx - bs) / bs, (2 * by + bs - h) / bs, 0, 1,
        ]);
        proj = multiply(crop, perspective(FOV, w / h, 0.1, 100));
      };
      const ro = new ResizeObserver(resize);
      ro.observe(root);
      resize();

      gl.useProgram(prog);
      attrib(gl, prog, "position", posBuf, 3);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1i(U.uLogo, 0);

      let drawn = false;
      const t0 = performance.now();
      let raf = 0;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (!onScreen || gl.isContextLost()) return;
        const t = ((now - t0) / 1000) * SPEED;
        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;
        const z = zoom?.get() ?? 1;
        const ry = mouse.x * 0.6 + t * 0.05;
        const rx = mouse.y * 0.4;
        const y = LIFT_PX / pxPerWorld() + Math.sin(t * 0.8) * 0.05;
        const model = compose(rx, ry, 0, ORB_SCALE * z, 0, y, 0);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniformMatrix4fv(U.modelViewMatrix, false, multiply(translation(0, 0, -camZ()), model));
        gl.uniformMatrix4fv(U.projectionMatrix, false, proj);
        gl.uniformMatrix3fv(U.normalMatrix, false, mat3Of(compose(rx, ry, 0)));
        gl.uniform1f(U.uTime, t);
        gl.uniform1f(U.uLogoOn, logoOn);
        gl.uniform2f(U.uTilt, mouse.x, mouse.y);
        gl.uniform1f(U.uScale, ORB_SCALE * z);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.drawArrays(gl.TRIANGLES, 0, count);
        if (!drawn) {
          drawn = true;
          root.classList.add("dexhero--gl"); // the WebGL orb is up: hide the CSS stand-in
        }
      };
      raf = requestAnimationFrame(loop);

      // If the GPU drops the context (low memory, too many tabs), fall back to the CSS orb.
      const onLost = (e: Event) => {
        e.preventDefault();
        root.classList.remove("dexhero--gl");
      };
      orbCanvas.addEventListener("webglcontextlost", onLost);

      cleanups.push(() => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        orbCanvas.removeEventListener("webglcontextlost", onLost);
        if (!gl.isContextLost()) {
          gl.deleteBuffer(posBuf);
          gl.deleteTexture(tex);
          gl.deleteProgram(prog);
        }
        releaseWhenDetached(orbCanvas);
      });
    };
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    let idleId = 0;
    if (ric) idleId = ric(startOrb, { timeout: 1500 });
    else idleId = window.setTimeout(startOrb, 400);
    cleanups.push(() => {
      const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
      if (ric && cic) cic(idleId);
      else window.clearTimeout(idleId);
    });

    return () => {
      removeEventListener("pointermove", onPointer);
      io.disconnect();
      disposed = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div ref={rootRef} className="dexhero" aria-label="Animated blockchain background" role="img">
      <style>{CSS}</style>
      <div ref={zoomRef} className="dexhero-zoom">
        <div className="dexhero-glow" />
      </div>
      <div className="dexhero-floor" />
      <canvas ref={linesRef} className="dexhero-lines" />
      {/* CSS stand-in for the orb: shown until the WebGL orb draws, and kept if WebGL is missing. */}
      <div ref={fallbackRef} className="dexhero-orb-css">
        <img src="/images/brand/dex-logo-shimmer.svg" alt="" />
      </div>
      <canvas ref={orbRef} />
    </div>
  );
}
