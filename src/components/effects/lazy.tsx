"use client";

import dynamic from "next/dynamic";
import type { ComponentType, ReactNode } from "react";
import LazyMount from "./LazyMount";

// Lazily loaded versions of the decorative scenes.
//
// Each scene is code-split (three.js / ogl and the shaders only download when a scene is about
// to be shown, instead of shipping in every page's initial JavaScript) and wrapped in
// LazyMount so it only runs while it is near the viewport. Import scenes from here, not from
// their files, so pages stay light.

type Loader<P> = () => Promise<{ default: ComponentType<P> }>;

function lazyScene<P extends object>(load: Loader<P>, placeholder?: (props: P) => ReactNode) {
  const Scene = dynamic(load, { ssr: false, loading: () => null }) as ComponentType<P>;
  function LazyScene(props: P) {
    const ph = placeholder?.(props) ?? null;
    return (
      <LazyMount placeholder={ph}>
        <Scene {...props} />
      </LazyMount>
    );
  }
  return LazyScene;
}

// Absolutely positioned scenes: nothing to reserve.
export const FeatureScene = lazyScene(() => import("./FeatureScene"));
export const HowItWorksStage = lazyScene(() => import("./HowItWorksStage"));
export const DtfTypeScene = lazyScene(() => import("./DtfTypeScene"));
export const ShieldLayers = lazyScene(() => import("./ShieldLayers"));
export const CryptoGlobe = lazyScene(() => import("./CryptoGlobe"));
export const DataRingsPortal = lazyScene(() => import("./DataRingsPortal"));
export const DotWaveField = lazyScene(() => import("./DotWaveField"));
export const ChainLightField = lazyScene(() => import("./ChainLightField"));
