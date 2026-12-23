import { GoogleGenAI, type GenerateContentConfig } from "@google/genai";
import type { Document } from "@langchain/core/documents";

export const genAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!
});

export const model = "gemini-flash-latest";

// Used when the main model is overloaded, which happens at busy times
export const fallbackModel = "gemini-flash-lite-latest";

export const NO_SUMMARY = "No summary generated.";

const BUSY_FOR_MS = 60_000;
let mainModelBusyUntil = 0;

/** The models to try, in order. Skips the main one for a minute after it fails. */
export const modelsToTry = () =>
    Date.now() < mainModelBusyUntil ? [fallbackModel] : [model, fallbackModel];

export const reportModelFailure = (name: string) => {
    if (name === model) mainModelBusyUntil = Date.now() + BUSY_FOR_MS;
}

/** Returns undefined when no model could answer. */
export const generateText = async (
    prompt: string,
    { models = modelsToTry(), ...config }: GenerateContentConfig & { models?: string[] } = {}
) => {
    for (const name of models) {
        try {
            const response = await genAI.models.generateContent({
                model: name,
                contents: prompt,
                config: { ...config, httpOptions: { timeout: 20_000 } }
            });
            if (response.text) return response.text;
        } catch (error) {
            console.error(`${name} failed:`, error instanceof Error ? error.message : error);
            reportModelFailure(name);
        }
    }
    return undefined;
}

// Files and commits are summarised in bulk, so the light model goes first: faster, and higher limits
const BULK_MODELS = [fallbackModel, model];

const MAX_DIFF_CHARS = 40_000;

export const summariseCommitFromGemini = async (diff: string): Promise<string> => {

    const summary = await generateText(`You are an expert programmer, and you are trying to summarize a git diff.

Reminders about the git diff format:

For every file, there are a few metadata lines, like (for example):

\`\`\`
diff --git a/lib/index.js b/lib/index.js
index aadf691..bfef603 100644
--- a/lib/index.js
+++ b/lib/index.js
\`\`\`

This means that \`lib/index.js\` was modified in this commit. Note that this is only an example.

Then there is a specifier of the lines that were modified.

A line starting with \`+\` means it was added.  
A line starting with \`-\` means that line was deleted.  
A line that starts with neither \`+\` nor \`-\` is code given for context and better understanding.  
It is not part of the diff.

[...]

EXAMPLE SUMMARY COMMENTS:

\`\`\`
* Raised the amount of returned recordings from \`10\` to \`100\` [packages/server/recordings_api.ts], [packages/server/constants.ts]
* Fixed a typo in the github action name [.github/workflows/gpt-commit-summarizer.yml]
* Moved the \`octokit\` initialization to a separate file [src/octokit.ts], [src/index.ts]
* Added an OpenAI API for completions [packages/utils/apis/openai.ts]
* Lowered numeric tolerance for test files
\`\`\`

Most commits will have less comments than this examples list.

The last comment does not include the file names, because there were more than two relevant files in the hypothetical commit.

Do not include parts of the example in your summary.

It is given only as an example of appropriate comments.

Summarise the following git diff:

${diff.slice(0, MAX_DIFF_CHARS)}`, { models: BULK_MODELS });

    return summary ?? NO_SUMMARY;
};


export async function summarizeCode(doc: Document) {
    console.log("Getting summary for: ", doc.metadata.source);
    const code = doc.pageContent.slice(0, 10000); // limit to 10000 chars
    const prompt = `You are an intelligent senior software engineer specializing in developer onboarding.
You are explaining the purpose and functionality of the file "${doc.metadata.source}" to a new junior engineer.
Provide a high-level summary that covers:
1. The primary responsibility of this file.
2. The key functions, classes, or constants it exports.
3. How it fits into the overall architecture (if clear from the code).

Keep the explanation clear, professional, and under 100 words.
---
CODE:
${code}
---
SUMMARY:`;

    return (await generateText(prompt, { models: BULK_MODELS })) ?? NO_SUMMARY;
}

// Must match the vector(768) column in schema.prisma. The model returns 3072 by default.
export const EMBEDDING_DIMENSIONS = 768;

/** Waits and tries again when Gemini is rate limited or overloaded. */
const withRetry = async <T>(run: () => Promise<T>, attempts = 4): Promise<T> => {
    for (let attempt = 1; ; attempt++) {
        try {
            return await run();
        } catch (error) {
            const status = (error as { status?: number }).status;
            if (attempt >= attempts || (status !== 429 && status !== 503)) throw error;
            await new Promise(resolve => setTimeout(resolve, 1000 * 2 ** attempt));
        }
    }
}

export async function generateEmbedding(text: string): Promise<number[]> {
    if (!text.trim()) {
        throw new Error("Cannot create an embedding from empty text");
    }
    const response = await withRetry(() => genAI.models.embedContent({
        model: "models/gemini-embedding-001",
        contents: [{ parts: [{ text }] }],
        config: { outputDimensionality: EMBEDDING_DIMENSIONS }
    }));

    const values = response.embeddings?.[0]?.values ?? [];
    if (values.length !== EMBEDDING_DIMENSIONS) {
        throw new Error(`Expected ${EMBEDDING_DIMENSIONS} embedding values, got ${values.length}`);
    }
    return values;
}
