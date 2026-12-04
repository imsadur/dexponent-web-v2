"use client";

import { useEffect, useState } from "react";

// The page loader announces when it has finished so entrance animations (e.g. the hero)
// start as it fades out instead of playing hidden underneath it.
export const LOADER_DONE_EVENT = "dex:loaded";

declare global {
  interface Window {
    __dexLoaded?: boolean;
  }
}

export function markLoaderDone() {
  window.__dexLoaded = true;
  window.dispatchEvent(new Event(LOADER_DONE_EVENT));
}

export function useLoaderDone() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (window.__dexLoaded) {
      setDone(true);
      return;
    }
    const onDone = () => setDone(true);
    window.addEventListener(LOADER_DONE_EVENT, onDone);
    return () => window.removeEventListener(LOADER_DONE_EVENT, onDone);
  }, []);
  return done;
}
