"use client";

import { createContext, useContext, useRef } from "react";

// True while a card sits fully behind another card in a stack (StackedCards). The covered card is still on screen as far as an IntersectionObserver can tell,
// so without this its WebGL scene keeps rendering every frame under the card on top.
export const CoveredContext = createContext(false);

// The latest covered state as a ref, for render loops that read it every frame.
export function useCoveredRef() {
  const covered = useContext(CoveredContext);
  const ref = useRef(covered);
  ref.current = covered;
  return ref;
}
