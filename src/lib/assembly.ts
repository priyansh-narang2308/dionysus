import { AssemblyAI } from "assemblyai";
import { z } from "zod";
import { env } from "../env";
import { generateText } from "./gemini-integration";

const client = new AssemblyAI({
  apiKey: env.ASSEMBLYAI_API_KEY,
});



function msToTime(ms: number) {
  const seconds = ms / 1000;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
}

const chaptersSchema = z
  .array(
    z.object({
      firstSentence: z.number().int(),
      gist: z.string(),
      headline: z.string(),
      summary: z.string(),
    }),
  )
  .min(1);

export const processMeeting = async (meetingUrl: string) => {
  const transcript = await client.transcripts.transcribe({
    audio: meetingUrl,
  });

  if (transcript.status === "error") {
    throw new Error(`AssemblyAI Error: ${transcript.error}`);
  }

  if (!transcript.text) {
    throw new Error("No transcript found: The audio might be silent or have no speech.");
  }

  // Sentences, not paragraphs: one paragraph can cover several topics, which would share its times
  const { sentences } = await client.transcripts.sentences(transcript.id);
  return splitIntoChapters(sentences);
};

type Sentence = { text: string; start: number; end: number };

// AssemblyAI no longer offers chapters, so Gemini finds where each topic starts.
// It only picks sentence numbers: the times always come from the recording.
const splitIntoChapters = async (sentences: Sentence[]) => {
  const response = await generateText(
    `Split this meeting transcript into chapters, one per topic, in order. A short meeting may have only one.
Return a JSON array. Each item has:
- "firstSentence": the number of the sentence where the chapter starts. The first chapter starts at 0.
- "gist": the topic in 2 to 5 words
- "headline": one sentence
- "summary": two or three sentences with any decisions and next steps
Use only what is said in the transcript.

TRANSCRIPT:
${sentences.map((p, i) => `[${i}] ${p.text}`).join("\n")}`,
    { responseMimeType: "application/json" },
  );
  if (!response) {
    throw new Error("The AI service could not summarise this meeting");
  }

  const chapters = chaptersSchema
    .parse(JSON.parse(response))
    .filter((c) => c.firstSentence >= 0 && c.firstSentence < sentences.length)
    .sort((a, b) => a.firstSentence - b.firstSentence)
    // Two chapters cannot start at the same place
    .filter((c, i, all) => c.firstSentence !== all[i - 1]?.firstSentence);

  return chapters.map(({ firstSentence, ...chapter }, i) => {
    const nextStart = chapters[i + 1]?.firstSentence ?? sentences.length;
    const last = sentences[nextStart - 1]!;
    return {
      ...chapter,
      start: msToTime(sentences[firstSentence]!.start),
      end: msToTime(last.end),
    };
  });
};
