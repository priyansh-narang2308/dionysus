"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { container, pill, pillPrimary } from "./primitives";

const links = [
  { name: "Example", href: "#example" },
  { name: "Features", href: "#features" },
  { name: "How it works", href: "#how-it-works" },
  { name: "Pricing", href: "#pricing" },
  { name: "FAQ", href: "#faq" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    // The menu only exists below lg, so drop it when the window grows past that.
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onDesktop = () => setOpen(false);
    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-200",
        open
          ? "border-mist/10 bg-ink"
          : scrolled
            ? "border-mist/10 bg-ink/80 backdrop-blur-md"
            : "border-transparent",
      )}
    >
      <nav
        aria-label="Main"
        className={cn(container, "flex h-18 items-center gap-10")}
      >
        <Link
          href="/"
          className="focus-visible:ring-fibre flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2"
        >
          <Image src="/logo.png" width={28} height={24} alt="" priority />
          <span className="text-[19px] font-semibold tracking-[-0.02em]">
            Dionysus
          </span>
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-mist/65 hover:text-mist focus-visible:ring-fibre rounded-sm text-[15px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2"
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2 sm:gap-5">
          <SignedOut>
            <Link
              href="/sign-in"
              className="text-mist/75 hover:text-mist focus-visible:ring-fibre hidden rounded-sm text-[15px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 sm:block"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className={cn(pill, pillPrimary, "h-10 px-4.5 text-[15px]")}
            >
              Get started
            </Link>
          </SignedOut>
          <SignedIn>
            <Link
              href="/dashboard"
              className={cn(pill, pillPrimary, "h-10 px-4.5 text-[15px]")}
            >
              Dashboard
            </Link>
            <UserButton />
          </SignedIn>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="focus-visible:ring-fibre -mr-2.5 grid size-11 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-2 lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <ul
          id="mobile-menu"
          className={cn(container, "border-mist/10 border-t py-3 lg:hidden")}
        >
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block py-3 text-lg font-medium"
              >
                {link.name}
              </a>
            </li>
          ))}
          <SignedOut>
            <li className="sm:hidden">
              <Link
                href="/sign-in"
                className="text-mist/65 block py-3 text-lg font-medium"
              >
                Sign in
              </Link>
            </li>
          </SignedOut>
        </ul>
      )}
    </header>
  );
}
