import type { Transition } from "framer-motion";

// Shared bits for the small animated SVG explainers (Protocol feature rows and step cards,
// homepage "Why trade only for yourself?"): the palette, a looping transition and the pill label.

export const G = "#3dc486",
  MINT = "#80ffc7",
  PURPLE = "#c3a6ff",
  CYAN = "#6fd6e6",
  BLUE = "#5b8cff",
  PINK = "#ff8fb1",
  TEXT = "#e4f6ec",
  MUTED = "#8fb3a2";

export const loopT = (duration: number, extra: Transition = {}): Transition => ({ duration, repeat: Infinity, ease: "easeInOut", ...extra });

export function Chip({ x, y, text, color, w = 70 }: { x: number; y: number; text: string; color: string; w?: number }) {
  return (
    <g transform={`translate(${x - w / 2} ${y - 11})`}>
      <rect width={w} height="22" rx="11" fill="rgba(6,16,13,.9)" stroke={color} strokeOpacity="0.7" />
      <text x={w / 2} y="15" textAnchor="middle" fontSize="11" fontWeight="600" fill={TEXT}>
        {text}
      </text>
    </g>
  );
}

export type StepGraphic = (p: { play: boolean }) => React.ReactElement;
