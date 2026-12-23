import { SectionHeading, container } from "./primitives";
import { ScrollTilt } from "./scroll-tilt";
import { cn } from "@/lib/utils";

// Real commits from this repository.
const commits = [
  {
    hash: "9422f52",
    message: "fix: Reduced to 0.3 for better indexing",
    summary:
      "Lowered the similarity threshold for code search from 0.5 to 0.3, so more files qualify as matches.",
  },
  {
    hash: "834800c",
    message: "fix: Sequentialize embeddings to avoid rate limits",
    summary:
      "Files are now summarised and embedded one at a time, with a 300 ms pause between them.",
  },
];

const chapters = [
  {
    time: "00:00 – 06:40",
    title: "Moving indexing to a background job",
    summary:
      "Large repositories take too long in one request. The team agrees to queue them.",
  },
  {
    time: "06:40 – 11:15",
    title: "Who owns the billing page",
    summary: "Design hands over the final version. Release is set for Friday.",
  },
  {
    time: "11:15 – 18:02",
    title: "Search results for short questions",
    summary:
      "One-word questions return weak matches. Two fixes are proposed for testing.",
  },
];

const details = [
  {
    title: "Saved answers",
    body: "Keep a good answer with its files attached, so the next person who asks can find it.",
  },
  {
    title: "Shared projects",
    body: "Send an invite link. Teammates see the same commits, meetings and saved answers.",
  },
  {
    title: "Summaries for every file",
    body: "Each file gets a short explanation of its job, written for someone new to the code.",
  },
];

const panel = "rounded-2xl border border-mist/12 bg-ink-raised";
const h3 =
  "font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.08] font-light tracking-[-0.025em] text-balance";
const body =
  "mt-4 max-w-[44ch] text-[17px] leading-relaxed text-mist/65 text-pretty";

export function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-18 overflow-x-clip py-24 outline-none md:py-32"
    >
      <div className={container}>
        <SectionHeading
          scene="features"
          title="Keep up with the code, and the talk around it."
        />

        <div className="mt-16 grid items-center gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div>
            <h3 className={h3}>Commits that explain themselves</h3>
            <p className={body}>
              Dionysus reads the diff of each recent commit and writes down what
              changed, so “fix stuff” stops being a mystery.
            </p>
          </div>
          <ScrollTilt rotateX={10} rotateY={-24}>
            <ol className={cn(panel, "divide-mist/12 divide-y")}>
              {commits.map((commit) => (
                <li key={commit.hash} className="p-6 md:p-7">
                  <p className="font-code text-mist/60 text-[13px] leading-relaxed">
                    <span className="text-fibre">{commit.hash}</span>{" "}
                    {commit.message}
                  </p>
                  <p className="mt-3 text-[16.5px] leading-relaxed">
                    {commit.summary}
                  </p>
                </li>
              ))}
            </ol>
          </ScrollTilt>
        </div>

        <div className="mt-24 grid items-center gap-10 lg:mt-32 lg:grid-cols-[7fr_5fr] lg:gap-20">
          <ScrollTilt
            rotateX={10}
            rotateY={24}
            className="order-last lg:order-first"
          >
            <figure className={panel}>
              <ol className="divide-mist/12 divide-y">
                {chapters.map((chapter) => (
                  <li
                    key={chapter.time}
                    className="grid gap-x-8 gap-y-2 p-6 sm:grid-cols-[7.5rem_1fr] md:p-7"
                  >
                    <span className="font-code text-fibre text-[13px] leading-6 whitespace-nowrap">
                      {chapter.time}
                    </span>
                    <div>
                      <p className="font-semibold">{chapter.title}</p>
                      <p className="text-mist/65 mt-1.5 text-[15px] leading-relaxed">
                        {chapter.summary}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <figcaption className="border-mist/12 text-mist/55 border-t px-6 py-3.5 text-[13px] md:px-7">
                Sample meeting
              </figcaption>
            </figure>
          </ScrollTilt>
          <div>
            <h3 className={h3}>Meetings you can skim</h3>
            <p className={body}>
              Upload a recording and get it back as chapters, each with a
              headline, a summary and the time it happened.
            </p>
          </div>
        </div>

        <dl className="border-mist/12 mt-24 grid gap-10 border-t pt-12 md:grid-cols-3 lg:mt-32">
          {details.map((detail) => (
            <div key={detail.title}>
              <dt className="text-lg font-semibold">{detail.title}</dt>
              <dd className="text-mist/65 mt-2 max-w-[38ch] leading-relaxed text-pretty">
                {detail.body}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
