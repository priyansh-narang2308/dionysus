"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import useProject from "@/hooks/use-project"
import { useRef, useState } from "react"
import { askQuestion } from "./actions"
import { readStreamableValue } from "@ai-sdk/rsc"

import { AnswerSheet } from "./answer-sheet"
import { type FileReference } from "./code-reference"
import { Check, Loader2, Save } from "lucide-react"
import { api } from "@/trpc/react"
import { toast } from "sonner"

// Questions that make sense for any repository
const STARTERS = ["What does this project do?", "How do I run it locally?", "Where is sign-in handled?"]

const AskQuestionCard = () => {
    const questionInput = useRef<HTMLTextAreaElement>(null)

    const { project } = useProject()
    const [open, setOpen] = useState(false)
    const [question, setQuestion] = useState("")
    const [loading, setLoading] = useState(false)
    const [filesReferences, setFilesReferences] = useState<FileReference[]>([])
    const [answer, setAnswer] = useState("")

    // What was asked, as the box can be edited afterwards
    const [asked, setAsked] = useState("")

    const utils = api.useUtils()
    const saveAnswer = api.project.saveAnswer.useMutation({
        onSuccess: async () => {
            // Waits for the list, so the spinner lasts until the question is in it
            await utils.project.getQuestions.invalidate()
            toast.success("Answer saved")
        },
        onError: () => {
            toast.error("Could not save the answer. Please try again.")
        }
    })

    const onSave = () => {
        if (!project) return
        saveAnswer.mutate({ projectId: project.id, question: asked, answer, filesReferences })
    }

    const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!project?.id || loading) return
        setAnswer("")
        setFilesReferences([])
        setAsked(question)
        saveAnswer.reset()
        setLoading(true)
        try {
            //fetch it from actions
            const { output, filesReferences } = await askQuestion(question, project.id)
            setOpen(true)
            setFilesReferences(filesReferences)

            for await (const delta of readStreamableValue(output)) {
                if (delta) {
                    setAnswer((ans) => ans + delta)
                }
            }
        } catch (error) {
            console.error("Failed to answer question:", error)
            toast.error("Could not answer that question. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <AnswerSheet
                open={open}
                onOpenChange={setOpen}
                question={asked}
                answer={answer}
                files={filesReferences}
                streaming={loading}
                action={
                    <Button
                        disabled={loading || !answer || saveAnswer.isPending || saveAnswer.isSuccess}
                        onClick={onSave}
                        className="min-w-32 bg-blue-600 cursor-pointer text-white hover:bg-blue-700"
                    >
                        {saveAnswer.isPending
                            ? <Loader2 className="animate-spin" />
                            : saveAnswer.isSuccess ? <Check /> : <Save />}
                        {saveAnswer.isPending ? "Saving" : saveAnswer.isSuccess ? "Saved" : "Save answer"}
                    </Button>
                }
            />

            <Card className="gap-4 shadow-none lg:col-span-3 compact:gap-3 compact:py-4">
                <CardHeader className="gap-1">
                    <CardTitle className="text-lg leading-snug tracking-tight">
                        Ask about your code
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                        Get an answer with the files it came from.
                    </p>
                </CardHeader>

                <CardContent className="flex-1">
                    <form onSubmit={onSubmit} className="flex h-full flex-col gap-4">
                        <Textarea
                            ref={questionInput}
                            aria-label="Your question"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder="Which file should I edit to change the home page?"
                            className="min-h-28 flex-1 resize-none compact:min-h-16"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap gap-2 compact:hidden">
                                {STARTERS.map((starter) => (
                                    <button
                                        key={starter}
                                        type="button"
                                        onClick={() => {
                                            setQuestion(starter)
                                            questionInput.current?.focus()
                                        }}
                                        className="cursor-pointer rounded-full border px-3 py-1 text-xs text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    >
                                        {starter}
                                    </button>
                                ))}
                            </div>
                            <Button
                                disabled={loading || !question.trim()}
                                type="submit"
                                className="ml-auto bg-blue-600 text-white hover:bg-blue-700"
                            >
                                {loading && <Loader2 className="animate-spin" />}
                                {!loading ? "Ask Dionysus" : answer ? "Writing the answer" : "Searching your code"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </>
    )
}

export default AskQuestionCard