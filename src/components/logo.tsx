import { useId } from "react";

/** The tile every part of the mark is made from, on a 100 x 100 canvas. */
const TILE = "M4 48V26A22 22 0 0 1 26 4H48V26A22 22 0 0 1 26 48Z";

/** Keep in step with src/app/icon.svg and public/logo.png. */
export function LogoMark({ className }: { className?: string }) {
  const id = useId();
  const light = `${id}-light`;
  const deep = `${id}-deep`;

  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
      <defs>
        <linearGradient id={light} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8fd3ff" />
          <stop offset="1" stopColor="#3b7bff" />
        </linearGradient>
        <linearGradient id={deep} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#3f7dff" />
          <stop offset="1" stopColor="#1b4fd8" />
        </linearGradient>
      </defs>
      {[0, 90, 180, 270].map((angle, i) => (
        <path
          key={angle}
          d={TILE}
          transform={`rotate(${angle} 50 50)`}
          fill={`url(#${i % 2 ? deep : light})`}
        />
      ))}
    </svg>
  );
}
