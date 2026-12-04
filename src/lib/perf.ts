// Device budget for the decorative canvas / WebGL scenes.
//
// The site runs many animated scenes; on phones and older laptops they compete for a weak GPU
// and CPU. These helpers let every scene pick a cheaper path from one place:
//   - isLowPower(): few cores, little memory, or the user asked to save data.
//   - isCoarsePointer(): touch-first device (phones, tablets).
//   - capDpr(max): the canvas pixel ratio to render at. Touch devices are capped at 1.5 and
//     low-power devices at 1, which cuts the pixels shaded per frame by 2–4x on high-DPI phones.

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

let lowPowerCache: boolean | null = null;

export function isLowPower(): boolean {
  if (typeof window === "undefined") return false;
  if (lowPowerCache !== null) return lowPowerCache;
  const nav = navigator as NavigatorWithHints;
  const cores = nav.hardwareConcurrency || 8;
  const memory = nav.deviceMemory ?? 8;
  lowPowerCache = cores <= 4 || memory <= 4 || nav.connection?.saveData === true;
  return lowPowerCache;
}

export function isCoarsePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

export function capDpr(max = 2): number {
  if (typeof window === "undefined") return 1;
  const dpr = window.devicePixelRatio || 1;
  let cap = max;
  if (isCoarsePointer()) cap = Math.min(cap, 1.5);
  if (isLowPower()) cap = Math.min(cap, 1);
  return Math.max(1, Math.min(dpr, cap));
}
