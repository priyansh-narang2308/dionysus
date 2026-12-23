import { ScrollTilt } from "./scroll-tilt";
import { SectionHeading, container } from "./primitives";

const steps = [
  {
    title: "Paste a GitHub link",
    body: "Dionysus counts the files and tells you the cost before anything is charged.",
  },
  {
    title: "Let it read",
    body: "Every file is summarised and indexed, so you can search by meaning.",
  },
  {
    title: "Start asking",
    body: "Ask where something lives or why it works that way. Each answer lists its files.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-mist/12 scroll-mt-18 overflow-x-clip border-t py-24 outline-none md:py-32"
    >
      <div className={container}>
        <SectionHeading
          scene="steps"
          title="From link to first answer in three steps."
        />
        <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
          {steps.map((step, i) => (
            <li key={step.title}>
              <ScrollTilt rotateX={50} delay={i * 0.12}>
                <span
                  aria-hidden
                  className="font-display text-fibre text-5xl font-light italic"
                >
                  {i + 1}
                </span>
                <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
                <p className="text-mist/65 mt-2 max-w-[36ch] text-[17px] leading-relaxed text-pretty">
                  {step.body}
                </p>
              </ScrollTilt>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
