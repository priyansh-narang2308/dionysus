import Link from "next/link";
import { SignedIn, SignedOut } from "@clerk/nextjs";
import { cn } from "@/lib/utils";

export const REPO_URL = "https://github.com/priyansh-narang2308/dionysus";

export const container = "mx-auto w-full max-w-[1320px] px-5 md:px-10 lg:px-14";

export const pill =
  "inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-semibold outline-none transition-[transform,background-color,border-color] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-fibre focus-visible:ring-offset-2 focus-visible:ring-offset-ink active:scale-[0.97]";

export const pillPrimary = "bg-mist text-ink hover:bg-white";

/** Primary call to action: sign up when signed out, dashboard when signed in. */
export function StartLink({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const classes = cn(pill, pillPrimary, "h-13 px-6 text-base", className);
  return (
    <>
      <SignedOut>
        <Link href="/sign-up" className={classes}>
          {children}
        </Link>
      </SignedOut>
      <SignedIn>
        <Link href="/dashboard" className={classes}>
          Open dashboard
        </Link>
      </SignedIn>
    </>
  );
}

export function SectionHeading({
  title,
  children,
  className,
  scene,
}: {
  title: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  /** The pose the 3D scene takes while this heading is on screen. */
  scene?: string;
}) {
  return (
    <div data-scene={scene} className={cn("max-w-2xl", className)}>
      <h2 className="font-display text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1.02] font-light tracking-[-0.03em] text-balance">
        {title}
      </h2>
      {children && (
        <p className="text-mist/65 mt-5 max-w-[54ch] text-[17px] leading-relaxed text-pretty">
          {children}
        </p>
      )}
    </div>
  );
}
