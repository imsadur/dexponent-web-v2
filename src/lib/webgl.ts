// WebGL context release for effect cleanups.
//
// Losing a context in a React effect cleanup is only safe when the canvas is really gone. If
// the same canvas element is mounted again (React Strict Mode re-runs effects in development;
// Suspense can hide and re-show content), getContext() hands back the context we just lost and
// every shader then fails to compile. So: wait a moment, and only release the context if the
// canvas has left the document. A canvas that is still attached keeps its (healthy) context
// for the next effect run; a detached one frees its GPU slot right away instead of waiting for
// garbage collection, which matters with client-side navigation (the tab never reloads).
export function releaseWhenDetached(canvas: HTMLCanvasElement | null | undefined) {
  if (!canvas) return;
  window.setTimeout(() => {
    if (canvas.isConnected) return;
    try {
      // Returns the canvas's existing context (never creates one of the other kind).
      const gl = (canvas.getContext("webgl2") || canvas.getContext("webgl")) as WebGLRenderingContext | null;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      /* context already gone */
    }
  }, 50);
}
