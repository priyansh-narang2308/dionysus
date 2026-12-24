"use server"

import { streamText } from "ai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { createStreamableValue } from "@ai-sdk/rsc"
import { auth } from "@clerk/nextjs/server"
import { generateEmbedding, modelsToTry, reportModelFailure } from "@/lib/gemini-integration"
import { db } from "@/server/db"
import { isProjectMember } from "@/server/lib/membership"

const google = createGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
})

export async function askQuestion(question: string, projectId: string) {
    if (!question.trim()) {
        throw new Error("Question cannot be empty")
    }
    const { userId } = await auth()
    if (!userId || !(await isProjectMember(userId, projectId))) {
        throw new Error("Project not found")
    }
    const stream = createStreamableValue<string>("")
    // Stays undefined when there was no answer to save
    const saved = createStreamableValue<boolean | undefined>(undefined)

    const queryVector = await generateEmbedding(question)
    const vectorQuery = `[${queryVector.join(",")}]`

    const result = await db.$queryRaw<{ fileName: string, sourceCode: string, summary: string }[]>`SELECT 
    "fileName","sourceCode","summary"
    ,
    1- ("summaryEmbedding" <=> ${vectorQuery}::vector) AS "similarity"
    FROM "SourceCodeEmbedding"
    WHERE 1- ("summaryEmbedding" <=> ${vectorQuery}::vector) > 0.3
    AND "projectId" = ${projectId}
    ORDER BY "similarity" DESC
    LIMIT 10
    `

    let context = ""

    for (const doc of result) {
        context += `source: ${doc.fileName}\nCode: \n${doc.sourceCode}\nSummary: ${doc.summary}\n\n`
    }
    void (async () => {
        try {
            const prompt = `
        You are an AI code assistant who answers questions about the codebase. Your target audience is a technical intern.
        AI assistant is a brand new, powerful, human-like artificial intelligence.
        The traits of AI include expert knowledge, helpfulness, cleverness, and articulateness.
        AI is a well-behaved and well-mannered individual.
        AI is always friendly, kind, and inspiring, and he is eager to provide vivid and thoughtful responses to the user.
        AI has the sum of all knowledge in their brain, and is able to accurately answer nearly any question about any topic.
        If the question is asking about code or a specific file, AI will provide the detailed answer, giving step by step instructions.

        START CONTEXT BLOCK
        ${context}
        END CONTEXT BLOCK

        START QUESTION
        ${question}
        END QUESTION

        AI assistant will take into account any CONTEXT BLOCK that is provided in a conversation.
        If the context does not provide the answer to question, the AI assistant will say, "I'm sorry, but I don't know the answer."
        AI assistant will not apologize for previous responses, but instead will indicate new information was gained.
        AI assistant will not invent anything that is not drawn directly from the context.
        Start with the answer itself, without a greeting or introduction.
        Answer in markdown syntax, with code snippets if needed. Be as detailed as possible when answering.
        `

            let answer = ""
            for (const name of modelsToTry()) {
                // Move on if the model has not started answering in time
                const abort = new AbortController()
                const timer = setTimeout(() => abort.abort(), 15_000)
                try {
                    const { textStream } = streamText({
                        model: google(name),
                        prompt,
                        maxRetries: 0,
                        abortSignal: abort.signal,
                        // Errors are reported here and end the stream instead of throwing
                        onError: ({ error }) => console.error(`${name} failed to answer:`, error),
                    })
                    for await (const delta of textStream) {
                        clearTimeout(timer)
                        answer += delta
                        stream.update(delta)
                    }
                } catch (error) {
                    // Do not mix a half-finished answer with a second one
                    if (answer) throw error
                } finally {
                    clearTimeout(timer)
                }
                if (answer) break
                reportModelFailure(name)
            }
            if (!answer) {
                stream.update("The AI service is busy right now. Please try again in a minute.")
                return
            }
            await db.saveQuestion.create({
                data: {
                    projectId,
                    userId,
                    question: question.trim(),
                    answer,
                    filesReference: result.map(({ fileName, sourceCode, summary }) => ({ fileName, sourceCode, summary })),
                }
            }).then(() => saved.update(true), (error) => {
                console.error("Could not save the answer:", error)
                saved.update(false)
            })
        } catch (error) {
            console.error("Error in askQuestion stream:", error)
            stream.update("An error occurred while generating the answer.")
        } finally {
            stream.done()
            saved.done()
        }
    })()

    return { output: stream.value, saved: saved.value, filesReferences: result }
}