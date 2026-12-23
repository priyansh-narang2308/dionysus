"use client";

import { useState } from "react";
import { ScrollTilt } from "./scroll-tilt";
import { SectionHeading, StartLink, container } from "./primitives";

// Mirrors the signup credits in schema.prisma and the rules in lib/stripe.ts.
const FREE_CREDITS = 150;
const CREDITS_PER_DOLLAR = 50;
const MIN_PURCHASE = 25;
const PURCHASE_STEP = 5;

function creditsToBuy(files: number) {
  const missing = files - FREE_CREDITS;
  if (missing <= 0) return 0;
  return Math.max(
    MIN_PURCHASE,
    Math.ceil(missing / PURCHASE_STEP) * PURCHASE_STEP,
  );
}

export function Pricing() {
  const [files, setFiles] = useState(320);
  const credits = creditsToBuy(files);

  return (
    <section
      id="pricing"
      className="scroll-mt-18 overflow-x-clip py-24 outline-none md:py-32"
    >
      <div
        className={`${container} grid items-center gap-12 lg:grid-cols-2 lg:gap-20`}
      >
        <SectionHeading scene="pricing" title="One credit reads one file.">
          Your first {FREE_CREDITS} credits are free. After that, $1 buys{" "}
          {CREDITS_PER_DOLLAR} more. There is no subscription, and asking
          questions doesn’t use credits.
        </SectionHeading>

        <ScrollTilt
          rotateX={12}
          rotateY={-24}
          className="border-mist/12 bg-ink-raised rounded-2xl border p-6 md:p-9"
        >
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="file-count" className="text-mist/70">
              Files in your repository
            </label>
            <output
              htmlFor="file-count"
              className="text-xl font-semibold tabular-nums"
            >
              {files}
            </output>
          </div>
          <input
            id="file-count"
            type="range"
            min={10}
            max={1150}
            step={10}
            value={files}
            onChange={(e) => setFiles(Number(e.target.value))}
            className="accent-fibre mt-5 h-6 w-full cursor-pointer"
          />

          <div className="border-mist/12 mt-7 flex flex-wrap items-end justify-between gap-6 border-t pt-7">
            <div aria-live="polite">
              <p className="font-display text-6xl font-light tracking-[-0.03em] tabular-nums">
                ${(credits / CREDITS_PER_DOLLAR).toFixed(2)}
              </p>
              <p className="text-mist/65 mt-2">
                {credits === 0
                  ? "Covered by your free credits"
                  : `${credits} credits on top of your free ${FREE_CREDITS}`}
              </p>
            </div>
            <StartLink className="h-12 px-5 text-[15px]">Start free</StartLink>
          </div>
        </ScrollTilt>
      </div>
    </section>
  );
}
