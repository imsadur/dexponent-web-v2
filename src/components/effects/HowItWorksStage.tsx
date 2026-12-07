"use client";

// Port of "How it works — animated flows.html": one animated three.js scene per step.
// Investors: pick a DTF, deposit, NAV grows, reinvest/withdraw after lock-in, track and manage
// the portfolio (our addition, in the same style).
// Managers: verify, pick a template, configure, launch (rocket), manage.
// Scenes are kept as authored; our changes: brand green #3DC486 for the accent (surfaces keep
// the file's green-tinted greys), Geist only (the file's Geist Mono labels are Geist with
// tracking), the step is controlled by the card's timeline (`step` prop, `onStepEnd` when a
// scene finishes), the canvas is sized to its box, rendering pauses off screen / in hidden
// tabs, and everything is disposed on unmount. Reduced motion shows each step's settled frame.
// Without WebGL it calls `onFail`.

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GeistSans } from "geist/font/sans";
import { releaseWhenDetached } from "../../lib/webgl";
import { capDpr } from "../../lib/perf";
import { useCoveredRef } from "../../lib/covered";

import { STEP_DURATION, type StageKind } from "./sceneConfig";
export { STEP_DURATION, type StageKind };

const FONT = GeistSans.style.fontFamily;
const MONO = "mono"; // sentinel: Geist with label tracking
const SANS = undefined;
const G = "61,196,134"; // brand green as rgb()
const C = {
  card: "#071a13", card2: "#0c261b", line: "rgba(120,255,195,.16)", text: "#e4f6ec", muted: "#8fb3a2",
  green: "#3dc486", greenD: `rgba(${G},.12)`, greenB: `rgba(${G},.5)`, teal: "#80ffc7", lime: "#c7ff6b",
  bar: "#0f3324", red: "#fb7185", ink: "#04100b",
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eo = (t: number) => 1 - Math.pow(1 - t, 3);
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eback = (t: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const bump = (l: number) => (l > 0 && l < 1 ? Math.min(1, l * 6, (1 - l) * 6) : 0);
function bez(ax, ay, bx, by, lift, t) { const mx = (ax + bx) / 2, my = (ay + by) / 2 + lift, u = 1 - t; return [u * u * ax + 2 * u * t * mx + t * t * bx, u * u * ay + 2 * u * t * my + t * t * by]; }

const trackOf = (font?: string, track?: number) => track ?? (font === MONO ? 0.07 : 0);
function setFont(ctx: CanvasRenderingContext2D, weight, px, font?, track?) {
  ctx.font = `${weight} ${px}px ${FONT}`;
  (ctx as any).letterSpacing = `${trackOf(font, track) * px}px`;
}
function rrPath(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function painter(ctx: CanvasRenderingContext2D, s: number) {
  return {
    ctx, s,
    rr(x, y, w, h, r, fill?, stroke?, lw = 0.014, dash?) { ctx.save(); rrPath(ctx, x * s, y * s, w * s, h * s, r * s); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw * s; if (dash) ctx.setLineDash(dash.map((d) => d * s)); ctx.stroke(); } ctx.restore(); },
    t(str, x, y, o: any = {}) { const { size = 0.2, weight = 500, font, color = C.text, align = "left", track } = o; ctx.save(); setFont(ctx, weight, size * s, font, track); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(str, x * s, y * s); ctx.restore(); },
    c(x, y, r, fill?, stroke?, lw = 0.014) { ctx.save(); ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw * s; ctx.stroke(); } ctx.restore(); },
    arc(x, y, r, a0, a1, color, lw = 0.02) { ctx.save(); ctx.beginPath(); ctx.arc(x * s, y * s, r * s, a0, a1); ctx.strokeStyle = color; ctx.lineWidth = lw * s; ctx.lineCap = "round"; ctx.stroke(); ctx.restore(); },
    poly(pts, color, lw = 0.02, close = false, fill?, dash?) { ctx.save(); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s))); if (close) ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (color) { ctx.strokeStyle = color; ctx.lineWidth = lw * s; ctx.lineJoin = "round"; ctx.lineCap = "round"; if (dash) ctx.setLineDash(dash.map((d) => d * s)); ctx.stroke(); } ctx.restore(); },
    w(str, size, weight = 500, font?) { ctx.save(); setFont(ctx, weight, size * s, font); const m = ctx.measureText(str).width / s; ctx.restore(); return m; },
  };
}
type P = ReturnType<typeof painter>;

// Everything that owns GPU resources lives in a kit, one per stage, so two stages never
// share a texture and each can dispose its own.
function makeKit(reduced: boolean) {
  const M = reduced ? 0 : 1;
  const PPU = 112 * Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  let RO = 0;
  const ro = <T extends THREE.Object3D>(m: T) => { m.renderOrder = RO++; return m; };
  const textures: THREE.Texture[] = [];
  const canvasTex = (cv: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; textures.push(t); return t; };
  const mctx = document.createElement("canvas").getContext("2d")!;
  const tw = (str, size, weight = 500, font?) => { setFont(mctx, weight, size * 100, font); return mctx.measureText(str).width / 100; };

  function plane(w, h, draw: (p: P, w: number, h: number) => void) {
    const cv = document.createElement("canvas"); cv.width = Math.ceil(w * PPU); cv.height = Math.ceil(h * PPU);
    const ctx = cv.getContext("2d")!; const pp = painter(ctx, PPU); draw(pp, w, h);
    const tex = canvasTex(cv);
    const m: any = ro(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })));
    m.redraw = (fn) => { ctx.clearRect(0, 0, cv.width, cv.height); fn(pp, w, h); tex.needsUpdate = true; };
    return m;
  }
  function basicMesh(geo, color, op = 1) { const m = ro(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }))); m.userData.base = op; return m; }
  let gt: THREE.Texture;
  function glowTex() { if (gt) return gt; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.22, "rgba(255,255,255,.4)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return (gt = canvasTex(c)); }
  function glow(size, color = C.green, op = 0.5) { const m = ro(new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex(), color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }))); m.userData.base = op; return m; }
  function pill(str, o: any = {}) { const { size = 0.13, color = C.green, bg = C.greenD, border = C.greenB, font = MONO, weight = 600, padX = 0.2, h = 0.42 } = o; const w = tw(str, size, weight, font) + padX * 2; return plane(w, h, (p) => { p.rr(0.01, 0.01, w - 0.02, h - 0.02, (h - 0.02) / 2, bg, border, 0.014); p.t(str, w / 2, h / 2 + 0.005, { size, color, font, weight, align: "center" }); }); }
  function label(str, o: any = {}) { const { size = 0.13, color = C.muted, font = MONO, weight = 500 } = o; const w = tw(str, size, weight, font) + 0.12, h = size * 2.2; return plane(w, h, (p) => p.t(str, w / 2, h / 2, { size, color, font, weight, align: "center" })); }
  function cardBg(p: P, w, h, accent = false) {
    const ctx = p.ctx, s = p.s; ctx.save(); rrPath(ctx, 0.015 * s, 0.015 * s, (w - 0.03) * s, (h - 0.03) * s, 0.16 * s);
    const g = ctx.createLinearGradient(0, 0, 0, h * s); g.addColorStop(0, accent ? "#0b2e20" : "#0a2219"); g.addColorStop(1, accent ? "#072016" : "#05150f");
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = accent ? `rgba(${G},.65)` : `rgba(${G},.26)`; ctx.lineWidth = (accent ? 0.022 : 0.014) * s; ctx.stroke(); ctx.restore();
  }
  function tile(p: P, x, y, sz = 0.46) { p.rr(x, y, sz, sz, 0.1, C.card2, C.line, 0.01); }
  function iconWallet(p: P, x, y) { tile(p, x, y); p.rr(x + 0.09, y + 0.12, 0.28, 0.22, 0.04, null, C.green, 0.024); p.rr(x + 0.24, y + 0.18, 0.13, 0.1, 0.03, null, C.green, 0.024); }
  function iconLock(p: P, x, y) { tile(p, x, y); p.rr(x + 0.12, y + 0.21, 0.22, 0.17, 0.03, null, C.green, 0.024); p.arc(x + 0.23, y + 0.21, 0.075, Math.PI, 0, C.green, 0.024); }
  function baseChip(p: P, xr, y) { const w = p.w("Base", 0.13, 600) + 0.5; const x = xr - w; p.rr(x, y, w, 0.32, 0.16, "rgba(0,82,255,.14)", "rgba(80,140,255,.55)"); p.c(x + 0.17, y + 0.16, 0.075, "#0052ff"); p.t("Base", x + 0.31, y + 0.165, { size: 0.13, weight: 600, color: "#c9dbff" }); }
  function iconDraw(p: P, ic, x, y, sz = 0.62) {
    p.rr(x, y, sz, sz, 0.12, C.card2, C.line, 0.01); const k = sz / 0.62;
    if (ic === "bars") { [0.2, 0.34, 0.26].forEach((h, j) => p.rr(x + (0.13 + j * 0.13) * k, y + (0.5 - h) * k, 0.08 * k, h * k, 0.02, C.green)); }
    else if (ic === "wave") { const pts: number[][] = []; for (let j = 0; j <= 24; j++) pts.push([x + (0.1 + (j / 24) * 0.42) * k, y + (0.31 + Math.sin((j / 24) * Math.PI * 2) * 0.13) * k]); p.poly(pts, C.green, 0.03); }
    else { const nd = [[x + 0.17 * k, y + 0.2 * k], [x + 0.45 * k, y + 0.24 * k], [x + 0.3 * k, y + 0.45 * k]]; p.poly([nd[0], nd[1], nd[2], nd[0]], C.green, 0.022); nd.forEach(([a, b]) => p.c(a, b, 0.055 * k, C.green)); }
  }

  const coinTex: Record<string, THREE.Texture> = {};
  function coinTexture(kind) {
    if (coinTex[kind]) return coinTex[kind];
    const cv = document.createElement("canvas"); cv.width = cv.height = Math.ceil(0.4 * PPU); const p = painter(cv.getContext("2d")!, PPU);
    if (kind === "usdc") { p.c(0.2, 0.2, 0.18, C.green); p.c(0.2, 0.2, 0.135, null, "rgba(4,16,11,.35)", 0.02); p.t("$", 0.2, 0.21, { size: 0.19, weight: 700, color: C.ink, align: "center" }); }
    else if (kind === "share") { p.c(0.2, 0.2, 0.17, "#10201c", C.teal, 0.03); p.t("S", 0.2, 0.21, { size: 0.17, weight: 700, color: C.teal, align: "center" }); }
    else { p.c(0.2, 0.2, 0.17, "#0f1f16", C.green, 0.03); p.t("%", 0.2, 0.21, { size: 0.16, weight: 700, color: C.green, align: "center" }); }
    return (coinTex[kind] = canvasTex(cv));
  }
  function coin(kind, size = 0.36) {
    const g = new THREE.Group(); const gl = glow(size * 2.5, kind === "share" ? C.teal : C.green, 0.35);
    const m = ro(new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: coinTexture(kind), transparent: true, depthWrite: false })));
    g.add(gl, m); g.userData.face = m; g.userData.alpha = 0; return g;
  }
  function makeCursor() {
    const rip = basicMesh(new THREE.RingGeometry(0.2, 0.235, 48), C.green, 0.9);
    const cur = plane(0.5, 0.6, (p) => p.poly([[0.06, 0.05], [0.06, 0.49], [0.17, 0.39], [0.25, 0.56], [0.33, 0.52], [0.25, 0.35], [0.41, 0.35]], "#0b0f14", 0.03, true, "#f5f7fa"));
    return {
      rip, cur,
      set(x, y, click, alpha, ripT) {
        cur.position.set(x + 0.19, y - 0.25, 1.2); cur.scale.setScalar(1 - 0.18 * Math.sin(Math.PI * click)); cur.userData.alpha = alpha;
        rip.position.set(x, y, 1.1); rip.scale.setScalar(1 + ripT * 3.5); rip.userData.alpha = ripT > 0 && ripT < 1 ? 1 - ripT : 0;
      },
    };
  }
  function ribbon(pts, thick, color) {
    const n = pts.length, pos = new Float32Array(n * 6), idx: number[] = [];
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; const nx = ((-dy / L) * thick) / 2, ny = ((dx / L) * thick) / 2; pos.set([pts[i][0] + nx, pts[i][1] + ny, 0, pts[i][0] - nx, pts[i][1] - ny, 0], i * 6); }
    for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
    return basicMesh(geo, color, 1);
  }
  function areaMesh(pts, baseY, color, op) {
    const n = pts.length, pos = new Float32Array(n * 6), idx: number[] = [];
    for (let i = 0; i < n; i++) pos.set([pts[i][0], pts[i][1], 0, pts[i][0], baseY, 0], i * 6);
    for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
    return basicMesh(geo, color, op);
  }

  /* ================= INVESTOR STEPS ================= */
  function lp1() {
    const g = new THREE.Group(), W = 2.9, H = 3.3, SEL = 1;
    const D = [{ n: "Index DTF", tag: "BLUE-CHIP BASKET", r: "+9.2%", tvl: "$12.8M", dd: "−4.1%", k: 0.8 },
      { n: "Spot DTF", tag: "MOMENTUM SPOT", r: "+18.4%", tvl: "$4.2M", dd: "−7.9%", k: 1.5 },
      { n: "Perp DTF", tag: "DELTA-NEUTRAL", r: "+12.7%", tvl: "$6.5M", dd: "−2.3%", k: 1.1 }];
    const items = D.map((d, i) => {
      const h = new THREE.Group();
      const gl = glow(W * 1.8, C.green, 0.3); gl.position.z = -0.05;
      const base = plane(W, H, (p) => {
        cardBg(p, W, H);
        p.t(d.tag, 0.26, 0.45, { font: MONO, size: 0.12, color: C.muted });
        baseChip(p, W - 0.24, 0.29);
        p.t(d.n, 0.26, 0.95, { size: 0.26, weight: 600 });
        const pts: number[][] = []; for (let j = 0; j <= 44; j++) { const x = 0.26 + (j / 44) * (W - 0.52); const v = (j / 44) * d.k * 0.4 + Math.sin(j * 0.5 + i * 2.1) * 0.07 + Math.sin(j * 1.25 + i) * 0.035; pts.push([x, 2.3 - v]); }
        p.poly([...pts, [W - 0.26, 2.42], [0.26, 2.42]], null, 0, true, `rgba(${G},.08)`); p.poly(pts, C.green, 0.028);
        p.rr(0.26, 2.6, W - 0.52, 0.01, 0, C.line);
        [["30D", d.r, C.green], ["TVL", d.tvl, C.text], ["MAX DD", d.dd, C.text]].forEach(([a, b, c], j) => { const x = 0.26 + j * 0.88; p.t(a, x, 2.86, { font: MONO, size: 0.11, color: C.muted }); p.t(b, x, 3.08, { size: 0.17, weight: 600, color: c }); });
      });
      const ov = plane(W, H, (p) => p.rr(0.02, 0.02, W - 0.04, H - 0.04, 0.16, `rgba(${G},.05)`, C.green, 0.03)); ov.position.z = 0.01;
      h.add(gl, base, ov); h.position.x = (i - 1) * 3.15; g.add(h); return { h, gl, ov };
    });
    const cu = makeCursor(); g.add(cu.rip, cu.cur);
    return {
      group: g, update(p, t) {
        const sel = eio(seg(p, 0.58, 0.78));
        items.forEach((it, i) => {
          const s = i === SEL, intro = eo(seg(p, i * 0.05, 0.2 + i * 0.05));
          it.h.position.y = lerp(-0.7, 0, intro) + Math.sin(t * 1.3 + i * 1.7) * 0.05 * M;
          it.h.rotation.y = (1 - i) * 0.2 * (s ? 1 - sel : 1);
          it.h.position.z = s ? sel * 0.6 : -sel * 0.4;
          it.h.scale.setScalar(s ? 1 + sel * 0.05 : 1 - sel * 0.05);
          it.h.userData.alpha = intro * (s ? 1 : 1 - sel * 0.6);
          it.ov.userData.alpha = s ? sel : 0; it.gl.userData.alpha = s ? sel : 0;
        });
        const mv = eio(seg(p, 0.26, 0.52));
        cu.set(lerp(4.4, 0.35, mv), lerp(-2.7, -0.5, mv), seg(p, 0.52, 0.6), seg(p, 0.22, 0.3) * (1 - seg(p, 0.82, 0.92)), seg(p, 0.55, 0.8));
      },
    };
  }

  function lp2() {
    const g = new THREE.Group(), W = 2.9, H = 2.0;
    const vg = glow(5, C.green, 0.35); vg.position.set(3.5, 0, -0.1);
    const wallet = plane(W, H, (p) => { cardBg(p, W, H); iconWallet(p, 0.3, 0.3); p.t("Web3 Wallet", 0.9, 0.53, { size: 0.22, weight: 600 }); p.t("0x7a3f…2c9e", 0.3, 1.02, { size: 0.14, color: C.muted }); p.t("BALANCE", 0.3, 1.38, { font: MONO, size: 0.11, color: C.muted }); p.t("5,000.00 USDC", 0.3, 1.64, { size: 0.22, weight: 600 }); });
    const vault = plane(W, H, (p) => { cardBg(p, W, H); iconLock(p, 0.3, 0.3); p.t("Audited Vault", 0.9, 0.53, { size: 0.22, weight: 600 }); p.t("ERC-4626 · Spot DTF · Base", 0.3, 1.02, { size: 0.13, color: C.muted }); p.t("TVL", 0.3, 1.38, { font: MONO, size: 0.11, color: C.muted }); p.t("$4,215,880", 0.3, 1.64, { size: 0.22, weight: 600 }); });
    const bar = basicMesh(new THREE.PlaneGeometry(1, 0.035).translate(0.5, 0, 0), C.green, 0.45); bar.position.set(-2.05, 0, 0);
    const pulse = glow(0.7, C.green, 0.9);
    const conn = pill("● CONNECTED"); conn.position.set(-3.5, 1.38, 0.02);
    const lu = label("USDC →"); lu.position.set(0, 1.25, 0);
    const ls = label("← VAULT SHARES", { color: C.teal }); ls.position.set(0, -1.25, 0);
    const dU = pill("−5,000 USDC", { color: C.text, bg: "rgba(255,255,255,.05)", border: C.line }); dU.position.set(-3.5, -1.4, 0);
    const dS = pill("+4,982 SHARES", { color: C.teal, bg: "rgba(128,255,199,.1)", border: "rgba(128,255,199,.45)" }); dS.position.set(-3.5, -1.4, 0.01);
    const cU = [...Array(10)].map(() => coin("usdc")), cS = [...Array(8)].map(() => coin("share"));
    g.add(vg, wallet, vault, bar, pulse, conn, lu, ls, dU, dS, ...cU, ...cS);
    return {
      group: g, update(p, t) {
        const intro = eo(seg(p, 0, 0.14));
        wallet.position.x = lerp(-4.3, -3.5, intro); vault.position.x = lerp(4.3, 3.5, intro);
        wallet.userData.alpha = vault.userData.alpha = intro;
        const gr = eio(seg(p, 0.12, 0.28)); bar.scale.x = Math.max(0.001, 4.1 * gr); bar.userData.alpha = intro;
        pulse.position.set(-2.05 + 4.1 * ((t * 0.6) % 1) * gr, 0, 0.02); pulse.userData.alpha = gr * 0.8;
        const c = seg(p, 0.28, 0.36); conn.scale.setScalar(Math.max(0.001, 0.7 + 0.3 * eback(c))); conn.userData.alpha = c;
        cU.forEach((k, i) => { const l = seg(p, 0.34 + i * 0.028, 0.5 + i * 0.028); const [x, y] = bez(-2.05, 0.25, 2.05, 0.25, 1.9, eio(l)); k.position.set(x, y, 0.3); k.userData.alpha = bump(l); k.userData.face.rotation.y = Math.sin(t * 4 + i) * 0.8 * M; });
        cS.forEach((k, i) => { const l = seg(p, 0.6 + i * 0.03, 0.76 + i * 0.03); const [x, y] = bez(2.05, -0.25, -2.05, -0.25, -1.9, eio(l)); k.position.set(x, y, 0.3); k.userData.alpha = bump(l); k.userData.face.rotation.y = Math.sin(t * 4 + i) * 0.8 * M; });
        lu.userData.alpha = seg(p, 0.34, 0.42) * (1 - seg(p, 0.75, 0.82)); ls.userData.alpha = seg(p, 0.6, 0.68);
        dU.userData.alpha = seg(p, 0.42, 0.5) * (1 - seg(p, 0.64, 0.7));
        const ds = seg(p, 0.74, 0.82); dS.userData.alpha = ds; dS.scale.setScalar(Math.max(0.001, 0.8 + 0.2 * eback(ds)));
        vg.userData.alpha = intro * (0.25 + 0.75 * Math.sin(Math.PI * seg(p, 0.4, 0.8)));
      },
    };
  }

  function lp3() {
    const g = new THREE.Group(), W = 8.4, H = 4.7, x0 = 0.6, x1 = W - 0.6, y0 = 1.35, y1 = H - 0.5, N = 150;
    const raw: number[] = []; for (let i = 0; i < N; i++) { const u = i / (N - 1); raw.push(u * 0.19 + Math.sin(u * 14) * 0.018 + Math.sin(u * 37 + 1) * 0.009 + Math.sin(u * 5.5) * 0.012); }
    const v = raw.map((a) => a - raw[0]); const vmin = -0.06, vmax = 0.22, floorV = -0.045;
    const my = (val) => y1 - ((val - vmin) / (vmax - vmin)) * (y1 - y0), mx = (i) => x0 + (i / (N - 1)) * (x1 - x0), toW = (cx, cy) => [cx - W / 2, H / 2 - cy];
    const card = plane(W, H, (p) => {
      cardBg(p, W, H); p.t("NAV per share", 0.34, 0.5, { size: 0.26, weight: 600 });
      p.c(0.42, 0.87, 0.05, C.green); p.t("LIVE · SPOT DTF · BASE", 0.56, 0.88, { font: MONO, size: 0.12, color: C.muted });
      for (let j = 0; j < 5; j++) { const y = y0 + (j * (y1 - y0)) / 4; p.rr(x0, y, x1 - x0, 0.008, 0, "rgba(255,255,255,.05)"); }
      const fy = my(floorV); p.poly([[x0, fy], [x1, fy]], "rgba(251,113,133,.6)", 0.018, false, null, [0.08, 0.07]);
      p.t("AUTO RISK FLOOR", x1, fy - 0.15, { font: MONO, size: 0.11, color: "rgba(251,113,133,.85)", align: "right" });
    });
    const pts = v.map((val, i) => toW(mx(i), my(val)));
    const area = areaMesh(pts, toW(0, y1)[1], C.green, 0.09); area.position.z = 0.01;
    const rib = ribbon(pts, 0.05, C.green); rib.position.z = 0.02;
    const hg = glow(1.1, C.green, 0.8), hd = basicMesh(new THREE.CircleGeometry(0.075, 24), "#f0fff6", 1);
    const nav = plane(3.4, 1.0, () => {}); nav.position.set(W / 2 - 0.32 - 1.7, H / 2 - 0.62, 0.02);
    const marks = [60, 112].map((i) => { const m = pill("↻ AUTO-REBALANCED"); m.position.set(pts[i][0], pts[i][1] + 0.45, 0.04); return { m, i }; });
    g.add(card, area, rib, hg, hd, nav, ...marks.map((o) => o.m));
    let last = "";
    return {
      group: g, update(p, t) {
        const intro = eo(seg(p, 0, 0.12)); card.userData.alpha = nav.userData.alpha = intro; g.position.y = lerp(-0.3, 0, intro);
        const f = eio(seg(p, 0.08, 0.95)) * (N - 1), i0 = Math.min(N - 2, Math.floor(f)), fr = f - i0;
        rib.geometry.setDrawRange(0, i0 * 6); area.geometry.setDrawRange(0, i0 * 6);
        const hx = lerp(pts[i0][0], pts[i0 + 1][0], fr), hy = lerp(pts[i0][1], pts[i0 + 1][1], fr);
        hd.position.set(hx, hy, 0.03); hg.position.set(hx, hy, 0.025);
        hd.userData.alpha = seg(p, 0.06, 0.1); hg.userData.alpha = seg(p, 0.06, 0.1) * (0.7 + 0.3 * Math.sin(t * 5));
        const val = 1 + lerp(v[i0], v[i0 + 1], fr), s = "$" + val.toFixed(4);
        if (s !== last) { last = s; const pct = (val - 1) * 100; nav.redraw((pp) => { pp.t(s, 3.4, 0.35, { size: 0.36, weight: 600, align: "right" }); pp.t((pct >= 0 ? "+" : "") + pct.toFixed(2) + "% since deposit", 3.4, 0.78, { size: 0.14, color: C.green, align: "right" }); }); }
        marks.forEach((o) => { const a = seg(f, o.i, o.i + 7); o.m.userData.alpha = a; o.m.scale.setScalar(Math.max(0.001, 0.8 + 0.2 * eback(a))); });
      },
    };
  }

  function lp4() {
    const g = new THREE.Group(), VX = -2.5, VY = -0.1, WX = 3.7, TW = 3.4, TH = 0.6, VW = 2.7, VH = 2.4;
    const ring = basicMesh(new THREE.RingGeometry(1, 1.012, 128), C.green, 0.25); ring.scale.set(2.15, 1.6, 1); ring.position.set(VX, VY, -0.05);
    const vault = plane(VW, VH, (p) => {
      cardBg(p, VW, VH); iconLock(p, 0.28, 0.28); p.t("Audited Vault", 0.86, 0.51, { size: 0.21, weight: 600 });
      p.t("YOUR POSITION", 0.28, 1.0, { font: MONO, size: 0.11, color: C.muted }); p.t("4,982 shares", 0.28, 1.28, { size: 0.21, weight: 600 });
      p.rr(0.28, 1.72, VW - 0.56, 0.08, 0.04, C.bar);
    });
    vault.position.set(VX, VY, 0);
    const toV = (cx, cy) => [VX + cx - VW / 2, VY + VH / 2 - cy];
    const [lfx, lfy] = toV(0.28, 1.76);
    const lockFill = basicMesh(new THREE.PlaneGeometry(1, 0.08).translate(0.5, 0, 0), C.green, 1); lockFill.position.set(lfx, lfy, 0.01);
    const lockTxt = plane(VW - 0.56, 0.32, () => {}); { const [x, y] = toV(VW / 2, 2.05); lockTxt.position.set(x, y, 0.01); }
    const wg = glow(4.2, C.green, 0.35); wg.position.set(WX, VY, -0.1);
    const wallet = plane(2.6, 1.9, (p) => { cardBg(p, 2.6, 1.9); iconWallet(p, 0.28, 0.28); p.t("Your Wallet", 0.86, 0.51, { size: 0.21, weight: 600 }); p.t("RECEIVES", 0.28, 1.15, { font: MONO, size: 0.11, color: C.muted }); p.t("USDC + tokens", 0.28, 1.45, { size: 0.21, weight: 600 }); });
    wallet.position.set(WX, VY, 0);
    const track = plane(TW, TH, (p) => { p.rr(0.01, 0.01, TW - 0.02, TH - 0.02, (TH - 0.02) / 2, C.ink, C.line); p.t("↻ Reinvest", TW / 4, TH / 2, { size: 0.17, weight: 600, align: "center" }); p.t("↗ Withdraw", (TW * 3) / 4, TH / 2, { size: 0.17, weight: 600, align: "center" }); });
    track.position.set(0.6, 2.45, 0);
    const kw = TW / 2 - 0.06, kh = TH - 0.1;
    const knob = plane(kw, kh, (p) => p.rr(0.01, 0.01, kw - 0.02, kh - 0.02, (kh - 0.02) / 2, `rgba(${G},.16)`, C.green, 0.02)); knob.position.set(0.6, 2.45, 0.01);
    const lc = pill("AUTO-COMPOUNDING"); lc.position.set(VX, -1.85, 0);
    const lx = pill("✓ REDEEMED AFTER LOCK-IN"); lx.position.set(WX, -1.6, 0);
    const coins = [...Array(8)].map(() => coin("usdc"));
    g.add(ring, vault, lockFill, lockTxt, wg, wallet, track, knob, lc, lx, ...coins);
    let last = "";
    return {
      group: g, update(p, t) {
        const intro = eo(seg(p, 0, 0.12)); [vault, wallet, track, knob, lockFill, lockTxt].forEach((o) => (o.userData.alpha = intro));
        const lk = seg(p, 0.08, 0.46), day = Math.max(1, Math.round(30 * lk));
        lockFill.scale.x = Math.max(0.001, (VW - 0.56) * lk);
        const s = lk < 1 ? `LOCK-IN · DAY ${day} OF 30` : "✓ LOCK-IN COMPLETE";
        if (s !== last) { last = s; lockTxt.redraw((pp, w, h) => pp.t(s, 0, h / 2, { font: MONO, size: 0.12, weight: 600, color: lk < 1 ? C.muted : C.green })); }
        const sw = eio(seg(p, 0.5, 0.58)); knob.position.x = 0.6 + lerp(-TW / 4, TW / 4, sw);
        ring.userData.alpha = intro * (1 - sw);
        lc.userData.alpha = seg(p, 0.12, 0.2) * (1 - sw); lx.userData.alpha = seg(p, 0.8, 0.88);
        coins.forEach((c, k) => {
          const ang = t * 1.1 * M + (k / 8) * Math.PI * 2, ox = VX + 2.15 * Math.cos(ang), oy = VY + 1.6 * Math.sin(ang);
          const a = seg(p, 0.1 + k * 0.03, 0.18 + k * 0.03), e = eio(seg(p, 0.6 + k * 0.03, 0.78 + k * 0.03));
          const [x, y] = bez(ox, oy, WX - 0.4, VY, 1.6, e); c.position.set(x, y, 0.3);
          c.userData.alpha = a * (1 - seg(e, 0.85, 1)); c.userData.face.rotation.y = Math.sin(t * 4 + k) * 0.8 * M;
        });
        wg.userData.alpha = intro * seg(p, 0.64, 0.8) * (0.6 + 0.4 * Math.sin(t * 3));
      },
    };
  }

  /* 5 — track & manage: one portfolio view. Total value counts up, the allocation donut draws in,
     the three positions slide in with their sparklines, then the cursor opens one position and
     its actions (top up / withdraw) appear. Illustrative figures only. */
  function lp5() {
    const g = new THREE.Group(), W = 8.4, H = 4.7;
    const toW = (cx, cy) => [cx - W / 2, H / 2 - cy];
    const POS = [
      { n: "Index DTF", tag: "BLUE-CHIP BASKET", v: "$5,616", d: "+9.2%", share: 0.45, col: C.green, k: 0.8 },
      { n: "Spot DTF", tag: "MOMENTUM SPOT", v: "$4,368", d: "+18.4%", share: 0.35, col: C.teal, k: 1.5 },
      { n: "Perp DTF", tag: "DELTA-NEUTRAL", v: "$2,496", d: "+12.7%", share: 0.2, col: C.lime, k: 1.1 },
    ];
    const SEL = 1;
    const card = plane(W, H, (p) => {
      cardBg(p, W, H); p.t("Portfolio", 0.34, 0.5, { size: 0.26, weight: 600 });
      p.c(0.42, 0.87, 0.05, C.green); p.t("LIVE · 3 POSITIONS · BASE", 0.56, 0.88, { font: MONO, size: 0.12, color: C.muted });
      p.t("ALLOCATION", 1.9, 1.42, { font: MONO, size: 0.11, color: C.muted, align: "center" });
    });
    const total = plane(3.4, 1.0, () => {}); total.position.set(W / 2 - 0.32 - 1.7, H / 2 - 0.62, 0.02);

    // Allocation donut, redrawn as it fills (quantised so it redraws a few dozen times at most).
    const DS = 2.6, DCX = 1.9, DCY = 2.95;
    const donut = plane(DS, DS, () => {});
    { const [x, y] = toW(DCX, DCY); donut.position.set(x, y, 0.02); }
    const dGlow = glow(3.2, C.green, 0.25); { const [x, y] = toW(DCX, DCY); dGlow.position.set(x, y, -0.02); }
    const drawDonut = (f: number) => donut.redraw((pp, w, h) => {
      const cx = w / 2, cy = h / 2, r = 0.98;
      pp.arc(cx, cy, r, 0, Math.PI * 2, "rgba(255,255,255,.06)", 0.24);
      let a = -Math.PI / 2;
      POS.forEach((o) => { const len = Math.PI * 2 * o.share * f; if (len > 0.001) pp.arc(cx, cy, r, a + 0.03, a + Math.max(0.031, len - 0.03), o.col, 0.24); a += Math.PI * 2 * o.share; });
      pp.t("3", cx, cy - 0.1, { size: 0.46, weight: 600, align: "center" });
      pp.t("DTFs", cx, cy + 0.26, { font: MONO, size: 0.12, color: C.muted, align: "center" });
    });

    // Position rows on the right.
    const RX = 3.7, RW = W - RX - 0.34, RH = 0.82, RY = [1.3, 2.24, 3.18];
    const rows = POS.map((o, i) => {
      const r = plane(RW, RH, (p) => {
        p.rr(0.01, 0.01, RW - 0.02, RH - 0.02, 0.14, C.card2, C.line, 0.01);
        p.c(0.3, RH / 2, 0.08, o.col);
        p.t(o.n, 0.5, RH / 2 - 0.13, { size: 0.19, weight: 600 });
        p.t(o.tag, 0.5, RH / 2 + 0.16, { font: MONO, size: 0.1, color: C.muted });
        const sx0 = 2.05, sx1 = 2.95, pts: number[][] = [];
        for (let j = 0; j <= 24; j++) { const u = j / 24; pts.push([sx0 + u * (sx1 - sx0), RH / 2 + 0.16 - (u * o.k * 0.18 + Math.sin(j * 0.7 + i * 2) * 0.04)]); }
        p.poly(pts, o.col, 0.022);
        p.t(o.v, RW - 0.24, RH / 2 - 0.13, { size: 0.19, weight: 600, align: "right" });
        p.t(o.d, RW - 0.24, RH / 2 + 0.16, { size: 0.13, weight: 600, color: C.green, align: "right" });
      });
      const ov = plane(RW, RH, (p) => p.rr(0.015, 0.015, RW - 0.03, RH - 0.03, 0.14, `rgba(${G},.08)`, C.green, 0.026));
      const [x, y] = toW(RX + RW / 2, RY[i] + RH / 2); r.position.set(x, y, 0.02); ov.position.set(x, y, 0.03);
      return { r, ov, x, y };
    });

    // Actions for the opened position.
    const up = pill("+ TOP UP"), wd = pill("↗ WITHDRAW", { color: C.text, bg: "rgba(255,255,255,.05)", border: C.line });
    { const [x, y] = toW(W - 0.34, 4.38); const ww = (wd.geometry as THREE.PlaneGeometry).parameters.width, uw = (up.geometry as THREE.PlaneGeometry).parameters.width;
      wd.position.set(x - ww / 2, y, 0.04); up.position.set(x - ww - 0.14 - uw / 2, y, 0.04); }
    const cu = makeCursor();
    g.add(card, dGlow, donut, total, ...rows.flatMap((o) => [o.r, o.ov]), up, wd, cu.rip, cu.cur);

    let lastD = -1, lastT = "";
    return {
      group: g, update(p) {
        const intro = eo(seg(p, 0, 0.12));
        card.userData.alpha = total.userData.alpha = donut.userData.alpha = intro; g.position.y = lerp(-0.3, 0, intro);
        const f = Math.round(eio(seg(p, 0.1, 0.42)) * 48) / 48;
        if (f !== lastD) { lastD = f; drawDonut(f); }
        dGlow.userData.alpha = intro * f;
        const tv = 12480 * eio(seg(p, 0.1, 0.5)), ts = "$" + Math.round(tv).toLocaleString("en-US");
        if (ts !== lastT) { lastT = ts; total.redraw((pp) => { pp.t(ts, 3.4, 0.35, { size: 0.36, weight: 600, align: "right" }); pp.t("+12.6% all time", 3.4, 0.78, { size: 0.14, color: C.green, align: "right" }); }); }
        const open = eio(seg(p, 0.62, 0.7));
        rows.forEach((o, i) => {
          const a = eo(seg(p, 0.16 + i * 0.07, 0.34 + i * 0.07));
          o.r.position.x = o.x + (1 - a) * 0.8; o.r.userData.alpha = a * (i === SEL ? 1 : 1 - open * 0.45);
          o.ov.position.x = o.r.position.x; o.ov.userData.alpha = i === SEL ? open : 0;
        });
        [up, wd].forEach((m, k) => { const a = seg(p, 0.7 + k * 0.04, 0.8 + k * 0.04); m.userData.alpha = a; m.scale.setScalar(Math.max(0.001, 0.8 + 0.2 * eback(a))); });
        const mv = eio(seg(p, 0.44, 0.6)), tgt = rows[SEL];
        cu.set(lerp(4.6, tgt.x + 0.9, mv), lerp(-2.8, tgt.y - 0.1, mv), seg(p, 0.6, 0.66), seg(p, 0.4, 0.46) * (1 - seg(p, 0.86, 0.94)), seg(p, 0.62, 0.86));
      },
    };
  }

  /* ================= MANAGER STEPS ================= */
  /* 1 — verify */
  function m1() {
    const g = new THREE.Group(), cg = new THREE.Group(), W = 5.2, H = 3.1;
    const rows = ["Full name", "Jurisdiction", "Entity / LEI"];
    const gl = glow(7, C.green, 0.3); gl.position.z = -0.1;
    const card = plane(W, H, (p) => {
      cardBg(p, W, H); p.t("MANAGER CREDENTIAL", 0.32, 0.45, { font: MONO, size: 0.12, color: C.muted }); p.t("MGR-0042", W - 0.32, 0.45, { font: MONO, size: 0.12, color: C.muted, align: "right" });
      p.rr(0.32, 0.7, W - 0.64, 0.01, 0, C.line);
      p.c(1.05, 1.85, 0.58, C.card2, C.line); p.c(1.05, 1.66, 0.2, "#164a35");
      p.ctx.save(); p.ctx.beginPath(); p.ctx.arc(1.05 * p.s, 2.33 * p.s, 0.34 * p.s, Math.PI, 0); p.ctx.fillStyle = "#164a35"; p.ctx.fill(); p.ctx.restore();
      rows.forEach((r, j) => { const y = 1.15 + j * 0.62; p.t(r, 1.95, y, { size: 0.15, color: C.muted }); p.rr(1.95, y + 0.15, 2.3, 0.14, 0.07, C.bar); });
    });
    const scan = plane(W + 0.2, 0.7, (p) => { const ctx = p.ctx, s = p.s, gr = ctx.createLinearGradient(0, 0, 0, 0.7 * s); gr.addColorStop(0, `rgba(${G},0)`); gr.addColorStop(0.5, `rgba(${G},.3)`); gr.addColorStop(1, `rgba(${G},0)`); ctx.fillStyle = gr; ctx.fillRect(0, 0, (W + 0.2) * s, 0.7 * s); ctx.fillStyle = "rgba(199,255,107,.9)"; ctx.fillRect(0, 0.34 * s, (W + 0.2) * s, 0.02 * s); });
    const thr: number[] = [], checks = rows.map((_, j) => { const y = 1.15 + j * 0.62 + 0.22; thr.push(y); const c = plane(0.34, 0.34, (p) => { p.c(0.17, 0.17, 0.15, C.green); p.poly([[0.1, 0.17], [0.15, 0.22], [0.25, 0.12]], C.ink, 0.035); }); c.position.set(4.6 - W / 2, H / 2 - y, 0.02); return c; });
    const badge = plane(1, 1, (p) => { p.c(0.5, 0.5, 0.44, C.green); p.poly([[0.3, 0.5], [0.44, 0.64], [0.7, 0.37]], C.ink, 0.08); }); badge.position.set(W / 2 - 0.2, H / 2 - 0.15, 0.05);
    const unlock = pill("✓ MANAGER ACCESS UNLOCKED", { size: 0.15, h: 0.46 });
    cg.add(gl, card, scan, ...checks, badge); g.add(cg, unlock);
    return {
      group: g, update(p, t) {
        const intro = eo(seg(p, 0, 0.14)); cg.position.y = lerp(-0.5, 0.15, intro); card.userData.alpha = intro;
        cg.rotation.y = Math.sin(t * 0.7) * 0.12 * M - 0.05; cg.rotation.x = -0.06 + Math.sin(t * 0.5) * 0.03 * M;
        const sc = seg(p, 0.12, 0.55); scan.position.set(0, H / 2 - 0.1 - sc * (H - 0.2), 0.03); scan.userData.alpha = bump(sc);
        checks.forEach((c, j) => { const pr = 0.12 + ((thr[j] - 0.1) / (H - 0.2)) * 0.43, q = seg(p, pr, pr + 0.05); c.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * eback(q))); c.userData.alpha = q; });
        const b = seg(p, 0.6, 0.7); badge.scale.setScalar(Math.max(0.001, eback(b))); badge.userData.alpha = b; gl.userData.alpha = seg(p, 0.6, 0.75);
        const u = seg(p, 0.7, 0.8); unlock.userData.alpha = u; unlock.position.set(0, lerp(-2.45, -2.2, eo(u)), 0);
      },
    };
  }

  /* 2 — DTF templates */
  function m2() {
    const g = new THREE.Group(), W = 2.5, H = 2.8, SEL = 1;
    const D = [["Index DTF", "bars", "Token basket"], ["Spot DTF", "nodes", "Spot tokens"], ["Perp DTF", "wave", "Perpetuals"]];
    const items = D.map(([n, ic, sub]) => {
      const h = new THREE.Group(); const gl = glow(W * 2, C.green, 0.35); gl.position.z = -0.05;
      const base = plane(W, H, (p) => { cardBg(p, W, H); iconDraw(p, ic, W / 2 - 0.5, 0.45, 1.0); p.t(n, W / 2, 1.95, { size: 0.27, weight: 600, align: "center" }); p.t(sub, W / 2, 2.32, { size: 0.15, color: C.muted, align: "center" }); });
      const ov = plane(W, H, (p) => { p.rr(0.02, 0.02, W - 0.04, H - 0.04, 0.16, `rgba(${G},.06)`, C.green, 0.03); p.c(W - 0.32, 0.32, 0.15, C.green); p.poly([[W - 0.4, 0.32], [W - 0.34, 0.38], [W - 0.24, 0.27]], C.ink, 0.035); }); ov.position.z = 0.01;
      h.add(gl, base, ov); g.add(h); return { h, gl, ov };
    });
    const cu = makeCursor(); g.add(cu.rip, cu.cur);
    return {
      group: g, update(p, t) {
        const sel = eio(seg(p, 0.56, 0.76));
        items.forEach((it, i) => {
          const s = i === SEL, d = i - 1, intro = eo(seg(p, i * 0.06, 0.22 + i * 0.06));
          it.h.position.set(d * (2.85 + (s ? 0 : sel * 0.45)), lerp(-0.8, 0, intro) + Math.sin(t * 1.3 + i * 1.7) * 0.05 * M, s ? sel * 0.8 : -sel * 0.5);
          it.h.rotation.y = -d * (0.22 + sel * 0.2);
          it.h.scale.setScalar(s ? 1 + sel * 0.12 : 1 - sel * 0.1);
          it.h.userData.alpha = intro * (s ? 1 : 1 - sel * 0.75);
          it.ov.userData.alpha = s ? seg(p, 0.54, 0.6) : 0; it.gl.userData.alpha = s ? sel : 0;
        });
        const mv = eio(seg(p, 0.24, 0.5));
        cu.set(lerp(4.4, 0.3, mv), lerp(-2.9, -0.3, mv), seg(p, 0.5, 0.58), seg(p, 0.2, 0.28) * (1 - seg(p, 0.78, 0.88)), seg(p, 0.53, 0.78));
      },
    };
  }

  /* 3 — configure */
  function m3() {
    const g = new THREE.Group(), W = 5.8, H = 3.6, toW = (cx, cy) => [cx - W / 2, H / 2 - cy];
    const TK = [["ETH", "#627eea"], ["BTC", "#f7931a"], ["USDC", "#2775ca"], ["AERO", "#14b8a6"]];
    const SL = (i) => 0.85 + i * 0.85, SY = 1.62, RX = 0.35, RW = 2.8;
    const gl = glow(8, C.green, 0.18); gl.position.z = -0.1;
    const card = plane(W, H, (p) => {
      cardBg(p, W, H); iconDraw(p, "nodes", 0.35, 0.3, 0.5); p.t("Spot DTF", 1.0, 0.55, { size: 0.26, weight: 600 }); baseChip(p, W - 0.35, 0.39);
      p.t("Assets", 0.35, 1.08, { size: 0.15, color: C.muted });
      for (let i = 0; i < 4; i++) { p.ctx.save(); p.ctx.setLineDash([0.05 * p.s, 0.05 * p.s]); p.c(SL(i), SY, 0.3, null, C.line, 0.016); p.ctx.restore(); }
      p.c(SL(4), SY, 0.3, null, C.line, 0.016); p.t("+", SL(4), SY + 0.01, { size: 0.24, color: C.muted, align: "center" });
      p.rr(0.35, 2.2, W - 0.7, 0.01, 0, C.line);
      p.t("Risk", RX, 2.55, { size: 0.15, color: C.muted }); p.rr(RX, 2.75, RW, 0.48, 0.24, C.ink, C.line);
      ["Low", "Balanced", "High"].forEach((o, j) => p.t(o, RX + (RW * (j + 0.5)) / 3, 2.99, { size: 0.15, color: C.text, align: "center" }));
      p.t("Fees", 3.5, 2.55, { size: 0.15, color: C.muted });
    });
    const toks = TK.map(([sym, col], i) => { const m = plane(0.64, 0.64, (p) => { p.c(0.32, 0.32, 0.29, col); p.t(sym, 0.32, 0.33, { size: sym.length > 3 ? 0.13 : 0.16, weight: 700, color: "#fff", align: "center" }); }); m.userData.to = toW(SL(i), SY); return m; });
    const starts = [[-4.6, 2.4], [4.8, 2.6], [-4.4, -2.6], [4.6, -2.4]];
    const kw = RW / 3 - 0.06;
    const knob = plane(kw, 0.4, (p) => p.rr(0.01, 0.01, kw - 0.02, 0.38, 0.19, `rgba(${G},.18)`, C.green, 0.02));
    const kLow = toW(RX + RW / 6, 2.99), kBal = toW(RX + RW / 2, 2.99);
    const fee = pill("2% · 20%", { font: SANS, size: 0.16, h: 0.48, padX: 0.28 }); { const fw = tw("2% · 20%", 0.16, 600, SANS) + 0.56, [x, y] = toW(3.5 + fw / 2, 2.99); fee.position.set(x, y, 0.02); }
    const ready = pill("✓ READY TO LAUNCH", { size: 0.14, h: 0.46 }); ready.position.set(0, -2.3, 0);
    g.add(gl, card, ...toks, knob, fee, ready);
    return {
      group: g, update(p, t) {
        const intro = eo(seg(p, 0, 0.12)); card.userData.alpha = intro; g.position.y = lerp(-0.3, 0.15, intro);
        gl.userData.alpha = seg(p, 0.8, 0.92);
        toks.forEach((m, i) => {
          const l = seg(p, 0.12 + i * 0.07, 0.32 + i * 0.07), e = eo(l), [tx, ty] = m.userData.to;
          const [x, y] = bez(starts[i][0], starts[i][1], tx, ty, 0.8, e); m.position.set(x, y, lerp(0.8, 0.02, e));
          m.rotation.z = (1 - e) * 3; m.scale.setScalar(Math.max(0.001, lerp(1.3, 1, e))); m.userData.alpha = seg(l, 0, 0.15);
        });
        const ka = seg(p, 0.5, 0.55), kx = eio(seg(p, 0.55, 0.66));
        knob.userData.alpha = ka; knob.position.set(lerp(kLow[0], kBal[0], kx), kLow[1], 0.02);
        const fa = seg(p, 0.68, 0.76); fee.userData.alpha = fa; fee.scale.setScalar(Math.max(0.001, 0.7 + 0.3 * eback(fa)));
        const r = seg(p, 0.84, 0.92); ready.userData.alpha = r; ready.scale.setScalar(Math.max(0.001, 0.8 + 0.2 * eback(r)));
      },
    };
  }

  function makeRocket() {
    const k = 5, W = 1.3, H = 2.0, cx = W / 2, Y = (v) => 1.1 - v * k, X = (v) => cx + v * k;
    const rg = new THREE.Group();
    const flame = plane(0.6, 1.6, (p) => {
      const ctx = p.ctx, s = p.s, L = 0.26 * k, hw = 0.036 * k, fc = 0.3;
      const outer: number[][] = [], inner: number[][] = []; for (let i = 0; i <= 30; i++) { const u = i / 30; outer.push([fc + hw * Math.pow(1 - u, 0.85), u * L]); inner.push([fc + hw * 0.45 * Math.pow(1 - u, 0.85), u * L * 0.75]); }
      const path = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s))); for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo((2 * fc - pts[i][0]) * s, pts[i][1] * s); ctx.closePath(); };
      ctx.save(); ctx.shadowColor = `rgba(${G},.9)`; ctx.shadowBlur = 0.12 * s; let g = ctx.createLinearGradient(0, 0, 0, L * s); g.addColorStop(0, C.green); g.addColorStop(0.8, `rgba(${G},.8)`); g.addColorStop(1, `rgba(${G},0)`); ctx.fillStyle = g; path(outer); ctx.fill(); ctx.restore();
      g = ctx.createLinearGradient(0, 0, 0, L * 0.75 * s); g.addColorStop(0, "#f6ffe0"); g.addColorStop(0.55, "#e1ff9a"); g.addColorStop(1, "rgba(199,255,107,0)"); ctx.fillStyle = g; path(inner); ctx.fill();
    });
    flame.geometry.translate(0, -0.8, 0); flame.position.y = -0.9;
    const fg = glow(1.8, C.green, 0.7); fg.position.y = -1.05;
    const body = plane(W, H, (p) => {
      const ctx = p.ctx, s = p.s;
      const fin = (sg, c1, c2) => { const g = ctx.createLinearGradient(0, Y(-0.15) * s, 0, Y(-0.02) * s); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X(sg * 0.048) * s, Y(-0.02) * s); ctx.lineTo(X(sg * 0.122) * s, Y(-0.15) * s); ctx.lineTo(X(sg * 0.048) * s, Y(-0.15) * s); ctx.closePath(); ctx.fill(); };
      fin(-1, "#128a5c", C.green); fin(1, "#0d6745", "#2a9b6a");
      const pts = [[0.058, -0.145], [0.058, 0.02]]; for (let i = 1; i <= 28; i++) { const y = 0.02 + (i / 28) * 0.18; pts.push([0.058 * Math.pow(Math.max(0, (0.2 - y) / 0.18), 0.62), y]); }
      ctx.save(); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x) * s, Y(y) * s) : ctx.moveTo(X(x) * s, Y(y) * s))); for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(X(-pts[i][0]) * s, Y(pts[i][1]) * s); ctx.closePath(); ctx.clip();
      let g = ctx.createLinearGradient(X(-0.02) * s, 0, X(0.06) * s, 0); g.addColorStop(0, "#dbffed"); g.addColorStop(1, "#47c794"); ctx.fillStyle = g; ctx.fillRect(0, 0, W * s, H * s);
      ctx.fillStyle = "#0c5b3f"; ctx.fillRect(0, Y(-0.09) * s, W * s, 0.025 * k * s);
      g = ctx.createLinearGradient(X(-0.02) * s, 0, X(0.04) * s, 0); g.addColorStop(0, C.green); g.addColorStop(1, "#2a9b6a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W * s, Y(0.088) * s);
      ctx.restore();
      p.rr(X(-0.034), Y(-0.142), 0.068 * k, 0.036 * k, 0.008 * k, "#05382a");
      p.c(X(0), Y(0.045), 0.03 * k, "#128a5c");
      ctx.save(); g = ctx.createLinearGradient(X(-0.02) * s, Y(0.02) * s, X(0.02) * s, Y(0.07) * s); g.addColorStop(0, "#05241a"); g.addColorStop(1, "#1a8c6b"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X(0) * s, Y(0.045) * s, 0.022 * k * s, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      p.c(X(-0.008), Y(0.054), 0.006 * k, "rgba(225,255,238,.85)");
    });
    rg.add(fg, flame, body); return { rg, flame, fg, body };
  }

  /* 4 — tap launch → rocket */
  function m4() {
    const g = new THREE.Group(), BY = -0.35, BW = 2.9, BH = 0.78;
    const planet = new THREE.Group();
    const pl = basicMesh(new THREE.CircleGeometry(6, 200), "#03130d", 1);
    const atmo = basicMesh(new THREE.RingGeometry(5.95, 6.45, 200), C.green, 0.1);
    const rim = basicMesh(new THREE.RingGeometry(5.985, 6.02, 256), C.teal, 0.75);
    planet.add(atmo, pl, rim); planet.position.set(0, -8.75, -0.3);
    const streaks = [...Array(18)].map((_, k) => { const m = basicMesh(new THREE.PlaneGeometry(0.025, 0.7 + (0.5 * ((k * 37) % 10)) / 10), C.teal, 0.5); const side = k % 2 ? 1 : -1; m.userData.x = side * (0.8 + (((k * 53) % 37) / 37) * 4); m.userData.o = ((k * 71) % 100) / 100; m.userData.v = 0.9 + ((k * 13) % 10) / 10; return m; });
    const title = label("Spot DTF is ready", { font: SANS, size: 0.2, color: C.muted }); title.position.set(0, 0.75, 0);
    const bg = glow(4, C.green, 0.35); bg.position.set(0, BY, -0.1);
    const btn = plane(BW, BH, (p) => { p.rr(0.01, 0.01, BW - 0.02, BH - 0.02, (BH - 0.02) / 2, C.green); p.t("Launch DTF  ↗", BW / 2, BH / 2, { size: 0.25, weight: 700, color: C.ink, align: "center" }); }); btn.position.set(0, BY, 0);
    const burst = [...Array(16)].map((_, k) => { const m = glow(0.35, k % 2 ? C.green : C.lime, 0.9); const a = (k / 16) * Math.PI * 2; m.userData.d = [Math.cos(a), Math.sin(a) * 0.8]; return m; });
    const ring = basicMesh(new THREE.RingGeometry(1, 1.01, 160), C.green, 0.7); ring.scale.set(1.5, 0.375, 1);
    const R = makeRocket();
    const nodes = [...Array(5)].map((_, i) => { const col = i === 1 ? C.lime : i % 2 ? C.teal : C.green; const n = new THREE.Group(); const gl = glow(0.5, col, 0.5); const d = basicMesh(new THREE.CircleGeometry(1, 24), col, 1); n.add(gl, d); n.userData = { gl, d, sz: 0.05 + 0.065 * ((i * 0.618) % 1) }; return n; });
    const sparks = [...Array(10)].map((_, k) => { const m = glow(0.16, C.lime, 1); m.userData.h = [(k * 0.37) % 1, (k * 0.73) % 1]; return m; });
    const live = pill("✓ LIVE ON BASE", { size: 0.17, h: 0.54, padX: 0.3 }); live.position.set(0, BY, 0);
    const addr = label("0x91e4…c4a0", { size: 0.14 }); addr.position.set(0, BY - 0.6, 0);
    const cu = makeCursor();
    g.add(planet, ...streaks, title, bg, btn, ...burst, ring, ...nodes, ...sparks, R.rg, live, addr, cu.rip, cu.cur);
    const bodyRO = R.body.renderOrder;
    const ry = (p) => BY + 0.35 + Math.pow(seg(p, 0.52, 0.84), 2) * 7.5;
    return {
      group: g, update(p, t) {
        const intro = eo(seg(p, 0, 0.12)), fly = seg(p, 0.52, 0.84);
        planet.position.y = -8.75 - eio(fly) * 1.2; planet.userData.alpha = intro;
        streaks.forEach((m) => { const y = 3.6 - ((t * m.userData.v * 1.4 + m.userData.o) % 1) * 7.2; m.position.set(m.userData.x, y, -0.2); m.userData.alpha = (0.25 + 0.75 * seg(p, 0.5, 0.58)) * intro * (1 - seg(p, 0.9, 0.98)); });
        title.userData.alpha = intro * (1 - seg(p, 0.3, 0.36));
        const ck = seg(p, 0.28, 0.33), col = eio(seg(p, 0.33, 0.4)), sq = 1 - 0.07 * Math.sin(Math.PI * ck);
        btn.scale.set(sq * (1 - col * 0.6), sq * (1 - col * 0.6), 1); btn.userData.alpha = intro * (1 - col);
        bg.userData.alpha = intro * (1 - col) * (0.6 + 0.4 * Math.sin(t * 3));
        burst.forEach((b) => { const l = eo(seg(p, 0.34, 0.5)); b.position.set(b.userData.d[0] * l * 2.2, BY + b.userData.d[1] * l * 2.2, 0.2); b.userData.alpha = bump(seg(p, 0.34, 0.5)); });
        const ra = seg(p, 0.36, 0.44), shake = p > 0.44 && p < 0.52 ? Math.sin(t * 70) * 0.02 * M : 0, rx = shake, y = ry(p) + Math.sin(t * 1.7) * 0.05 * M * (1 - fly);
        R.rg.position.set(rx, y, 0.3); R.rg.scale.setScalar(Math.max(0.001, eback(ra))); R.rg.userData.alpha = ra;
        R.rg.rotation.z = 0.02 * Math.sin(t * 0.9) * M;
        const ign = seg(p, 0.4, 0.48); R.flame.userData.alpha = ign; R.fg.userData.alpha = ign;
        R.flame.scale.set(1 + Math.sin(t * 31) * 0.06 * M, (0.55 + 0.45 * ign + (p > 0.52 ? 0.35 : 0)) * (1 + Math.sin(t * 43) * 0.08 * M), 1);
        const ringA = ra * (1 - seg(p, 0.5, 0.6)), oc = [rx, y - 0.2];
        ring.position.set(oc[0], oc[1], 0.25); ring.rotation.z = 0.12; ring.scale.set(1.5 * Math.max(0.001, eo(ra)), 0.375 * Math.max(0.001, eo(ra)), 1); ring.userData.alpha = ringA;
        nodes.forEach((n, i) => {
          const a = t * 0.55 + (i * Math.PI * 2) / 5 + 1, sa = Math.sin(a), lx = Math.cos(a) * 1.5 * eo(ra), ly = sa * 0.375 * eo(ra), c = Math.cos(0.12), s = Math.sin(0.12);
          n.position.set(oc[0] + lx * c - ly * s, oc[1] + lx * s + ly * c, 0.35); const front = sa < 0;
          n.userData.d.scale.setScalar(n.userData.sz * (1 - 0.25 * sa)); n.userData.alpha = ringA * (front ? 1 : 0.55);
          n.userData.gl.renderOrder = bodyRO + (front ? 500 : -500); n.userData.d.renderOrder = bodyRO + (front ? 501 : -499);
        });
        sparks.forEach((m) => { const life = (t * 0.8 + m.userData.h[0]) % 1; m.position.set(rx + (m.userData.h[1] - 0.5) * 0.25 * (1 + life * 2), y - 1.0 - life * 1.6, 0.3); m.scale.setScalar(1 - life * 0.6); m.userData.alpha = ign * (1 - life); });
        const lv = seg(p, 0.84, 0.92); live.userData.alpha = lv; live.scale.setScalar(Math.max(0.001, 0.8 + 0.2 * eback(lv))); addr.userData.alpha = seg(p, 0.88, 0.96);
        const mv = eio(seg(p, 0.1, 0.26));
        cu.set(lerp(4.2, 0.2, mv), lerp(-2.8, BY, mv), ck, seg(p, 0.08, 0.14) * (1 - seg(p, 0.36, 0.42)), seg(p, 0.3, 0.5));
      },
    };
  }

  /* 5 — dashboard */
  function m5() {
    const g = new THREE.Group(), W = 5.8, H = 3.6, toW = (cx, cy) => [cx - W / 2, H / 2 - cy];
    const gl = glow(8, C.green, 0.15); gl.position.z = -0.1;
    const card = plane(W, H, (p) => {
      cardBg(p, W, H); iconDraw(p, "nodes", 0.35, 0.3, 0.5); p.t("Spot DTF", 1.0, 0.55, { size: 0.26, weight: 600 });
      p.c(2.45, 0.56, 0.05, C.green); p.t("Live", 2.58, 0.56, { size: 0.15, color: C.green }); baseChip(p, W - 0.35, 0.39);
      p.t("TVL", 0.35, 1.12, { size: 0.15, color: C.muted });
    });
    const tvl = plane(3, 0.7, () => {}); { const [x, y] = toW(0.35 + 1.5, 1.55); tvl.position.set(x, y, 0.01); }
    const EW = 2.3, earn = plane(EW, 0.5, () => {}); const ep = toW(W - 0.35 - EW / 2, 1.5); earn.position.set(ep[0], ep[1], 0.01);
    const N = 80, pts: number[][] = []; for (let i = 0; i < N; i++) { const u = i / (N - 1), v = Math.pow(u, 1.5) * 0.9 + Math.sin(u * 10) * 0.05; pts.push(toW(0.35 + u * (W - 0.7), H - 0.3 - v * 1.25)); }
    const area = areaMesh(pts, toW(0, H - 0.2)[1], C.green, 0.09); area.position.z = 0.01;
    const rib = ribbon(pts, 0.045, C.green); rib.position.z = 0.02;
    const hd = basicMesh(new THREE.CircleGeometry(0.07, 20), "#f0fff6", 1), hg = glow(1, C.green, 0.8);
    const coins = [...Array(7)].map(() => coin("fee", 0.3));
    const reb = pill("↻ AUTO-REBALANCED"); reb.position.set(0, -2.3, 0);
    g.add(gl, card, tvl, earn, area, rib, hg, hd, ...coins, reb);
    let lt = "", le = "";
    return {
      group: g, update(p, t) {
        const intro = eo(seg(p, 0, 0.12)); card.userData.alpha = tvl.userData.alpha = earn.userData.alpha = intro; g.position.y = lerp(-0.3, 0.15, intro);
        const gr = eio(seg(p, 0.06, 0.92)), f = gr * (N - 1), i0 = Math.min(N - 2, Math.floor(f)), fr = f - i0;
        rib.geometry.setDrawRange(0, i0 * 6); area.geometry.setDrawRange(0, i0 * 6);
        const hx = lerp(pts[i0][0], pts[i0 + 1][0], fr), hy = lerp(pts[i0][1], pts[i0 + 1][1], fr); hd.position.set(hx, hy, 0.03); hg.position.set(hx, hy, 0.025);
        hd.userData.alpha = seg(p, 0.06, 0.1); hg.userData.alpha = seg(p, 0.06, 0.1) * (0.7 + 0.3 * Math.sin(t * 5));
        const st = "$" + (4.21 * gr).toFixed(2) + "M"; if (st !== lt) { lt = st; tvl.redraw((pp, w, h) => pp.t(st, 0, h / 2, { size: 0.56, weight: 600 })); }
        const se = "+$" + Math.round(12480 * seg(p, 0.15, 0.95)).toLocaleString("en-US") + " earned";
        if (se !== le) { le = se; earn.redraw((pp, w, h) => { pp.rr(0.01, 0.01, w - 0.02, h - 0.02, (h - 0.02) / 2, C.greenD, C.greenB); pp.t(se, w / 2, h / 2, { size: 0.17, weight: 600, color: C.green, align: "center" }); }); }
        coins.forEach((c, k) => { const l = seg(p, 0.15 + k * 0.1, 0.28 + k * 0.1); const [x, y] = bez(hx, hy, ep[0], ep[1] - 0.05, 0.9, eio(l)); c.position.set(x, y, 0.3); c.userData.alpha = bump(l); c.userData.face.rotation.y = Math.sin(t * 4 + k) * 0.8 * M; });
        const r = seg(p, 0.55, 0.62) * (1 - seg(p, 0.85, 0.92)); reb.userData.alpha = r; reb.scale.setScalar(Math.max(0.001, 0.85 + 0.15 * eback(seg(p, 0.55, 0.62))));
        gl.userData.alpha = intro;
      },
    };
  }

  return { builders: { lps: [lp1, lp2, lp3, lp4, lp5], managers: [m1, m2, m3, m4, m5] }, textures, M };
}

function applyAlpha(o: THREE.Object3D, inh: number) {
  const a = inh * (o.userData.alpha === undefined ? 1 : o.userData.alpha);
  o.visible = a > 0.002;
  const mat = (o as THREE.Mesh).material as THREE.Material | undefined;
  if (mat) mat.opacity = (o.userData.base === undefined ? 1 : o.userData.base) * a;
  for (const ch of o.children) applyAlpha(ch, a);
}

export default function HowItWorksStage({
  kind,
  step,
  play,
  hold,
  onStepEnd,
  onFail,
  className = "",
}: {
  kind: StageKind;
  step: number;
  play: boolean; // section has been reached; scenes start running
  hold: boolean; // a step is hovered: stay on it instead of advancing
  onStepEnd: () => void;
  onFail: () => void;
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ step, play, hold, onStepEnd, onFail });
  live.current = { step, play, hold, onStepEnd, onFail };
  const coveredRef = useCoveredRef();

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current;
    if (!box || !canvas) return;
    let disposed = false;
    let cleanup = () => {};

    try {
      const probe = document.createElement("canvas");
      const probeCtx = probe.getContext("webgl2") || probe.getContext("webgl");
      if (!probeCtx) { live.current.onFail(); return; }
      probeCtx.getExtension("WEBGL_lose_context")?.loseContext(); // release the probe context right away
    } catch { live.current.onFail(); return; }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const DUR = STEP_DURATION;

    // Canvas text needs the font loaded before textures are drawn.
    const fonts = Promise.race([
      Promise.all(["400", "500", "600", "700"].map((w) => document.fonts.load(`${w} 20px ${FONT}`))),
      new Promise((r) => setTimeout(r, 2500)),
    ]).catch(() => {});

    fonts.then(() => {
      if (disposed) return;
      let renderer: THREE.WebGLRenderer;
      try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
      catch { live.current.onFail(); return; }
      renderer.setPixelRatio(capDpr(2)); renderer.setClearColor(0x000000, 0);

      const kit = makeKit(reduced);
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1.6, 0.1, 100);
      // three r155+ uses physical light units; scale by PI to match the r128 original.
      scene.add(new THREE.AmbientLight(0xffffff, 0.6 * Math.PI));
      const dl = new THREE.DirectionalLight(0xffffff, 0.9 * Math.PI); dl.position.set(3, 5, 6); scene.add(dl);
      const world = new THREE.Group(); scene.add(world);
      const S = kit.builders[kind].map((b) => { const s = b(), wrap = new THREE.Group(); wrap.add(s.group); world.add(wrap); return Object.assign(s, { wrap }); });

      const resize = () => {
        const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
        renderer.setSize(w, h, false); cam.aspect = w / h;
        const tn = Math.tan((cam.fov * Math.PI) / 360);
        // Phones: fit the content (~8.3 units at its widest) instead of the full 10.3-unit stage, so
        // labels drawn into the scene read ~20% larger on narrow screens.
        const fitW = w < 640 ? 8.7 : 10.3;
        cam.position.set(0, 0, Math.max(6.1 / (2 * tn), fitW / (2 * tn * cam.aspect))); cam.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize); ro.observe(box); resize();

      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 });
      io.observe(box);

      let tx = 0, ty = 0;
      const onMove = (e: PointerEvent) => { const r = box.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
      const onLeave = () => { tx = ty = 0; };
      box.addEventListener("pointermove", onMove); box.addEventListener("pointerleave", onLeave);

      let idx = -1, st = 0, ended = false, raf = 0, last = performance.now();
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (!visible || coveredRef.current || document.hidden) return;
        const L = live.current;
        const want = Math.min(S.length - 1, Math.max(0, L.step));
        if (want !== idx) { idx = want; st = reduced ? DUR * 0.86 : 0; ended = false; }
        if (!reduced && L.play) {
          st += dt;
          if (L.hold) st = Math.min(st, DUR - 0.5); // stay on the settled frame
          else if (st >= DUR) { st = DUR; if (!ended) { ended = true; L.onStepEnd(); } }
        }
        const fade = reduced ? 1 : Math.min(1, st / 0.5) * Math.min(1, (DUR - st) / 0.45);
        const p = clamp(st / (DUR - 0.7)), t = (now / 1000) * kit.M;
        S.forEach((s, i) => {
          if (i !== idx) { s.wrap.visible = false; return; }
          s.update(p, t); s.wrap.userData.alpha = fade;
          s.wrap.position.y = reduced ? 0 : (1 - eo(Math.min(1, st / 0.6))) * -0.3;
          applyAlpha(s.wrap, 1);
        });
        world.rotation.y += (tx * 0.1 * kit.M - world.rotation.y) * 0.06;
        world.rotation.x += (ty * 0.06 * kit.M - world.rotation.x) * 0.06;
        renderer.render(scene, cam);
      };
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
        box.removeEventListener("pointermove", onMove); box.removeEventListener("pointerleave", onLeave);
        scene.traverse((o: any) => {
          o.geometry?.dispose?.();
          const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
          mats.forEach((m) => m.dispose());
        });
        kit.textures.forEach((tx2) => tx2.dispose());
        renderer.dispose();
        releaseWhenDetached(renderer.domElement);
      };
    });

    return () => { disposed = true; cleanup(); };
  }, [kind]);

  return (
    <div ref={boxRef} className={`absolute inset-0 z-[1] ${className}`}>
      <canvas ref={canvasRef} aria-hidden className="block size-full" />
    </div>
  );
}
