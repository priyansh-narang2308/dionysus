"use client";

import { useState } from "react";
import { FileCode2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollTilt } from "./scroll-tilt";
import { SectionHeading, container } from "./primitives";

type SourceFile = { path: string; start: number; code: string };
type Example = { question: string; answer: string[]; files: SourceFile[] };

// Hand-written answers; the excerpts are condensed from this repository.
const examples: Example[] = [
  {
    question: "How are credits charged for a new project?",
    answer: [
      "Dionysus counts the files in the repository before it creates anything. If you have fewer credits than files, it stops with “Insufficient credits”.",
      "Otherwise it creates the project and takes one credit per file from your balance.",
    ],
    files: [
      {
        path: "src/server/api/routers/project.ts",
        start: 30,
        code: `const currCredits = user.credits || 0
const fileCount = await checkCredits(
    input.githubUrl,
    input.githubToken
)

if (currCredits < fileCount) {
    throw new Error("Insufficient credits")
}`,
      },
      {
        path: "src/lib/github-loader-files.ts",
        start: 39,
        code: `const fileCount = treeData.tree.filter(
    item => item.type === "blob"
).length

return fileCount`,
      },
    ],
  },
  {
    question: "How does it find the right files?",
    answer: [
      "Your question becomes an embedding, which is compared with the summary of every indexed file in the project.",
      "The ten closest files go to the model along with their source code, so the answer comes from your repository.",
    ],
    files: [
      {
        path: "src/app/(main)/dashboard/_components/actions.ts",
        start: 25,
        code: `const queryVector = await generateEmbedding(question)
// ...
FROM "SourceCodeEmbedding"
WHERE 1 - ("summaryEmbedding" <=> \${vectorQuery}::vector) > 0.3
AND "projectId" = \${projectId}
ORDER BY "similarity" DESC
LIMIT 10`,
      },
      {
        path: "src/lib/gemini-integration.ts",
        start: 140,
        code: `export async function generateEmbedding(
    text: string
): Promise<number[]> {`,
      },
    ],
  },
  {
    question: "What happens after I upload a meeting?",
    answer: [
      "The recording goes to AssemblyAI, which transcribes it. Gemini then splits the transcript into chapters.",
      "Each chapter is saved with its start time, end time, headline and summary. The meeting is then marked as completed.",
    ],
    files: [
      {
        path: "src/lib/assembly.ts",
        start: 32,
        code: `const transcript = await client.transcripts.transcribe({
    audio: meetingUrl,
});
// ...
const { paragraphs } = await client.transcripts.paragraphs(
    transcript.id
);
return splitIntoChapters(paragraphs);`,
      },
      {
        path: "src/app/api/process-meeting/route.ts",
        start: 32,
        code: `await db.$transaction([
    db.issue.createMany({
        data: chapters.map((chapter) => ({
            ...chapter,
            meetingId: meeting.id,
        })),
    }),
    db.meeting.update({
        where: { id: meeting.id },
        data: {
            status: "COMPLETED",
            name: chapters[0]?.headline ?? meeting.name,
        },
    }),
])`,
      },
    ],
  },
];

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fibre";

export function ExampleSection() {
  const [active, setActive] = useState(0);
  const [fileIndex, setFileIndex] = useState(0);
  const example = examples[active]!;
  const file = example.files[fileIndex]!;

  return (
    <section
      id="example"
      className="scroll-mt-18 overflow-x-clip py-24 outline-none md:py-32"
    >
      <div className={container}>
        <SectionHeading
          scene="example"
          title="Ask a question. See the code behind the answer."
        >
          Here is Dionysus explained through its own repository. Pick a
          question, then open the files that support it.
        </SectionHeading>

        <ScrollTilt
          rotateX={28}
          className="border-mist/12 bg-ink-raised mt-12 grid overflow-hidden rounded-2xl border lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
        >
          <div className="border-mist/12 flex flex-col border-b lg:border-r lg:border-b-0">
            <ul className="border-mist/12 border-b p-2">
              {examples.map((item, i) => (
                <li key={item.question}>
                  <button
                    type="button"
                    aria-pressed={i === active}
                    onClick={() => {
                      setActive(i);
                      setFileIndex(0);
                    }}
                    className={cn(
                      "w-full cursor-pointer rounded-xl px-4 py-3 text-left text-[15px] font-medium transition-colors duration-150",
                      focusRing,
                      i === active
                        ? "bg-cobalt/30 text-mist"
                        : "text-mist/60 hover:text-mist",
                    )}
                  >
                    {item.question}
                  </button>
                </li>
              ))}
            </ul>
            <div
              aria-live="polite"
              className="text-mist/80 space-y-4 p-6 text-[16px] leading-relaxed lg:min-h-64"
            >
              {example.answer.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="flex min-w-0 flex-col">
            <div className="border-mist/12 flex overflow-x-auto border-b">
              {example.files.map((f, i) => (
                <button
                  key={f.path}
                  type="button"
                  aria-pressed={i === fileIndex}
                  onClick={() => setFileIndex(i)}
                  className={cn(
                    "font-code flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-6 py-4 text-[13px] transition-colors duration-150",
                    focusRing,
                    i === fileIndex
                      ? "border-fibre text-mist"
                      : "text-mist/55 hover:text-mist border-transparent",
                  )}
                >
                  <FileCode2 className="size-3.5" aria-hidden />
                  {f.path.split("/").pop()}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-x-auto p-6">
              <p className="font-code text-mist/55 mb-5 text-[12.5px]">
                {file.path}, from line {file.start}
              </p>
              <pre className="font-code text-mist/90 text-[13px] leading-[1.75]">
                <code>{file.code}</code>
              </pre>
            </div>
          </div>
        </ScrollTilt>
      </div>
    </section>
  );
}
