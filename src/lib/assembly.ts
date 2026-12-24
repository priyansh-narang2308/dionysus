import { AssemblyAI } from "assemblyai";
import { z } from "zod";
import { env } from "../env";
import { Type } from "@google/genai";
import { BULK_MODELS, generateText } from "./gemini-integration";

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

/** The same shape as chaptersSchema, in the form Gemini needs to be held to it. */
const CHAPTERS_FORMAT = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      firstSentence: { type: Type.INTEGER },
      gist: { type: Type.STRING },
      headline: { type: Type.STRING },
      summary: { type: Type.STRING },
    },
    required: ["firstSentence", "gist", "headline", "summary"],
  },
};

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
  const prompt = `Split this meeting transcript into chapters, one per topic, in order. A short meeting may have only one.
For each chapter:
- "firstSentence": the number of the sentence where the chapter starts. The first chapter starts at 0.
- "gist": the topic in 2 to 5 words
- "headline": one sentence
- "summary": two or three sentences with any decisions and next steps
Use only what is said in the transcript.

TRANSCRIPT:
${sentences.map((s, i) => `[${i}] ${s.text}`).join("\n")}`;

  for (const name of BULK_MODELS) {
    const response = await generateText(prompt, {
      models: [name],
      // A long meeting takes a while to read
      timeout: 60_000,
      responseMimeType: "application/json",
      responseSchema: CHAPTERS_FORMAT,
    });
    if (!response) continue;
    try {
      return readChapters(response, sentences);
    } catch (error) {
      console.error(`${name} sent chapters that could not be used:`, error);
    }
  }
  throw new Error("The AI service could not summarise this meeting");
};

const readChapters = (json: string, sentences: Sentence[]) => {
  const chapters = chaptersSchema
    .parse(JSON.parse(json))
    .filter((c) => c.firstSentence >= 0 && c.firstSentence < sentences.length)
    .sort((a, b) => a.firstSentence - b.firstSentence)
    // Two chapters cannot start at the same place
    .filter((c, i, all) => c.firstSentence !== all[i - 1]?.firstSentence);
  if (chapters.length === 0) throw new Error("No chapter matches the transcript");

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
