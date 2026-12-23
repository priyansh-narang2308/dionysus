"use client";

import { useEffect, useRef } from "react";

/** Full-page 3D layer behind the content. See scene.ts for what is in it. */
export function FloatingScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let stop: (() => void) | undefined;
    let cancelled = false;

    // Loaded separately so the page is readable before three.js arrives.
    import("./scene")
      .then(({ startScene }) => {
        if (!cancelled) stop = startScene(canvas);
      })
      .catch((error) => console.error("3D scene unavailable:", error));

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 h-lvh w-full opacity-0 transition-opacity duration-1000 motion-reduce:absolute"
    />
  );
}
