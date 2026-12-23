"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import useProject from "@/hooks/use-project"
import { useState } from "react"
import { askQuestion } from "./actions"
import { readStreamableValue } from "@ai-sdk/rsc"

import { AnswerSheet } from "./answer-sheet"
import { type FileReference } from "./code-reference"
import { Check, Loader2, Save } from "lucide-react"
import { api } from "@/trpc/react"
import { toast } from "sonner"

const AskQuestionCard = () => {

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

            <Card className="col-span-3 border border-border/50 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg font-semibold tracking-tight">
                        Ask a Question
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                        Get instant help with your code, files, or setup.
                    </p>
                </CardHeader>

                <CardContent>
                    <form onSubmit={onSubmit} className="space-y-4">

                        <Textarea
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder="Example: Which file should I edit to change the home page?"
                            className="min-h-[120px] resize-none focus-visible:ring-2 focus-visible:ring-primary/50"
                        />

                        <div className="flex items-center justify-between">


                            <Button
                                disabled={loading || !question.trim()}
                                type="submit"
                                className="px-6 text-white bg-blue-600 hover:bg-blue-700 font-medium cursor-pointer shadow-sm hover:shadow-md transition-all"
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