import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollTilt } from "./scroll-tilt";
import { SectionHeading, container } from "./primitives";

const faqs = [
  {
    question: "Does it work with private repositories?",
    answer:
      "Yes. Add a GitHub access token when you create the project. It is used once to read your files and recent commits, and it isn’t saved. Because of that, later commits only appear for public repositories.",
  },
  {
    question: "Where does my code go?",
    answer:
      "Your source files and their summaries are stored in the project’s database, so answers can show you the code. Google Gemini processes your code to write summaries and answers. Meeting recordings are transcribed by AssemblyAI.",
  },
  {
    question: "Can I trust the answers?",
    answer:
      "Treat them as a well-informed starting point. AI can be wrong, so every answer comes with the files it was based on, and you can check the code yourself.",
  },
  {
    question: "What does it cost?",
    answer:
      "One credit reads one file. You get 150 free credits when you sign up, and $1 buys 50 more. Asking questions doesn’t use credits, and there is no subscription.",
  },
  {
    question: "What if my repository can’t be read?",
    answer:
      "If none of its files can be indexed, the project isn’t created and your credits are returned.",
  },
  {
    question: "Does it keep up when my code changes?",
    answer:
      "New commits are fetched and summarised when you open the dashboard. The files used for answers are read once, when you create the project. To refresh them, create the project again.",
  },
  {
    question: "Can my team use the same project?",
    answer:
      "Yes. Share the invite link from your dashboard. Anyone who signs in with it can see the project’s commits, meetings and saved answers, so only send it to people you trust.",
  },
  {
    question: "Which meeting recordings can I upload?",
    answer: "MP3, WAV and M4A files, up to 50 MB each.",
  },
];

export function Faq() {
  return (
    <section
      id="faq"
      data-scene="faq"
      className="border-mist/12 scroll-mt-18 overflow-x-clip border-t py-24 outline-none md:py-32"
    >
      <div
        className={`${container} grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20`}
      >
        <SectionHeading
          title="Questions, answered."
          className="lg:sticky lg:top-32 lg:self-start"
        >
          What people usually want to know before connecting a repository.
        </SectionHeading>

        <ScrollTilt rotateX={18}>
          <Accordion type="single" collapsible defaultValue={faqs[0]!.question}>
            {faqs.map((faq) => (
              <AccordionItem
                key={faq.question}
                value={faq.question}
                className="border-mist/12"
              >
                <AccordionTrigger className="hover:text-fibre focus-visible:ring-fibre [&>svg]:text-mist/55 cursor-pointer items-center py-6 text-lg font-semibold transition-colors duration-150 hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-mist/70 max-w-[60ch] pb-7 text-[16.5px] leading-relaxed text-pretty">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </ScrollTilt>
      </div>
    </section>
  );
}
