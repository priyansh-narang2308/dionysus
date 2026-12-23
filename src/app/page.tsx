import { Geist_Mono, Hanken_Grotesk, Newsreader } from "next/font/google";
import { cn } from "@/lib/utils";
import { ExampleSection } from "@/components/landing/example";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { ClosingCta, Footer } from "@/components/landing/footer";
import { Hero, HeroBackdrop } from "@/components/landing/hero";
import { FloatingScene } from "@/components/landing/floating-scene";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Navbar } from "@/components/landing/navbar";
import { Pricing } from "@/components/landing/pricing";
import { SmoothScroll } from "@/components/landing/smooth-scroll";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
});
const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export default function HomePage() {
  return (
    <div
      className={cn(
        newsreader.variable,
        hanken.variable,
        geistMono.variable,
        "bg-ink font-grotesk text-mist relative isolate min-h-screen antialiased scheme-dark",
      )}
    >
      <SmoothScroll />
      <HeroBackdrop />
      <FloatingScene />
      <Navbar />
      <main>
        <Hero />
        <ExampleSection />
        <Features />
        <HowItWorks />
        <Pricing />
        <Faq />
        <ClosingCta />
      </main>
      <Footer />
    </div>
  );
}
