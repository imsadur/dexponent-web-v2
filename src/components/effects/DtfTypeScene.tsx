"use client";

// Port of "DTF types — Index, Spot, Perp WebGL graphics.html" (three.js), scenes kept as
// authored:
//   index — allocation ring whose token weights drift from target, then rebalance back.
//   spot  — positions as glass columns; the manager signals swaps, logged as they happen.
//   perp  — price ribbon switching long / short / hedged, PnL settling into USDC.
// Our changes: the Index green #2EE59D is the brand green #3DC486; Geist from next/font;
// current three.js (lights ×π, sRGB canvas textures, colour-space chunk in the custom
// shaders); one renderer per card sized to its box; renders only while on screen and the
// tab is visible; pointer orbits the camera slightly; reduced motion draws one still frame;
// everything is disposed on unmount. Without WebGL it calls `onFail`.

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GeistSans } from "geist/font/sans";
import { releaseWhenDetached } from "../../lib/webgl";
import { capDpr } from "../../lib/perf";

export type DtfSceneName = "index" | "spot" | "perp" | "returns";

const FONT = GeistSans.style.fontFamily;
const BRAND = "#3dc486";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = (t: number) => 1 - Math.pow(1 - t, 3);
const bump = (l: number) => (l > 0 && l < 1 ? Math.min(1, l * 6, (1 - l) * 6) : 0);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
function rr(x: CanvasRenderingContext2D, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }

// Per-stage helpers; every texture is tracked so the stage can dispose it.
function makeKit(reduced: boolean) {
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const textures: THREE.Texture[] = [];
  function canvasTex(w, h, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) {
    const c = document.createElement("canvas"); c.width = w * DPR; c.height = h * DPR; const x = c.getContext("2d")!; x.scale(DPR, DPR); draw(x, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.userData = { c, x, w, h }; textures.push(t); return t;
  }
  const GLOW = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.4)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  function glow(color, size, op = 0.6) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); s.userData.op = op; return s; }
  function fade(o: THREE.Object3D, a: number) { o.traverse((n: any) => { if (n.material) n.material.opacity = (n.userData.op ?? 1) * a; }); o.visible = a > 0.003; }
  // Pill sprite with a fixed canvas width so it can be redrawn.
  function pill(text, accent, { h = 0.36, W = 300, icon = null as string | null, bold = false } = {}) {
    const H = 56, t = canvasTex(W, H, () => {});
    const s: any = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.scale.set((h * W) / H, h, 1); s.renderOrder = 20;
    s.set = (str, col = accent) => {
      const { x } = t.userData; x.clearRect(0, 0, W, H); x.font = `${bold ? 600 : 500} 25px ${FONT}`; const tw = x.measureText(str).width + (icon ? 30 : 0) + 40, X = (W - tw) / 2;
      rr(x, X, 4, tw, H - 8, (H - 8) / 2); x.fillStyle = "rgba(6,16,13,.86)"; x.fill(); x.lineWidth = 1.6; x.strokeStyle = col; x.globalAlpha = 0.75; x.stroke(); x.globalAlpha = 1;
      let cx = X + 20; if (icon === "dot") { x.fillStyle = col; x.beginPath(); x.arc(cx + 7, H / 2, 6, 0, 7); x.fill(); cx += 30; }
      x.fillStyle = "#eef6f2"; x.textBaseline = "middle"; x.fillText(str, cx, H / 2 + 1); t.needsUpdate = true;
    };
    s.set(text); return s;
  }
  function coinSprite(bg, fg, glyph, size, ring = false) {
    const t = canvasTex(64, 64, (x) => {
      x.beginPath(); x.arc(32, 32, 27, 0, 7);
      if (ring) { x.fillStyle = "#081a14"; x.fill(); x.lineWidth = 5; x.strokeStyle = bg; x.stroke(); x.fillStyle = bg; } else { x.fillStyle = bg; x.fill(); x.fillStyle = fg; }
      x.font = `700 ${glyph.length > 2 ? 17 : 24}px ${FONT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(glyph, 32, 34);
    });
    const g = new THREE.Group(); const gl = glow(bg, size * 2.4, 0.45); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(size, size, 1); g.add(gl, s); return g;
  }
  return { reduced, textures, canvasTex, glow, fade, pill, coinSprite };
}
type Kit = ReturnType<typeof makeKit>;
type Stage = { root: THREE.Group };
type Built = { cam: THREE.Vector3; look: THREE.Vector3; fov?: number; update: (t: number) => void };

/* ================= INDEX: allocation ring that drifts and rebalances ================= */
const INDEX_PAL = [BRAND, "#80ffc7", "#c7ff6b", "#169e72"], TOK = ["ETH", "BTC", "USDC", "AERO"];
function buildIndex(S: Stage, K: Kit): Built {
  const { glow, pill, reduced: REDUCED } = K;
  const g = new THREE.Group(); S.root.add(g);
  const ringU: any = {
    uC: { value: new THREE.Vector4() }, uHi: { value: -1 }, uTime: { value: 0 }, uWall: { value: 0 },
    c0: { value: new THREE.Color(INDEX_PAL[0]) }, c1: { value: new THREE.Color(INDEX_PAL[1]) }, c2: { value: new THREE.Color(INDEX_PAL[2]) }, c3: { value: new THREE.Color(INDEX_PAL[3]) },
  };
  const VS = "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }";
  const FS = `varying vec3 vP; uniform vec4 uC; uniform float uHi; uniform float uTime; uniform float uWall; uniform vec3 c0,c1,c2,c3;
    void main(){
      float a=fract(atan(-vP.z,vP.x)/6.2831853+1.0); float r=length(vP.xz);
      float i=3.0; vec3 c=c3;
      if(a<uC.x){ i=0.0; c=c0; } else if(a<uC.y){ i=1.0; c=c1; } else if(a<uC.z){ i=2.0; c=c2; }
      float d=min(min(min(a,1.0-a),abs(a-uC.x)),min(abs(a-uC.y),abs(a-uC.z)))*6.2831853*r;
      if(d<0.045) discard;
      float hi=(abs(i-uHi)<0.5)?(0.35+0.35*sin(uTime*7.0)):0.0;
      vec3 col;
      if(uWall>0.5){ col=c*(0.32+0.25*smoothstep(-0.2,0.3,vP.y)); }
      else { col=mix(c*0.55,c,smoothstep(1.45,2.4,r)); col+=vec3(1.0)*0.18*smoothstep(2.3,2.4,r); }
      col*=1.0+hi;
      gl_FragColor=vec4(col,1.0);
      #include <colorspace_fragment>
    }`;
  const mk = (geo, wall) => { const u = Object.assign({}, ringU, { uWall: { value: wall } }); const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide })); g.add(m); return m; };
  const top = new THREE.RingGeometry(1.45, 2.4, 160, 1); top.rotateX(-Math.PI / 2); top.translate(0, 0.3, 0);
  const rings = [mk(top, 0), mk(new THREE.CylinderGeometry(2.4, 2.4, 0.3, 160, 1, true).translate(0, 0.15, 0), 1), mk(new THREE.CylinderGeometry(1.45, 1.45, 0.3, 160, 1, true).translate(0, 0.15, 0), 1)];
  const share = () => { rings.forEach((m: any) => { m.material.uniforms.uC.value.copy(ringU.uC.value); m.material.uniforms.uHi.value = ringU.uHi.value; m.material.uniforms.uTime.value = ringU.uTime.value; }); };
  // target track with ticks
  const track = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(161)].map((_, i) => { const a = (i / 160) * Math.PI * 2; return V(Math.cos(a) * 2.62, 0.3, -Math.sin(a) * 2.62); })), new THREE.LineDashedMaterial({ color: BRAND, transparent: true, opacity: 0.5, dashSize: 0.08, gapSize: 0.06 })); track.computeLineDistances(); g.add(track);
  const T = [0.35, 0.3, 0.2, 0.15], cum = (w) => [w[0], w[0] + w[1], w[0] + w[1] + w[2]];
  const ticks = cum(T).concat([0]).map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.22), new THREE.MeshBasicMaterial({ color: 0xc7ff6b })); g.add(m); return m; });
  cum(T).concat([0]).forEach((c, i) => { const a = c * Math.PI * 2; ticks[i].position.set(Math.cos(a) * 2.62, 0.32, -Math.sin(a) * 2.62); ticks[i].rotation.y = a; });
  // center core
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.18, 48), new THREE.MeshStandardMaterial({ color: 0x08291c, metalness: 0.6, roughness: 0.35, emissive: 0x04140d }));
  core.position.y = 0.09; g.add(core); const cg = glow(BRAND, 2.2, 0.55); cg.position.y = 0.6; g.add(cg);
  const pulse = new THREE.Mesh(new THREE.RingGeometry(1, 1.04, 128), new THREE.MeshBasicMaterial({ color: 0xc7ff6b, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); pulse.rotation.x = -Math.PI / 2; pulse.position.y = 0.33; g.add(pulse);
  // orbs + labels
  const orbs = INDEX_PAL.map((c, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 28), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.2 })); const gl = glow(c, 1, 0.35); const lab = pill(TOK[i], c, { h: 0.3, W: 260 }); S.root.add(m, gl, lab); return { m, gl, lab, last: "" }; });
  const status = pill("Target weights", BRAND, { h: 0.38, W: 360, icon: "dot", bold: true }); status.position.set(0, 2.75, 0); S.root.add(status);
  const DRIFTS = [[0.44, 0.25, 0.18, 0.13], [0.29, 0.39, 0.19, 0.13], [0.33, 0.26, 0.29, 0.12], [0.3, 0.27, 0.17, 0.26]];
  let w = T.slice(), lastState = "";
  return {
    cam: V(0, 5.3, 7.6), look: V(0, 0.55, 0),
    update: (t) => {
      const P = 6, cyc = Math.floor(t / P), p = (t % P) / P, D = DRIFTS[cyc % DRIFTS.length];
      const hiIdx = D.reduce((bi, v, i) => (Math.abs(v - T[i]) > Math.abs(D[bi] - T[bi]) ? i : bi), 0);
      const dr = eio(seg(p, 0.12, 0.48)), rb = eio(seg(p, 0.62, 0.8));
      w = T.map((tv, i) => lerp(lerp(tv, D[i], dr), tv, rb));
      const c = cum(w); ringU.uC.value.set(c[0], c[1], c[2], 1); ringU.uTime.value = t; ringU.uHi.value = p > 0.4 && p < 0.66 ? hiIdx : -1; share();
      g.rotation.y = REDUCED ? 0 : t * 0.08;
      const pl = seg(p, 0.62, 0.9); pulse.scale.setScalar(0.5 + pl * 2.4); (pulse.material as THREE.MeshBasicMaterial).opacity = pl > 0 && pl < 1 ? (1 - pl) * 0.9 : 0;
      cg.material.opacity = 0.45 + 0.2 * Math.sin(t * 2) + (pl > 0 && pl < 1 ? (1 - pl) * 0.5 : 0);
      let start = 0;
      orbs.forEach((o, i) => {
        const mid = (start + w[i] / 2) * Math.PI * 2 + g.rotation.y; start += w[i];
        const x = Math.cos(mid) * 1.93, z = -Math.sin(mid) * 1.93, y = 0.95 + Math.sin(t * 1.4 + i) * 0.06 * (REDUCED ? 0 : 1);
        o.m.position.set(x, y, z); o.m.scale.setScalar(0.1 + w[i] * 0.55); o.gl.position.set(x, y, z); o.gl.scale.setScalar(0.8 + w[i] * 2.5);
        o.lab.position.set(x, y + 0.42 + w[i] * 0.4, z); const s = `${TOK[i]} ${Math.round(w[i] * 100)}%`; if (s !== o.last) { o.last = s; o.lab.set(s, INDEX_PAL[i]); }
      });
      const state = p < 0.4 ? "Target weights" : p < 0.62 ? `Drift detected · ${TOK[hiIdx]}` : "Rebalanced";
      if (state !== lastState) { lastState = state; status.set(state, p >= 0.4 && p < 0.62 ? "#c7ff6b" : BRAND); }
    },
  };
}

/* ================= SPOT: managed positions with a trade log ================= */
const SP = { main: 0xc3a6ff, deep: 0x7f62f0, light: 0xe6dcff };
const SPOT_TOK = [["ETH", "#8ea2ff"], ["BTC", "#f7a447"], ["SOL", "#b98cff"], ["AERO", "#7ae2d0"]];
function buildSpot(S: Stage, K: Kit): Built {
  const { glow, pill, coinSprite, canvasTex, fade, reduced: REDUCED } = K;
  const X = [-2.1, -0.7, 0.7, 2.1], H = 2.6;
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.5), new THREE.MeshStandardMaterial({ color: 0x120d22, metalness: 0.5, roughness: 0.4 })); base.position.y = -0.07; S.root.add(base);
  const baseEdge = new THREE.LineSegments(new THREE.EdgesGeometry(base.geometry), new THREE.LineBasicMaterial({ color: SP.main, transparent: true, opacity: 0.45 })); baseEdge.position.copy(base.position); S.root.add(baseEdge);
  let sz = [0.3, 0.26, 0.24, 0.2];
  const cols = X.map((x, i) => {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.82, H, 0.82), new THREE.MeshStandardMaterial({ color: 0x1a1233, transparent: true, opacity: 0.28, metalness: 0.6, roughness: 0.15, depthWrite: false })); glass.position.set(x, H / 2, 0);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry), new THREE.LineBasicMaterial({ color: SP.main, transparent: true, opacity: 0.7 })); edge.position.copy(glass.position);
    const fill = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1, 0.64).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: SP.deep, emissive: SP.deep, emissiveIntensity: 0.45, transparent: true, opacity: 0.85, metalness: 0.3, roughness: 0.4 })); fill.position.set(x, 0.02, 0);
    const fe = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.64, 1, 0.64).translate(0, 0.5, 0)), new THREE.LineBasicMaterial({ color: SP.light, transparent: true, opacity: 0.7 })); fe.position.copy(fill.position);
    const c = coinSprite(SPOT_TOK[i][1], "#120a24", SPOT_TOK[i][0], 0.42);
    const lab = pill("", SPOT_TOK[i][1], { h: 0.26, W: 200 });
    S.root.add(glass, edge, fill, fe, c, lab); return { x, fill, fe, c, lab, last: "" };
  });
  const mgr = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshStandardMaterial({ color: SP.light, emissive: SP.main, emissiveIntensity: 0.8 })); mgr.position.set(0, 3.55, -0.4);
  const mg = glow(SP.main, 1.2, 0.7); mg.position.copy(mgr.position); S.root.add(mgr, mg);
  const mLab = pill("Manager", "#c3a6ff", { h: 0.3, W: 240, icon: "dot" }); mLab.position.set(0, 3.98, -0.4); S.root.add(mLab);
  const beamGeo = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 1, 0)]);
  const beam = new THREE.Line(beamGeo, new THREE.LineBasicMaterial({ color: SP.light, transparent: true, opacity: 0 })); S.root.add(beam);
  const sig = glow(0xffffff, 0.35, 1); S.root.add(sig);
  const fly = coinSprite("#e6dcff", "#1a1030", "⇄", 0.36); S.root.add(fly);
  const toast = pill("", "#c3a6ff", { h: 0.34, W: 420, bold: true }); S.root.add(toast);
  const logT = canvasTex(330, 150, () => {}); const log = new THREE.Sprite(new THREE.SpriteMaterial({ map: logT, transparent: true, depthWrite: false, depthTest: false })); log.scale.set(1.9, (1.9 * 150) / 330, 1); log.renderOrder = 20; log.position.set(-2.45, 3.45, -0.4); S.root.add(log);
  const entries: string[] = [];
  const drawLog = () => {
    const { x } = logT.userData; x.clearRect(0, 0, 330, 150); rr(x, 2, 2, 326, 146, 18); x.fillStyle = "rgba(14,9,28,.85)"; x.fill(); x.strokeStyle = "rgba(195,166,255,.45)"; x.lineWidth = 1.5; x.stroke();
    x.font = `600 17px ${FONT}`; x.fillStyle = "#c3a6ff"; x.fillText("Activity log", 18, 30);
    entries.slice(-3).reverse().forEach((e, i) => { x.globalAlpha = 1 - i * 0.28; x.font = `500 17px ${FONT}`; x.fillStyle = "#efe9ff"; x.fillText(e, 18, 64 + i * 30); }); x.globalAlpha = 1; logT.needsUpdate = true;
  };
  const TRADES = [[0, 1, 0.06], [2, 0, 0.05], [1, 3, 0.07], [3, 2, 0.04], [0, 2, 0.05], [1, 0, 0.06]];
  let lastCyc = -1, from = 0, to = 1, amt = 0.05, sStart = sz.slice();
  entries.push("Bought SOL", "Sold AERO"); drawLog();
  return {
    cam: V(2.4, 3.4, 9.0), look: V(0, 1.45, 0),
    update: (t) => {
      const P = 2.8, cyc = Math.floor(t / P), p = (t % P) / P;
      if (cyc !== lastCyc) { lastCyc = cyc; const tr = TRADES[cyc % TRADES.length]; from = tr[0]; to = tr[1]; amt = tr[2]; sStart = sz.slice(); toast.set(`Swap ${SPOT_TOK[from][0]} → ${SPOT_TOK[to][0]}`); }
      const mv = eio(seg(p, 0.28, 0.7));
      sz = sStart.map((v, i) => v + (i === from ? -amt : i === to ? amt : 0) * mv);
      if (p > 0.7 && entries[entries.length - 1] !== `${SPOT_TOK[from][0]} → ${SPOT_TOK[to][0]}`) { entries.push(`${SPOT_TOK[from][0]} → ${SPOT_TOK[to][0]}`); drawLog(); }
      cols.forEach((c, i) => {
        const h = Math.max(0.05, sz[i] * 7.2); c.fill.scale.y = h; c.fe.scale.y = h; c.c.position.set(c.x, h + 0.32 + Math.sin(t * 1.6 + i) * 0.04 * (REDUCED ? 0 : 1), 0);
        c.lab.position.set(c.x, -0.38, 0.75); const s = `${SPOT_TOK[i][0]} ${Math.round(sz[i] * 100)}%`; if (s !== c.last) { c.last = s; c.lab.set(s, SPOT_TOK[i][1]); }
        (c.fill.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.45 + (i === from || i === to ? 0.5 * bump(seg(p, 0.25, 0.75)) : 0);
      });
      // signal from manager to source column
      const srcTop = V(X[from], sz[from] * 7.2 + 0.32, 0);
      const sp = seg(p, 0, 0.26); const a = mgr.position, pos = a.clone().lerp(srcTop, eio(sp));
      beamGeo.attributes.position.setXYZ(0, a.x, a.y, a.z); beamGeo.attributes.position.setXYZ(1, srcTop.x, srcTop.y, srcTop.z); beamGeo.attributes.position.needsUpdate = true;
      (beam.material as THREE.LineBasicMaterial).opacity = bump(seg(p, 0, 0.4)) * 0.7; sig.position.copy(pos); sig.material.opacity = bump(sp);
      // coin flies from source to destination
      const fl = seg(p, 0.26, 0.7), dstTop = V(X[to], sz[to] * 7.2 + 0.32, 0), m = srcTop.clone().lerp(dstTop, eio(fl)); m.y += Math.sin(Math.PI * fl) * 1.1;
      fly.position.copy(m); fade(fly, bump(fl));
      toast.position.set(lerp(X[from], X[to], 0.5), Math.min(2.95, Math.max(srcTop.y, dstTop.y) + 0.75) + seg(p, 0.2, 0.9) * 0.15, 0.5); toast.material.opacity = bump(seg(p, 0.18, 0.95));
      mgr.rotation.y = t * 1.2; mg.material.opacity = 0.5 + 0.4 * bump(sp);
    },
  };
}

/* ================= PERP: price ribbon, long / short / hedged, USDC settlement ================= */
const PC = { main: 0x6fd6e6, deep: 0x1f8fa0, light: 0xd2f7fc, short: 0xff8fb1 };
function buildPerp(S: Stage, K: Kit): Built {
  const { glow, pill, coinSprite, fade, reduced: REDUCED } = K;
  const N = 140, X0 = -4.2, X1 = 2.0, HEADX = 2.0;
  const f = (s) => 0.55 * Math.sin(s * 0.9) + 0.28 * Math.sin(s * 2.15 + 1.3) + 0.12 * Math.sin(s * 4.7 + 0.4);
  function ribbon(color, thick, op) {
    const pos = new Float32Array(N * 6), idx: number[] = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m: any = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }));
    m.set = (pts, z) => { for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = ((-dy / L) * thick) / 2, ny = ((dx / L) * thick) / 2; pos.set([pts[i][0] + nx, pts[i][1] + ny, z, pts[i][0] - nx, pts[i][1] - ny, z], i * 6); } geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere(); };
    return m;
  }
  const areaPos = new Float32Array(N * 6), aIdx: number[] = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; aIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const aGeo = new THREE.BufferGeometry(); aGeo.setAttribute("position", new THREE.BufferAttribute(areaPos, 3)); aGeo.setIndex(aIdx);
  const area = new THREE.Mesh(aGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(PC.main) } },
    vertexShader: "varying float vY; void main(){ vY=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "varying float vY; uniform vec3 c; void main(){ gl_FragColor=vec4(c, 0.22*smoothstep(-1.2,1.6,vY));\n#include <colorspace_fragment>\n}",
  }));
  const main = ribbon(PC.main, 0.06, 1), ghost = ribbon(PC.deep, 0.035, 0.5);
  S.root.add(area, ghost, main);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })); const hg = glow(PC.main, 1.2, 0.9); S.root.add(hg, head);
  const entryGeo = new THREE.BufferGeometry().setFromPoints([V(X0, 0, 0), V(HEADX + 0.6, 0, 0)]);
  const entry = new THREE.Line(entryGeo, new THREE.LineDashedMaterial({ color: PC.light, transparent: true, opacity: 0.6, dashSize: 0.1, gapSize: 0.08 })); entry.computeLineDistances(); S.root.add(entry);
  const entryLab = pill("Entry", "#d2f7fc", { h: 0.24, W: 160 }); S.root.add(entryLab);
  const up = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 24), new THREE.MeshStandardMaterial({ color: PC.main, emissive: PC.main, emissiveIntensity: 0.6, transparent: true }));
  const dn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 24), new THREE.MeshStandardMaterial({ color: PC.short, emissive: PC.short, emissiveIntensity: 0.6, transparent: true })); dn.rotation.z = Math.PI;
  S.root.add(up, dn);
  const mode = pill("", "#6fd6e6", { h: 0.38, W: 300, bold: true, icon: "dot" }); S.root.add(mode);
  const pnl = pill("", "#6fd6e6", { h: 0.36, W: 360, bold: true }); pnl.position.set(0.6, 2.6, 0); S.root.add(pnl);
  // USDC settlement platform
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.14, 40), new THREE.MeshStandardMaterial({ color: 0x07222a, metalness: 0.6, roughness: 0.35 })); plat.position.set(2.75, -1.15, 0.4);
  const platRing = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: PC.main })); platRing.rotation.x = Math.PI / 2; platRing.position.set(2.75, -1.08, 0.4);
  const platG = glow(PC.main, 1.6, 0.35); platG.position.set(2.75, -1.0, 0.4);
  const usdcLab = pill("USDC", "#6fd6e6", { h: 0.26, W: 160 }); usdcLab.position.set(2.75, -1.55, 0.4);
  S.root.add(plat, platRing, platG, usdcLab);
  const coins = [...Array(5)].map(() => { const c = coinSprite("#2775ca", "#ffffff", "$", 0.3); S.root.add(c); return c; });
  const MODES = [{ n: "Long 3×", dir: 1, lev: 3, col: "#6fd6e6" }, { n: "Short 2×", dir: -1, lev: 2, col: "#ff8fb1" }, { n: "Hedged", dir: 0, lev: 1, col: "#d2f7fc" }];
  let lastCyc = -1, entryP = 0, lastPnl = "", lastMode = "";
  const pts = [...Array(N)].map(() => [0, 0]), gpts = [...Array(N)].map(() => [0, 0]);
  return {
    cam: V(-0.8, 2.1, 8.6), look: V(0.15, 0.55, 0),
    update: (t) => {
      const spd = REDUCED ? 0 : 0.55, P = 4.6, cyc = Math.floor(t / P), p = (t % P) / P;
      let M = MODES[2];
      if (cyc % 3 !== 2) { const s0 = HEADX * 0.9 + cyc * P * spd, s1 = HEADX * 0.9 + (cyc + 1) * P * spd; M = f(s1) >= f(s0) ? MODES[0] : MODES[1]; }
      for (let i = 0; i < N; i++) { const x = X0 + (i / (N - 1)) * (X1 - X0), s = x * 0.9 + t * spd; pts[i][0] = x; pts[i][1] = 0.75 + f(s); gpts[i][0] = x; gpts[i][1] = 0.75 + f(s - 0.35) * 0.85; }
      main.set(pts, 0); ghost.set(gpts, -1.1);
      for (let i = 0; i < N; i++) areaPos.set([pts[i][0], pts[i][1], -0.02, pts[i][0], -1.2, -0.02], i * 6);
      aGeo.attributes.position.needsUpdate = true; aGeo.computeBoundingSphere();
      const hy = pts[N - 1][1];
      if (cyc !== lastCyc) { lastCyc = cyc; entryP = hy; }
      head.position.set(HEADX, hy, 0); hg.position.set(HEADX, hy, 0); hg.material.opacity = 0.7 + 0.2 * Math.sin(t * 5);
      entryGeo.attributes.position.setXYZ(0, X0, entryP, 0); entryGeo.attributes.position.setXYZ(1, HEADX + 0.6, entryP, 0); entryGeo.attributes.position.needsUpdate = true; entry.computeLineDistances();
      entryLab.position.set(X0 + 0.5, entryP + 0.2, 0);
      const showUp = M.dir >= 0, showDn = M.dir <= 0, k = eo(seg(p, 0, 0.12)) * (1 - seg(p, 0.9, 1));
      up.position.set(HEADX, hy + 0.5 + Math.sin(t * 3) * 0.04, 0); up.scale.setScalar(Math.max(0.001, (M.dir === 0 ? 0.7 : 1) * k * (showUp ? 1 : 0)));
      dn.position.set(HEADX, hy - 0.5 - Math.sin(t * 3) * 0.04, 0); dn.scale.setScalar(Math.max(0.001, (M.dir === 0 ? 0.7 : 1) * k * (showDn ? 1 : 0)));
      mode.position.set(HEADX - 1.0, hy + (M.dir < 0 ? -0.85 : 0.85), 0); if (M.n !== lastMode) { lastMode = M.n; mode.set(M.n, M.col); } mode.material.opacity = k;
      const v = M.dir === 0 ? 120 + 260 * p : (hy - entryP) * M.dir * M.lev * 1400;
      const s = `${v >= 0 ? "+" : "−"}$${Math.abs(Math.round(v)).toLocaleString("en-US")} USDC`;
      if (s !== lastPnl) { lastPnl = s; pnl.set(s, v >= 0 ? "#6fd6e6" : "#ff8fb1"); }
      coins.forEach((c, i) => { const l = seg(p, 0.78 + i * 0.03, 0.94 + i * 0.03); const st = V(HEADX, hy, 0), en = V(2.75, -0.95, 0.4), q = st.clone().lerp(en, eio(l)); q.y += Math.sin(Math.PI * l) * 0.4; c.position.copy(q); fade(c, bump(l)); });
      platG.material.opacity = 0.3 + 0.5 * bump(seg(p, 0.82, 1));
    },
  };
}

/* ================= RETURNS: NAV up or down, fees, lock-in dial, bDXP reward =================
   For the Beta guide "Returns, fees and rewards" section. One 7s cycle:
   - the NAV line runs on; its pill shows the change since the cycle start, green when up and
     pink when down (performance can go either way);
   - twice a cycle a fee coin peels off the line head into the "Fees" tray;
   - a 30-tick dial counts lock days; at the end it flashes "Withdrawable";
   - a bDXP reward coin floats beside it ("beta reward", no promised value). */
const RC = { line: 0x3dc486, deep: 0x1d6b48, down: "#ff8fb1", gold: "#ffd36b" };
function buildReturns(S: Stage, K: Kit): Built {
  const { glow, pill, coinSprite, fade, reduced: REDUCED } = K;
  const N = 120, X0 = -3.6, X1 = 1.1;
  const f = (s: number) => 0.5 * Math.sin(s * 0.8) + 0.26 * Math.sin(s * 1.9 + 0.7) + 0.1 * Math.sin(s * 4.3 + 1.1);
  // NAV ribbon + soft area under it
  const pos = new Float32Array(N * 6), idx: number[] = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); lineGeo.setIndex(idx);
  const line = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: RC.line, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  const aPos = new Float32Array(N * 6); const aGeo = new THREE.BufferGeometry(); aGeo.setAttribute("position", new THREE.BufferAttribute(aPos, 3)); aGeo.setIndex(idx.slice());
  const area = new THREE.Mesh(aGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(RC.line) } },
    vertexShader: "varying float vY; void main(){ vY=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "varying float vY; uniform vec3 c; void main(){ gl_FragColor=vec4(c, 0.2*smoothstep(-1.3,1.4,vY));\n#include <colorspace_fragment>\n}",
  }));
  S.root.add(area, line);
  // baseline (cycle start NAV)
  const baseGeo = new THREE.BufferGeometry().setFromPoints([V(X0, 0, 0), V(X1 + 0.5, 0, 0)]);
  const base = new THREE.Line(baseGeo, new THREE.LineDashedMaterial({ color: 0xcfeee0, transparent: true, opacity: 0.45, dashSize: 0.1, gapSize: 0.08 })); S.root.add(base);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })); const hg = glow(RC.line, 1.2, 0.9); S.root.add(hg, head);
  const nav = pill("", BRAND, { h: 0.38, W: 330, bold: true, icon: "dot" }); S.root.add(nav);
  // fee tray
  const TX = 2.2, TY = -1.35;
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.12, 40), new THREE.MeshStandardMaterial({ color: 0x0a2419, metalness: 0.6, roughness: 0.35 })); tray.position.set(TX, TY, 0.3);
  const trayRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: RC.line })); trayRing.rotation.x = Math.PI / 2; trayRing.position.set(TX, TY + 0.07, 0.3);
  const trayG = glow(RC.line, 1.4, 0.3); trayG.position.set(TX, TY + 0.1, 0.3);
  const feeLab = pill("Fees · mgmt + perf", "#80ffc7", { h: 0.26, W: 300 }); feeLab.position.set(TX, TY - 0.42, 0.3);
  S.root.add(tray, trayRing, trayG, feeLab);
  const feeCoins = [0, 1].map(() => { const c = coinSprite("#80ffc7", "#04100b", "%", 0.28); S.root.add(c); return c; });
  // lock-in dial: 30 ticks, one per day
  const DX = 2.35, DY = 1.25, R = 0.62;
  const ticks = [...Array(30)].map((_, i) => {
    const a = Math.PI / 2 - (i / 30) * Math.PI * 2;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.02), new THREE.MeshBasicMaterial({ color: 0x1f4a37, transparent: true }));
    m.position.set(DX + Math.cos(a) * R, DY + Math.sin(a) * R, 0); m.rotation.z = a - Math.PI / 2; S.root.add(m); return m;
  });
  const dialG = glow(RC.line, 1.8, 0.25); dialG.position.set(DX, DY, -0.1); S.root.add(dialG);
  const lock = pill("", BRAND, { h: 0.3, W: 300, bold: true }); lock.position.set(DX, DY, 0.05); S.root.add(lock);
  const lockSub = pill("Lock-in", "#cfeee0", { h: 0.24, W: 200 }); lockSub.position.set(DX, DY + R + 0.35, 0); S.root.add(lockSub);
  // bDXP reward coin
  const reward = coinSprite(RC.gold, "#2a1d00", "bDXP", 0.5); S.root.add(reward);
  const rewardLab = pill("Beta reward", RC.gold, { h: 0.24, W: 220 }); S.root.add(rewardLab);
  const pts = [...Array(N)].map(() => [0, 0]);
  let lastCyc = -1, startY = 0, lastNav = "", lastLock = "";
  return {
    cam: V(-0.4, 1.2, 8.4), look: V(-0.1, 0.25, 0),
    update: (t) => {
      const P = 7, cyc = Math.floor(t / P), p = (t % P) / P, spd = REDUCED ? 0 : 0.5;
      for (let i = 0; i < N; i++) { const x = X0 + (i / (N - 1)) * (X1 - X0); pts[i][0] = x; pts[i][1] = 0.35 + f(x * 0.9 + t * spd); }
      for (let i = 0; i < N; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * 0.03, ny = (dx / L) * 0.03;
        pos.set([pts[i][0] + nx, pts[i][1] + ny, 0, pts[i][0] - nx, pts[i][1] - ny, 0], i * 6);
        aPos.set([pts[i][0], pts[i][1], -0.02, pts[i][0], -1.3, -0.02], i * 6);
      }
      lineGeo.attributes.position.needsUpdate = true; aGeo.attributes.position.needsUpdate = true; lineGeo.computeBoundingSphere(); aGeo.computeBoundingSphere();
      const hy = pts[N - 1][1];
      if (cyc !== lastCyc) { lastCyc = cyc; startY = hy; }
      baseGeo.attributes.position.setXYZ(0, X0, startY, 0); baseGeo.attributes.position.setXYZ(1, X1 + 0.5, startY, 0); baseGeo.attributes.position.needsUpdate = true; base.computeLineDistances();
      head.position.set(X1, hy, 0); hg.position.set(X1, hy, 0); hg.material.opacity = 0.7 + 0.2 * Math.sin(t * 5);
      const pct = (hy - startY) * 9, up = pct >= 0, col = up ? BRAND : RC.down;
      (line.material as THREE.MeshBasicMaterial).color.set(col); (area.material as THREE.ShaderMaterial).uniforms.c.value.set(col); (hg.material as THREE.SpriteMaterial).color.set(col);
      const s = `NAV ${up ? "+" : "−"}${Math.abs(pct).toFixed(1)}%`; if (s !== lastNav) { lastNav = s; nav.set(s, col); }
      nav.position.set(X1 - 0.9, hy + (up ? 0.6 : -0.6), 0.1);
      // fee coins drip from the head into the tray
      feeCoins.forEach((c, i) => { const l = seg(p, 0.25 + i * 0.35, 0.45 + i * 0.35); const st = V(X1, hy, 0), en = V(TX, TY + 0.15, 0.3), q = st.clone().lerp(en, eio(l)); q.y += Math.sin(Math.PI * l) * 0.5; c.position.copy(q); fade(c, bump(l)); });
      trayG.material.opacity = 0.25 + 0.5 * Math.max(bump(seg(p, 0.4, 0.55)), bump(seg(p, 0.75, 0.9)));
      // lock dial
      const days = Math.min(30, Math.floor(seg(p, 0.02, 0.82) * 30) + 1), done = p > 0.84;
      ticks.forEach((m, i) => { const on = i < days; (m.material as THREE.MeshBasicMaterial).color.set(done ? 0xc7ff6b : on ? RC.line : 0x1f4a37); });
      const ls = done ? "Withdrawable" : `Day ${days} of 30`; if (ls !== lastLock) { lastLock = ls; lock.set(ls, done ? "#c7ff6b" : BRAND); }
      dialG.material.opacity = done ? 0.3 + 0.35 * bump(seg(p, 0.84, 1)) : 0.22;
      // reward coin floats
      const rx = -2.6, ry = 2.0 + (REDUCED ? 0 : Math.sin(t * 1.3) * 0.12);
      reward.position.set(rx, ry, 0.3); reward.rotation.z = 0; rewardLab.position.set(rx, ry - 0.5, 0.3);
    },
  };
}

const BUILDERS: Record<DtfSceneName, (S: Stage, K: Kit) => Built> = { index: buildIndex, spot: buildSpot, perp: buildPerp, returns: buildReturns };

export default function DtfTypeScene({ scene, onFail }: { scene: DtfSceneName; onFail: () => void }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const failRef = useRef(onFail);
  failRef.current = onFail;

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current;
    if (!box || !canvas) return;
    let disposed = false;
    let cleanup = () => {};
    try {
      const probe = document.createElement("canvas");
      const probeCtx = probe.getContext("webgl2") || probe.getContext("webgl");
      if (!probeCtx) { failRef.current(); return; }
      probeCtx.getExtension("WEBGL_lose_context")?.loseContext(); // release the probe context right away
    } catch { failRef.current(); return; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Canvas text needs the font before textures are drawn.
    Promise.race([
      Promise.all(["500", "600", "700"].map((w) => document.fonts.load(`${w} 26px ${FONT}`))),
      new Promise((r) => setTimeout(r, 2000)),
    ]).catch(() => {}).then(() => {
      if (disposed) return;
      let renderer: THREE.WebGLRenderer;
      try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { failRef.current(); return; }
      renderer.setPixelRatio(capDpr(2)); renderer.setClearColor(0, 0);
      const K = makeKit(reduced);
      const sceneObj = new THREE.Scene(), root = new THREE.Group(); sceneObj.add(root);
      // three r155+ uses physical light units; scale by PI to match the r128 original.
      sceneObj.add(new THREE.AmbientLight(0xffffff, 0.45 * Math.PI));
      const dl = new THREE.DirectionalLight(0xffffff, 0.8 * Math.PI); dl.position.set(3, 6, 5); sceneObj.add(dl);
      const built = BUILDERS[scene]({ root }, K);
      const camera = new THREE.PerspectiveCamera(built.fov ?? 34, 4 / 3, 0.1, 100);
      const off = built.cam.clone().sub(built.look);
      let fit = 1, mx = 0, my = 0, sx = 0, sy = 0;

      const draw = (t: number) => {
        sx += (mx - sx) * 0.06; sy += (my - sy) * 0.06;
        const sp = new THREE.Spherical().setFromVector3(off.clone().multiplyScalar(fit)); sp.theta += sx * 0.3; sp.phi = clamp(sp.phi + sy * 0.15, 0.4, 1.5);
        camera.position.copy(built.look).add(new THREE.Vector3().setFromSpherical(sp)); camera.lookAt(built.look);
        built.update(t); renderer.render(sceneObj, camera);
      };
      const resize = () => {
        const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
        renderer.setSize(w, h, false); camera.aspect = w / h; fit = Math.max(1, 1.3 / camera.aspect); camera.updateProjectionMatrix();
        if (reduced) draw(9);
      };
      const ro = new ResizeObserver(resize); ro.observe(box); resize();
      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(box);
      const onMove = (e: PointerEvent) => { const r = box.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5; };
      const onLeave = () => { mx = my = 0; };
      box.addEventListener("pointermove", onMove); box.addEventListener("pointerleave", onLeave);

      let raf = 0;
      if (reduced) draw(9);
      else {
        const frame = (now: number) => { raf = requestAnimationFrame(frame); if (visible && !document.hidden) draw(now / 1000); };
        raf = requestAnimationFrame(frame);
      }

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
        box.removeEventListener("pointermove", onMove); box.removeEventListener("pointerleave", onLeave);
        sceneObj.traverse((o: any) => {
          o.geometry?.dispose?.();
          const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
          mats.forEach((m) => m.dispose());
        });
        K.textures.forEach((t) => t.dispose());
        renderer.dispose();
        releaseWhenDetached(renderer.domElement);
      };
    });
    return () => { disposed = true; cleanup(); };
  }, [scene]);

  return (
    <div ref={boxRef} className="absolute inset-0">
      <canvas ref={canvasRef} aria-hidden className="relative block size-full" />
    </div>
  );
}
