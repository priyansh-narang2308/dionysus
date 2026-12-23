import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { FibreArc } from "./fibre-arc";
import { HeroDepth } from "./scroll-tilt";
import { StartLink, container, pill } from "./primitives";

const sources = ["Source files", "Commits", "Meeting recordings"];

export function Hero() {
  return (
    <section data-scene="hero" className="overflow-clip">
      <HeroDepth
        className={cn(
          container,
          "flex min-h-svh flex-col justify-center pt-32 pb-20",
        )}
      >
        <h1 className="animate-rise font-display max-w-[13ch] text-[clamp(3.1rem,7vw,5.75rem)] leading-[0.98] font-light tracking-[-0.035em] text-balance">
          Every file in your repo,{" "}
          <em className="text-fibre">woven into one answer.</em>
        </h1>
        <p className="animate-rise text-mist/70 mt-7 max-w-[46ch] text-[17px] leading-relaxed text-pretty [animation-delay:70ms] md:text-[18.5px]">
          Connect a GitHub repository and ask about it in plain English.
          Dionysus answers from your own source code and shows you the files it
          used.
        </p>
        <div className="animate-rise mt-10 flex flex-wrap items-center gap-3 [animation-delay:140ms]">
          <StartLink className="shadow-[0_10px_40px_rgb(27_79_216/0.5)]">
            Connect a repository
            <ArrowRight className="size-4" strokeWidth={2.25} />
          </StartLink>
          <a
            href="#example"
            className={cn(
              pill,
              "border-fibre/30 hover:border-fibre/60 hover:bg-cobalt/25 h-13 border px-6 text-base",
            )}
          >
            See an example
          </a>
        </div>
        <div className="animate-rise text-mist/60 mt-16 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm [animation-delay:210ms]">
          <span>Reads your</span>
          <ul className="flex flex-wrap gap-2">
            {sources.map((source) => (
              <li
                key={source}
                className="border-mist/15 bg-ink/40 text-mist/80 rounded-lg border px-2.5 py-1 text-[13px]"
              >
                {source}
              </li>
            ))}
          </ul>
        </div>
      </HeroDepth>
    </section>
  );
}

/** Sits behind the 3D scene, which floats between it and the copy. */
export function HeroBackdrop() {
  return (
    <div className="absolute inset-x-0 top-0 -z-20 h-svh overflow-clip">
      <FibreArc className="absolute inset-0 block size-full" />
      {/* Keeps the copy readable where the fibres pass behind it. */}
      <div
        aria-hidden
        className="from-ink/80 via-ink/85 to-ink/60 lg:from-ink/95 lg:via-ink/80 absolute inset-0 bg-linear-to-b lg:bg-linear-to-r lg:via-38% lg:to-transparent lg:to-64%"
      />
      <div
        aria-hidden
        className="to-ink absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent"
      />
    </div>
  );
}
