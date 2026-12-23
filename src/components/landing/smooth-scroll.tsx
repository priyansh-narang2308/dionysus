"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/** Eases wheel scrolling and glides to a section when a # link is clicked. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true });

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const link = (e.target as Element).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      const section =
        link && document.getElementById(link.getAttribute("href")!.slice(1));
      if (!section) return;

      // Without this the browser jumps there first and the glide never shows.
      e.preventDefault();
      history.pushState(null, "", link.hash);
      lenis.scrollTo(section, {
        duration: 1.3,
        easing: (t) =>
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
        // Keyboard users carry on from the section they jumped to.
        onComplete: () => {
          section.setAttribute("tabindex", "-1");
          section.focus({ preventScroll: true });
        },
      });
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);

  return null;
}
