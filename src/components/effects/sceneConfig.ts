// Plain values shared between the scenes and the sections that drive them. Kept out of the scene
// files so importing them does not pull a scene (and three.js) into a page's initial bundle.
export type StageKind = "lps" | "managers";
export const STEP_DURATION = 5.4; // seconds per How-it-works scene

export const PROTECTION_LAYERS_IMG = "/images/about/security-stack.webp"; // Figma "Neon Glass Security Stack"
