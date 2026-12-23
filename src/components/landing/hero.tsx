import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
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

/** A soft glow behind the 3D logo, low on phones and to the right on desktop. */
export function HeroBackdrop() {
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 top-0 -z-20 h-svh bg-[radial-gradient(60%_38%_at_80%_68%,rgb(27_79_216/0.32),transparent)] lg:bg-[radial-gradient(42%_58%_at_77%_49%,rgb(27_79_216/0.38),transparent)]"
    />
  );
}
