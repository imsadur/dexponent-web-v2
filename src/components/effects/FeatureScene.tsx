"use client";

import React, { useEffect, useRef, useState } from "react";
import { releaseWhenDetached } from "../../lib/webgl";
import { capDpr } from "../../lib/perf";
import { useCoveredRef } from "../../lib/covered";

// Port of `Dexponent Feature Graphics.html`, shaders kept as authored: four full-screen
// fragment-shader scenes (portfolio, deposit, launch, discover) in the Dexponent green.
// Our changes: one shared rAF loop for every mounted scene, each scene renders only while on
// screen, the pointer is read from `pointerTarget` (the whole feature, not just the canvas),
// and the pixel budget is kept from the original (dpr ≤ 2, ≤ 1.6M px). Reduced motion draws
// one still frame. Without WebGL `onFail` fires so the caller can show a static fallback.

export type FeatureSceneName = "portfolio" | "deposit" | "launch" | "discover";

const VERT = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }";

/* ---------- shared GLSL: palette, noise, shapes, background ---------- */
const COMMON = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uFrame; // content offset (x, y in height units) and zoom; (0, 0, 1) = authored framing
const float PI = 3.14159265;
const float TAU = 6.2831853;
const vec3 BG0 = vec3(0.016, 0.063, 0.043);
const vec3 BG1 = vec3(0.035, 0.145, 0.105);
const vec3 G1 = vec3(0.18, 0.90, 0.62);
const vec3 G2 = vec3(0.50, 1.00, 0.78);
const vec3 G3 = vec3(0.07, 0.52, 0.36);
const vec3 G4 = vec3(0.04, 0.30, 0.22);
const vec3 LIME = vec3(0.78, 1.00, 0.42);
float aa(){ return 1.6 / (uRes.y * uFrame.z); }
vec2 frameUV(){ return ((gl_FragCoord.xy - 0.5 * uRes) / uRes.y - uFrame.xy) / uFrame.z; }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = hash(i); float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0)); float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){ float v = 0.0; float a = 0.5; for(int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.02; a *= 0.5; } return v; }
mat2 rot(float a){ float c = cos(a); float s = sin(a); return mat2(c, -s, s, c); }
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdRoundBox(vec2 p, vec2 b, float r){ return sdBox(p, b - vec2(r)) - r; }
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a; vec2 ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
float sdTriangle(vec2 p, vec2 p0, vec2 p1, vec2 p2){
  vec2 e0 = p1 - p0; vec2 e1 = p2 - p1; vec2 e2 = p0 - p2;
  vec2 v0 = p - p0; vec2 v1 = p - p1; vec2 v2 = p - p2;
  vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)),
                   vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))),
                   vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}
float sdHex(vec2 p, float r){
  vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
  p = abs(p);
  p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
  p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
  return length(p) * sign(p.y);
}
float sdDollar(vec2 p){
  vec2 a = p - vec2(0.0, 0.36);
  vec2 b = p + vec2(0.0, 0.36);
  float d1 = (a.x > 0.0 && a.y < 0.0) ? 10.0 : abs(length(a) - 0.36);
  float d2 = (b.x < 0.0 && b.y > 0.0) ? 10.0 : abs(length(b) - 0.36);
  float d3 = sdSeg(p, vec2(0.0, 0.72), vec2(0.0, 1.0));
  float d4 = sdSeg(p, vec2(0.0, -0.72), vec2(0.0, -1.0));
  return min(min(d1, d2), min(d3, d4));
}
float glyphD(vec2 cq, float kind){
  if(kind < 0.5) return sdDollar(cq / 0.58) * 0.58 - 0.12;
  if(kind < 1.5) return (abs(cq.x) / 0.36 + abs(cq.y) / 0.60 - 1.0) * 0.28;
  if(kind < 2.5){
    vec2 s = vec2(cq.x - cq.y * 0.28, cq.y);
    float d = 10.0;
    for(int i = -1; i <= 1; i++){ d = min(d, sdRoundBox(s - vec2(0.0, float(i) * 0.3), vec2(0.42, 0.075), 0.07)); }
    return d;
  }
  return min(abs(length(cq) - 0.42) - 0.09, length(cq) - 0.13);
}
vec3 background(vec2 uv){
  float v = length(uv * vec2(0.85, 1.05));
  vec3 c = mix(BG1, BG0, smoothstep(0.0, 0.95, v));
  vec2 g = abs(fract(uv * 12.0) - 0.5);
  float ln = smoothstep(0.47, 0.5, max(g.x, g.y));
  c += G1 * 0.045 * ln * (1.0 - smoothstep(0.15, 0.8, v));
  return c;
}
vec3 finish(vec3 c, vec2 uv){
  vec2 sv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  c *= 1.0 - 0.45 * smoothstep(0.35, 1.0, length(sv * vec2(uRes.y / uRes.x, 1.0) * 0.9));
  c += (hash(gl_FragCoord.xy + vec2(fract(uTime))) - 0.5) / 255.0;
  return clamp(c, 0.0, 1.0);
}
`;

/* ---------- scene 1: crypto portfolio on a DTF chain ---------- */
const PORTFOLIO = `
vec3 segColor(float i){
  if(i < 0.5) return G1;
  if(i < 1.5) return G2;
  return LIME;
}
float rowKind(float i){ if(i < 0.5) return 1.0; if(i < 1.5) return 2.0; return 3.0; }
float rowWt(float i){ if(i < 0.5) return 0.5; if(i < 1.5) return 0.3; return 0.2; }
void main(){
  vec2 uv = frameUV();
  float w = aa();
  vec3 col = background(uv);
  col += G1 * 0.10 * exp(-length(uv - vec2(0.03, 0.0)) * 3.0);
  for(int i = 0; i < 8; i++){
    float fi = float(i);
    float sx = (hash(vec2(fi, 1.0)) - 0.5) * 0.9;
    float sy = fract(hash(vec2(fi, 2.0)) + uTime * (0.015 + 0.03 * hash(vec2(fi, 3.0)))) - 0.5;
    float tw = 0.5 + 0.5 * sin(uTime * 1.5 + fi * 2.0);
    float dm = length(uv - vec2(sx, sy * 1.1));
    col += G2 * (1.0 - smoothstep(0.0, 0.006, dm)) * (0.2 + 0.4 * tw);
  }
  vec2 p = uv - uMouse * vec2(0.012, 0.010);
  // portrait panel: allocation donut, then three holding bars
  float dPanel = sdRoundBox(p, vec2(0.31, 0.37), 0.045);
  float inP = 1.0 - smoothstep(-w, w, dPanel);
  vec3 panelCol = mix(vec3(0.020, 0.085, 0.062), vec3(0.034, 0.122, 0.090), clamp(0.5 + p.y / 0.74, 0.0, 1.0));
  col += G1 * 0.07 * exp(-max(dPanel, 0.0) * 16.0) * (1.0 - inP);
  col = mix(col, panelCol, inP * 0.97);
  float border = 1.0 - smoothstep(0.0, 2.0 * w, abs(dPanel));
  col += G1 * 0.38 * border * (0.55 + 0.45 * smoothstep(-0.4, 0.4, -p.x + p.y));

  // allocation donut, three holdings
  vec2 q = p - vec2(0.0, 0.14);
  float r = length(q);
  float ang = atan(q.x, q.y);
  float t = fract(ang / TAU + uTime * 0.015);
  float si; float s0; float s1;
  if(t < 0.5){ si = 0.0; s0 = 0.0; s1 = 0.5; }
  else if(t < 0.8){ si = 1.0; s0 = 0.5; s1 = 0.8; }
  else { si = 2.0; s0 = 0.8; s1 = 1.0; }
  float cyc = uTime * 0.45;
  float act = mod(floor(cyc), 3.0);
  float ph = fract(cyc);
  float pulse = smoothstep(0.0, 0.2, ph) * (1.0 - smoothstep(0.7, 1.0, ph));
  float hi = (abs(si - act) < 0.5) ? pulse : 0.0;
  float R = 0.135; float th = 0.024;
  col += G1 * 0.06 * (1.0 - smoothstep(-w, w, abs(r - R) - th)) * inP;
  float dRing = abs(r - R - hi * 0.006) - (th + hi * 0.006);
  float edge = min(t - s0, s1 - t) * TAU * R;
  float gap = smoothstep(0.0015, 0.0032, edge);
  float ringMask = (1.0 - smoothstep(-w, w, dRing)) * gap;
  vec3 sc = segColor(si);
  vec3 ringCol = sc * (0.85 + 0.25 * (r - R) / th) * (1.0 + 0.45 * hi);
  col = mix(col, ringCol, ringMask * inP);
  col += sc * 0.25 * hi * exp(-max(dRing, 0.0) * 45.0) * inP;
  vec3 ac = segColor(act);
  col += ac * 0.18 * exp(-r * 14.0) * inP;
  float dHo = abs(sdHex(q, 0.052)) - 0.0025;
  col = mix(col, G2 * 0.7, (1.0 - smoothstep(-w, w, dHo)) * inP);
  float dHi = sdHex(q, 0.022) - 0.003;
  col = mix(col, ac * (0.6 + 0.4 * pulse), (1.0 - smoothstep(-w, w, dHi)) * inP);

  // holdings: coin, weight bar
  for(int i = 0; i < 3; i++){
    float fi = float(i);
    float y = -0.115 - fi * 0.085;
    vec2 rq = p - vec2(0.0, y);
    vec3 rc = segColor(fi);
    float isAct = (abs(fi - act) < 0.5) ? pulse : 0.0;
    vec2 cq = rq - vec2(-0.215, 0.0);
    float dC = length(cq) - 0.024;
    col += rc * 0.30 * isAct * exp(-max(dC, 0.0) * 35.0) * inP;
    float coinM = 1.0 - smoothstep(-w, w, dC);
    col = mix(col, rc * (0.75 + 0.25 * isAct), coinM * inP);
    float gd = glyphD(cq / 0.024, rowKind(fi)) * 0.024;
    col = mix(col, vec3(0.02, 0.09, 0.065), (1.0 - smoothstep(-w, w, gd)) * coinM * inP);
    float x0 = -0.165; float len = 0.40;
    float dTr = sdRoundBox(rq - vec2(x0 + len * 0.5, 0.0), vec2(len * 0.5, 0.0045), 0.0045);
    col = mix(col, vec3(0.05, 0.16, 0.12), (1.0 - smoothstep(-w, w, dTr)) * inP);
    float fl = len * (rowWt(fi) / 0.5) * (0.97 + 0.03 * sin(uTime * 0.8 + fi * 1.7));
    float dFl = sdRoundBox(rq - vec2(x0 + fl * 0.5, 0.0), vec2(fl * 0.5, 0.0045), 0.0045);
    col = mix(col, rc * (0.85 + 0.4 * isAct), (1.0 - smoothstep(-w, w, dFl)) * inP);
    col += rc * 0.25 * isAct * exp(-max(dFl, 0.0) * 45.0) * inP;
  }
  gl_FragColor = vec4(finish(col, uv), 1.0);
}`;

/* ---------- scene 2: one-tap deposit ---------- */
const DEPOSIT = `
const float PERIOD = 4.2;
vec2 bez(vec2 a, vec2 c, vec2 b, float t){ float u = 1.0 - t; return u * u * a + 2.0 * u * t * c + t * t * b; }
float easeOut(float x){ x = clamp(x, 0.0, 1.0); return 1.0 - pow(1.0 - x, 3.0); }
void main(){
  vec2 uv = frameUV();
  float w = aa();
  float ph = fract(uTime / PERIOD);
  vec3 col = background(uv);
  vec2 B = vec2(-0.22, -0.05) + uMouse * 0.010;
  vec2 T = vec2(0.30, 0.10) + uMouse * 0.020;
  vec2 C = vec2(0.03, 0.30);
  col += G1 * 0.10 * exp(-length(uv - B) * 4.0);
  col += G2 * 0.06 * exp(-length(uv - T) * 5.0);
  float pd = 1000.0; float pt = 0.0;
  vec2 prev = B;
  for(int i = 1; i <= 14; i++){
    float tt = float(i) / 14.0;
    vec2 cur = bez(B, C, T, tt);
    vec2 sg = cur - prev;
    float hh = clamp(dot(uv - prev, sg) / dot(sg, sg), 0.0, 1.0);
    float dd = length(uv - prev - sg * hh);
    if(dd < pd){ pd = dd; pt = (float(i - 1) + hh) / 14.0; }
    prev = cur;
  }
  float dash = 1.0 - smoothstep(0.45, 0.55, fract(pt * 18.0 - uTime * 1.2));
  col += G1 * (1.0 - smoothstep(0.0012, 0.0012 + 1.5 * w, pd)) * dash * 0.55;
  vec2 tq = uv - T;
  float tr = length(tq);
  float prog = clamp((ph - 0.22) / 0.45, 0.0, 1.0);
  float fillFade = 1.0 - smoothstep(0.86, 0.97, ph);
  float dTrack = abs(tr - 0.105) - 0.007;
  float trackM = 1.0 - smoothstep(-w, w, dTrack);
  col = mix(col, G4 * 1.3, trackM);
  float tn = fract(atan(tq.x, tq.y) / TAU);
  col = mix(col, mix(G1, LIME, prog), trackM * step(tn, prog) * fillFade);
  float dD = sdHex(tq, 0.040) - 0.006;
  vec3 dCol = mix(G4, G1, prog * fillFade);
  col += G1 * 0.25 * prog * fillFade * exp(-max(dD, 0.0) * 30.0);
  col = mix(col, dCol, 1.0 - smoothstep(-w, w, dD));
  float flash = smoothstep(0.67, 0.69, ph) * (1.0 - smoothstep(0.69, 0.80, ph));
  col += LIME * 0.5 * flash * exp(-tr * 10.0);
  col += G1 * 0.22 * (1.0 - smoothstep(-w, w, abs(sdHex(tq, 0.150)) - 0.0012));
  for(int k = 0; k < 3; k++){
    float rt = (ph - 0.20 - float(k) * 0.07) / 0.38;
    if(rt > 0.0 && rt < 1.0){
      float rad = 0.112 + rt * 0.30;
      float dr = abs(length(uv - B) - rad);
      float al = pow(1.0 - rt, 1.6);
      col += G1 * al * (0.55 * (1.0 - smoothstep(0.0, 0.004, dr)) + 0.25 * exp(-dr * 55.0));
    }
  }
  float press = smoothstep(0.17, 0.20, ph) * (1.0 - smoothstep(0.20, 0.28, ph));
  float sc = 1.0 - 0.07 * press;
  vec2 bq = (uv - B) / sc;
  float br = length(bq);
  float Rb = 0.112;
  col += G1 * (0.22 + 0.2 * press) * exp(-max(br - Rb, 0.0) * 14.0);
  float dBtn = br - Rb;
  vec3 btnCol = mix(G3 * 0.9, G1, smoothstep(-Rb, Rb, bq.y * 0.8 + bq.x * 0.5));
  btnCol += vec3(0.6, 0.9, 0.75) * exp(-length(bq - vec2(-0.04, 0.05)) * 22.0) * 0.55;
  btnCol = mix(btnCol, G2, smoothstep(Rb - 0.012, Rb, br) * 0.6);
  float btnM = 1.0 - smoothstep(-w, w, dBtn);
  col = mix(col, btnCol, btnM);
  col = mix(col, BG0, 0.25 * (1.0 - smoothstep(0.0, 0.003, abs(br - (Rb - 0.02)))) * btnM);
  float dIcon = sdDollar(bq / 0.056) * 0.056 - 0.0075;
  col = mix(col, vec3(0.02, 0.10, 0.07), 1.0 - smoothstep(-w, w, dIcon));
  for(int i = 0; i < 6; i++){
    float fi = float(i);
    float tt = (ph - 0.21 - fi * 0.05) / 0.26;
    if(tt > 0.0 && tt < 1.0){
      float te = tt * tt * (3.0 - 2.0 * tt);
      vec2 cp = bez(B, C, T, te);
      float cr = 0.021 * (1.0 - 0.3 * te);
      float dc = length(uv - cp) - cr;
      float fade = smoothstep(0.0, 0.08, tt) * (1.0 - smoothstep(0.88, 1.0, tt));
      vec3 cc = mix(LIME, G2, fract(fi * 0.37));
      for(int j = 1; j < 5; j++){
        float tj = max(te - 0.035 * float(j), 0.0);
        vec2 pj = bez(B, C, T, tj);
        float dj = length(uv - pj) - cr * (1.0 - 0.17 * float(j));
        col += cc * 0.35 * (1.0 - 0.22 * float(j)) * (1.0 - smoothstep(-w, w, dj)) * fade;
      }
      col += cc * 0.15 * exp(-max(dc, 0.0) * 70.0) * fade;
      float coinM = 1.0 - smoothstep(-w, w, dc);
      col = mix(col, cc, coinM * fade);
      float gd = glyphD((uv - cp) / cr, mod(fi, 3.0)) * cr;
      col = mix(col, vec3(0.03, 0.16, 0.10), (1.0 - smoothstep(-w, w, gd)) * coinM * 0.85 * fade);
    }
  }
  float appr = easeOut(ph / 0.17);
  vec2 fpos = B + vec2(0.06, -0.085) * (1.0 - appr) + vec2(0.012, -0.015);
  float fAlpha = smoothstep(0.0, 0.05, ph) * (1.0 - smoothstep(0.24, 0.34, ph));
  float fr = length(uv - fpos);
  float fs = 1.0 - 0.15 * press;
  col = mix(col, vec3(0.85, 1.0, 0.93), 0.35 * fAlpha * (1.0 - smoothstep(0.022 * fs - w, 0.022 * fs + w, fr)));
  col += G2 * 0.5 * fAlpha * (1.0 - smoothstep(0.0, 0.0035, abs(fr - 0.034 * fs)));
  gl_FragColor = vec4(finish(col, uv), 1.0);
}`;

/* ---------- scene 3: launch a strategy ---------- */
const LAUNCH = `
float rocketBody(vec2 p){
  float nose = clamp((0.20 - p.y) / 0.18, 0.0, 1.0);
  float hw = (p.y > 0.02) ? 0.058 * pow(nose, 0.62) : 0.058;
  return max(abs(p.x) - hw, max(p.y - 0.20, -0.145 - p.y));
}
float streaks(vec2 uv, float cols, float speed, float seed){
  float cx = uv.x * cols;
  float id = floor(cx);
  float rnd = hash(vec2(id, seed));
  float rnd2 = hash(vec2(id, seed + 7.3));
  float xx = abs(fract(cx) - 0.5);
  float lineW = 1.0 - smoothstep(0.04, 0.16, xx);
  float yy = fract(uv.y * 0.9 + uTime * speed * (0.7 + 0.6 * rnd2) + rnd * 7.0);
  float len = 0.10 + 0.08 * rnd;
  float tail = 1.0 - smoothstep(0.0, len, yy);
  tail = tail * tail * smoothstep(0.0, 0.01, yy);
  return lineW * tail * step(0.6, rnd);
}
vec3 drawRing(vec3 col, vec2 uv, vec2 oc, float front){
  float w = aa();
  vec2 q = rot(0.12) * (uv - oc);
  vec2 ab = vec2(0.30, 0.075);
  float k0 = length(q / ab);
  float k1 = length(q / (ab * ab));
  float d = k0 * (k0 - 1.0) / max(k1, 0.0001);
  float fw = 1.0 - smoothstep(-0.02, 0.02, q.y);
  float wgt = (front > 0.5) ? fw : (1.0 - fw);
  float a = (1.0 - smoothstep(0.0012, 0.0012 + 2.0 * w, abs(d))) * wgt;
  col += mix(G3 * 0.6, G1, fw) * a * 0.9;
  col += G1 * 0.08 * wgt * exp(-abs(d) * 60.0);
  return col;
}
vec3 drawNodes(vec3 col, vec2 uv, vec2 oc, float front){
  float w = aa();
  for(int i = 0; i < 5; i++){
    float fi = float(i);
    float a = uTime * 0.55 + fi * TAU / 5.0;
    float sa = sin(a);
    float isFront = step(sa, 0.0);
    if(abs(isFront - front) < 0.5){
      vec2 lp = vec2(cos(a) * 0.30, sa * 0.075);
      vec2 pos = oc + rot(-0.12) * lp;
      float sz = (0.009 + 0.013 * hash(vec2(fi, 9.0))) * (1.0 - 0.25 * sa);
      float d = length(uv - pos) - sz;
      vec3 nc = (i == 1) ? LIME : mix(G1, G2, fract(fi * 0.43));
      float depth = 0.55 + 0.45 * isFront;
      col += nc * 0.35 * depth * exp(-max(d, 0.0) * 40.0);
      col = mix(col, nc * depth, 1.0 - smoothstep(-w, w, d));
    }
  }
  return col;
}
void main(){
  vec2 uv = frameUV();
  float w = aa();
  vec3 col = background(uv);
  vec2 pcn = uv - vec2(0.0, -1.42);
  float dp = length(pcn) - 0.98;
  float inPl = 1.0 - smoothstep(-w, w, dp);
  col += G1 * 0.35 * exp(-max(dp, 0.0) * 26.0) * (1.0 - inPl);
  vec3 plc = mix(vec3(0.012, 0.05, 0.036), G4 * 0.55, exp(-max(-dp, 0.0) * 14.0));
  plc += G1 * 0.10 * fbm(uv * vec2(5.0, 14.0) + vec2(uTime * 0.02, 0.0)) * exp(-max(-dp, 0.0) * 18.0);
  col = mix(col, plc, inPl);
  col += G2 * 0.5 * (1.0 - smoothstep(0.0, 2.5 * w, abs(dp)));
  float sMask = 0.2 + 0.8 * smoothstep(0.06, 0.38, abs(uv.x));
  float st = streaks(uv, 34.0, 0.9, 1.0) * 0.9 + streaks(uv, 56.0, 1.5, 4.0) * 0.6;
  col += G2 * st * sMask * 0.55 * (1.0 - inPl);
  vec2 rc = vec2(0.0, 0.10 + 0.008 * sin(uTime * 1.7)) + uMouse * vec2(0.015, 0.010);
  vec2 oc = rc + vec2(0.0, -0.04);
  col = drawRing(col, uv, oc, 0.0);
  col = drawNodes(col, uv, oc, 0.0);
  vec2 p = rot(-uMouse.x * 0.08 + 0.02 * sin(uTime * 0.9)) * (uv - rc);
  float fl = -0.165 - p.y;
  float Lf = 0.26 + 0.05 * noise(vec2(uTime * 8.0, 1.7));
  float fu = fl / Lf;
  float xw = p.x + 0.010 * (noise(vec2(p.y * 28.0 - uTime * 13.0, 3.1)) - 0.5) * 2.0 * clamp(fu, 0.0, 1.0);
  float fhw = 0.036 * pow(clamp(1.0 - fu, 0.0, 1.0), 0.85);
  float dF = abs(xw) - fhw;
  float fm = (1.0 - smoothstep(-w, w * 2.0, dF)) * step(0.0, fl) * (1.0 - smoothstep(0.92, 1.0, fu));
  float dCore = abs(xw) - fhw * 0.45;
  float cm = (1.0 - smoothstep(-w, w * 2.0, dCore)) * step(0.0, fl) * (1.0 - smoothstep(0.6, 0.85, fu));
  col += G1 * 0.30 * exp(-length(p - vec2(0.0, -0.21)) * 8.0);
  col += G1 * 0.25 * exp(-max(dF, 0.0) * 28.0) * step(0.0, fl) * (1.0 - clamp(fu, 0.0, 1.0));
  col = mix(col, G1, fm * 0.92);
  col = mix(col, mix(LIME, vec3(1.0, 1.0, 0.9), 0.55), cm);
  for(int i = 0; i < 8; i++){
    float fi = float(i);
    float life = fract(uTime * 0.8 + hash(vec2(fi, 5.0)));
    vec2 sp = vec2((hash(vec2(fi, 2.0)) - 0.5) * 0.05 * (1.0 + life * 2.0), -0.2 - life * 0.32);
    float ds = length(p - sp) - 0.0035 * (1.0 - life);
    col += LIME * (1.0 - life) * (1.0 - smoothstep(0.0, 0.003, ds)) * 0.9;
  }
  float dFin = sdTriangle(vec2(abs(p.x), p.y), vec2(0.048, -0.02), vec2(0.122, -0.15), vec2(0.048, -0.15));
  vec3 finCol = mix(G3, G1, smoothstep(-0.15, -0.02, p.y)) * ((p.x < 0.0) ? 1.0 : 0.75);
  col = mix(col, finCol, 1.0 - smoothstep(-w, w, dFin));
  float dB = rocketBody(p);
  float mB = 1.0 - smoothstep(-w, w, dB);
  vec3 bodyCol = mix(vec3(0.86, 1.0, 0.93), vec3(0.28, 0.78, 0.58), smoothstep(-0.02, 0.06, p.x));
  float band = smoothstep(-0.117, -0.113, p.y) * (1.0 - smoothstep(-0.092, -0.088, p.y));
  bodyCol = mix(bodyCol, G3 * 0.7, band);
  float noseM = smoothstep(0.085, 0.09, p.y);
  bodyCol = mix(bodyCol, mix(G1, vec3(0.10, 0.70, 0.50), smoothstep(-0.02, 0.04, p.x)), noseM);
  col = mix(col, bodyCol, mB);
  float dN = sdRoundBox(p - vec2(0.0, -0.16), vec2(0.034, 0.018), 0.008);
  col = mix(col, vec3(0.05, 0.22, 0.16), 1.0 - smoothstep(-w, w, dN));
  vec2 wp = p - vec2(0.0, 0.045);
  float dW = length(wp) - 0.030;
  col = mix(col, G3, 1.0 - smoothstep(-w, w, dW));
  float dG = length(wp) - 0.022;
  vec3 glass = mix(vec3(0.02, 0.14, 0.10), vec3(0.10, 0.55, 0.42), smoothstep(-0.02, 0.02, wp.y - wp.x * 0.5));
  col = mix(col, glass, 1.0 - smoothstep(-w, w, dG));
  col += vec3(0.8, 1.0, 0.9) * 0.7 * exp(-length(wp - vec2(-0.008, 0.009)) * 120.0) * (1.0 - smoothstep(-w, w, dG));
  col = drawRing(col, uv, oc, 1.0);
  col = drawNodes(col, uv, oc, 1.0);
  gl_FragColor = vec4(finish(col, uv), 1.0);
}`;

/* ---------- scene 4: discover strategies ---------- */
const DISCOVER = `
float blipAng(float k){ return k * 2.399 + 0.5; }
float blipRad(float k){ return 0.07 + 0.26 * fract(k * 0.618 + 0.25); }
void main(){
  vec2 uv = frameUV();
  float w = aa();
  vec2 q = uv - uMouse * 0.010;
  float r = length(q);
  float pa = atan(q.x, q.y);
  vec3 col = background(uv);
  col += G1 * 0.08 * exp(-r * 3.5);
  float Rout = 0.38;
  float inDisc = 1.0 - smoothstep(Rout - w, Rout + w, r);
  col = mix(col, vec3(0.020, 0.085, 0.062), inDisc * 0.8);
  for(int i = 1; i <= 4; i++){
    float dr = abs(r - float(i) * 0.095);
    float amt = (i == 4) ? 0.5 : 0.22;
    col += G1 * amt * (1.0 - smoothstep(0.0, 2.0 * w, dr));
  }
  col += G1 * 0.14 * (1.0 - smoothstep(0.0, 2.0 * w, abs(q.x))) * inDisc;
  col += G1 * 0.14 * (1.0 - smoothstep(0.0, 2.0 * w, abs(q.y))) * inDisc;
  float spoke = abs(fract(pa / TAU * 12.0 + 0.5) - 0.5) / 12.0 * TAU * r;
  col += G1 * 0.06 * (1.0 - smoothstep(0.0, 2.0 * w, spoke)) * inDisc;
  float as = mod(uTime * 0.85, TAU);
  float dl = mod(as - pa, TAU);
  col += G1 * 0.28 * exp(-dl * 1.8) * inDisc;
  col += G2 * 0.8 * (1.0 - smoothstep(0.0, 2.5 * w, dl * r)) * inDisc;
  float tt = pa / TAU * 72.0;
  float tidx = floor(tt + 0.5);
  float tf = abs(tt - tidx) * (TAU * r / 72.0);
  float isMajor = step(mod(tidx, 6.0), 0.5);
  float isN = step(abs(tidx), 0.5);
  float tlen = mix(0.012, 0.028, isMajor);
  float inBand = step(Rout + 0.012, r) * (1.0 - step(Rout + 0.012 + tlen, r));
  float tw = mix(0.0012, 0.0022, isMajor);
  float tick = (1.0 - smoothstep(tw, tw + w, tf)) * inBand;
  vec3 tcol = mix(G1 * 0.75, G2, isMajor);
  tcol = mix(tcol, LIME, isN);
  col += tcol * tick * (0.45 + 0.9 * exp(-dl * 1.5));
  float ksel = mod(floor(uTime / 2.4), 7.0);
  float knext = mod(ksel + 1.0, 7.0);
  float easeS = smoothstep(0.78, 1.0, fract(uTime / 2.4));
  float aS = blipAng(ksel); float aN = blipAng(knext);
  float da = mod(aN - aS + PI, TAU) - PI;
  float aSel = aS + da * easeS;
  float rSel = mix(blipRad(ksel), blipRad(knext), easeS);
  vec2 selP = rSel * vec2(sin(aSel), cos(aSel));
  for(int i = 0; i < 7; i++){
    float fi = float(i);
    float a = blipAng(fi);
    float rad = blipRad(fi);
    float sz = 0.008 + 0.010 * hash(vec2(fi, 3.0));
    vec2 bp = rad * vec2(sin(a), cos(a));
    float dlb = mod(as - mod(a, TAU), TAU);
    float lit = exp(-dlb * 0.9);
    float d = length(q - bp) - sz;
    vec3 bcol = mix(G1, LIME, smoothstep(0.012, 0.017, sz));
    col = mix(col, bcol * (0.55 + 0.7 * lit), 1.0 - smoothstep(-w, w, d));
    col += bcol * 0.35 * lit * exp(-max(d, 0.0) * 45.0);
    float pg = clamp(dlb / 1.2, 0.0, 1.0);
    float ringD = abs(length(q - bp) - (sz + 0.006 + 0.03 * pg));
    col += bcol * 0.6 * (1.0 - pg) * (1.0 - smoothstep(0.0, 2.0 * w, ringD));
  }
  float ls = max(length(selP), 0.001);
  float prm = clamp(dot(q, selP) / (ls * ls), 0.0, 1.0);
  float dL = length(q - selP * prm);
  float dashL = 1.0 - smoothstep(0.45, 0.55, fract(prm * ls * 70.0 - uTime * 1.5));
  col += LIME * 0.5 * (1.0 - smoothstep(0.0012, 0.0012 + 1.5 * w, dL)) * dashL * inDisc;
  vec2 rp = q - selP;
  float hh = 0.034 + 0.004 * sin(uTime * 5.0);
  float dFrame = abs(sdBox(rp, vec2(hh)));
  float cornerM = step(hh * 0.45, abs(rp.x)) * step(hh * 0.45, abs(rp.y));
  col += LIME * 0.95 * (1.0 - smoothstep(0.0012, 0.0012 + 1.5 * w, dFrame)) * cornerM;
  vec2 dir = vec2(sin(aSel), cos(aSel));
  vec2 perp = vec2(cos(aSel), -sin(aSel));
  vec2 nq = vec2(dot(q, perp), dot(q, dir));
  float dT = sdTriangle(nq, vec2(-0.013, 0.0), vec2(0.013, 0.0), vec2(0.0, 0.25));
  vec3 nc = (nq.x < 0.0) ? LIME : LIME * 0.7;
  col = mix(col, nc, 1.0 - smoothstep(-w, w, dT));
  float dT2 = sdTriangle(nq, vec2(-0.013, 0.0), vec2(0.013, 0.0), vec2(0.0, -0.07));
  col = mix(col, G3 * 1.2, 1.0 - smoothstep(-w, w, dT2));
  col = mix(col, BG0, 1.0 - smoothstep(-w, w, r - 0.024));
  col += G2 * (1.0 - smoothstep(0.0, 2.0 * w, abs(r - 0.024)));
  col = mix(col, G1, 1.0 - smoothstep(-w, w, r - 0.008));
  gl_FragColor = vec4(finish(col, uv), 1.0);
}`;

const SCENES: Record<FeatureSceneName, string> = { portfolio: PORTFOLIO, deposit: DEPOSIT, launch: LAUNCH, discover: DISCOVER };
const STATIC_T: Record<FeatureSceneName, number> = { portfolio: 2.4, deposit: 1.5, launch: 1.2, discover: 3.2 };

export const FEATURE_SCENE_LABELS: Record<FeatureSceneName, string> = {
  portfolio: "A portfolio dashboard: a block chain strip, a donut allocation chart above four animated holding bars",
  deposit: "A glowing deposit button being tapped, sending coins along a path into a strategy that fills up",
  launch: "A rocket climbing above a planet, circled by a ring of allocation nodes",
  discover: "A radar compass sweeping across strategy markers while a needle points to the best one",
};

/* ---------- renderer per canvas, one shared loop ---------- */
type Renderer = { visible: boolean; render: (now: number) => void };
const active = new Set<Renderer>();
let raf = 0;
let reduceMotion = false;

function frame(now: number) {
  raf = 0;
  let any = false;
  active.forEach((r) => {
    if (r.visible) {
      r.render(now);
      any = true;
    }
  });
  if (any && !reduceMotion && !document.hidden) raf = requestAnimationFrame(frame);
}
function kick() {
  if (!raf && !reduceMotion && typeof document !== "undefined" && !document.hidden) raf = requestAnimationFrame(frame);
}

export default function FeatureScene({
  scene,
  pointerTarget,
  className = "",
  onFail,
  frame = [0, 0, 1],
}: {
  frame?: [number, number, number]; // [offsetX, offsetY, zoom]: offsets in canvas-height units (y up), zoom < 1 shrinks
  scene: FeatureSceneName;
  pointerTarget?: React.RefObject<HTMLElement | null>;
  className?: string;
  onFail?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const coveredRef = useCoveredRef();
  // Uncovered again: restart the shared loop if it stopped while this was the only scene.
  const covered = coveredRef.current;
  useEffect(() => {
    if (!covered) kick();
  }, [covered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {}

    const fail = (msg?: string) => {
      if (msg) console.error(`[FeatureScene:${scene}] ${msg}`);
      setFailed(true);
      onFail?.();
    };

    let gl: WebGLRenderingContext | null = null;
    let uRes: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uMouse: WebGLUniformLocation | null = null;
    let uFrame: WebGLUniformLocation | null = null;
    let ok = false;
    let w = 2;
    let h = 2;
    const t0 = performance.now();
    const m = { tx: 0, ty: 0, x: 0, y: 0 };

    const build = () => {
      ok = false;
      gl =
        (canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }) as WebGLRenderingContext | null) ||
        (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
      if (!gl) return fail();
      const g = gl;
      const compile = (type: number, src: string) => {
        const s = g.createShader(type)!;
        g.shaderSource(s, src);
        g.compileShader(s);
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) {
          const log = g.getShaderInfoLog(s);
          g.deleteShader(s);
          throw new Error(log || "shader compile failed");
        }
        return s;
      };
      try {
        const prog = g.createProgram()!;
        g.attachShader(prog, compile(g.VERTEX_SHADER, VERT));
        g.attachShader(prog, compile(g.FRAGMENT_SHADER, COMMON + "\n" + SCENES[scene]));
        g.bindAttribLocation(prog, 0, "aPos");
        g.linkProgram(prog);
        if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(prog) || "link failed");
        g.useProgram(prog);
        const buf = g.createBuffer();
        g.bindBuffer(g.ARRAY_BUFFER, buf);
        g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
        g.enableVertexAttribArray(0);
        g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
        uRes = g.getUniformLocation(prog, "uRes");
        uTime = g.getUniformLocation(prog, "uTime");
        uMouse = g.getUniformLocation(prog, "uMouse");
        uFrame = g.getUniformLocation(prog, "uFrame");
        ok = true;
      } catch (e) {
        fail((e as Error).message);
      }
    };

    const resize = () => {
      // Layout size, not getBoundingClientRect: a parent's scale transform (the stacked cards
      // shrink as they are covered) must not resize, and so blank, the canvas.
      const rect = { width: canvas.clientWidth, height: canvas.clientHeight };
      const dpr = capDpr(2);
      let cw = Math.max(2, Math.round(rect.width * dpr));
      let ch = Math.max(2, Math.round(rect.height * dpr));
      while (cw * ch > 1600000) {
        cw = Math.round(cw * 0.9);
        ch = Math.round(ch * 0.9);
      }
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      w = cw;
      h = ch;
    };

    const time = (now: number) => (reduceMotion ? STATIC_T[scene] : (now - t0) / 1000);
    const draw = (t: number) => {
      if (!ok || !gl) return;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uMouse, reduceMotion ? 0 : m.x, reduceMotion ? 0 : m.y);
      const [fx, fy, fz] = frameRef.current;
      gl.uniform3f(uFrame, fx, fy, fz || 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let inView = false;
    const renderer: Renderer = {
      get visible() {
        return inView && !coveredRef.current;
      },
      render(now) {
        m.x += (m.tx - m.x) * 0.08;
        m.y += (m.ty - m.y) * 0.08;
        draw(time(now));
      },
    };

    build();
    if (!ok) return;
    resize();
    draw(time(performance.now()));
    active.add(renderer);

    const onLost = (e: Event) => {
      e.preventDefault();
      ok = false;
    };
    const onRestored = () => {
      build();
      resize();
      draw(time(performance.now()));
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const target = pointerTarget?.current || canvas;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      m.tx = Math.max(-1.5, Math.min(1.5, ((e.clientX - r.left) / r.width - 0.5) * 2));
      m.ty = Math.max(-1.5, Math.min(1.5, -((e.clientY - r.top) / r.height - 0.5) * 2));
      kick();
    };
    const onLeave = () => {
      m.tx = 0;
      m.ty = 0;
      kick();
    };
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerleave", onLeave);

    const ro = new ResizeObserver(() => {
      resize();
      draw(time(performance.now()));
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([en]) => {
        inView = en.isIntersecting;
        kick();
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);
    document.addEventListener("visibilitychange", kick);

    return () => {
      active.delete(renderer);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", kick);
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      releaseWhenDetached(canvas);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  if (failed) return null;
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={FEATURE_SCENE_LABELS[scene]}
      className={`block size-full touch-pan-y ${className}`}
    />
  );
}
