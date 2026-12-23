import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { cn } from "@/lib/utils";
import { ScrollTilt } from "./scroll-tilt";
import { REPO_URL, StartLink, container } from "./primitives";

export function ClosingCta() {
  return (
    <section
      data-scene="closing"
      className="relative isolate flex min-h-svh flex-col justify-end overflow-clip pt-[50svh] pb-28 md:pb-32"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_50%_115%,rgb(27_79_216/0.55),transparent)]"
      />
      <ScrollTilt
        rotateX={32}
        className={cn(container, "flex flex-col items-center text-center")}
      >
        <h2 className="font-display max-w-[16ch] text-[clamp(2.6rem,6vw,4.75rem)] leading-none font-light tracking-[-0.035em] text-balance">
          Your repo already has <em className="text-fibre">the answer.</em>
        </h2>
        <StartLink className="mt-10">
          Connect a repository
          <ArrowRight className="size-4" strokeWidth={2.25} />
        </StartLink>
      </ScrollTilt>
    </section>
  );
}

const footerLinks = [
  { name: "Features", href: "#features" },
  { name: "Pricing", href: "#pricing" },
  { name: "FAQ", href: "#faq" },
  { name: "GitHub", href: REPO_URL },
];

export function Footer() {
  return (
    <footer className="border-mist/12 border-t">
      <div
        className={cn(
          container,
          "flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-9",
        )}
      >
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-6" />
          <span className="font-semibold tracking-[-0.02em]">Dionysus</span>
        </div>
        <ul className="flex gap-7">
          {footerLinks.map((link) => (
            <li key={link.name}>
              <a
                href={link.href}
                className="text-mist/65 hover:text-mist focus-visible:ring-fibre rounded-sm text-[15px] transition-colors duration-150 outline-none focus-visible:ring-2"
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
