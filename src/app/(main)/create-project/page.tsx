"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import useProject from "@/hooks/use-project"
import useRefetch from "@/hooks/use-refetch"
import { parseGithubUrl } from "@/lib/github-url"
import { cn } from "@/lib/utils"
import { api } from "@/trpc/react"
import { ArrowRight, CircleAlert, Github, KeyRound, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { RepoIllustration } from "./_components/repo-illustration"

type FormInput = {
    repoUrl: string
    projectName: string
    githubToken?: string
}

const readRepo = (url: string) => {
    try {
        return parseGithubUrl(url)
    } catch {
        return null
    }
}

const Field = ({ id, label, error, hint, children }: {
    id: string
    label: string
    error?: string
    hint?: string
    children: React.ReactNode
}) => (
    <div className="space-y-2">
        <label htmlFor={id} className="block text-sm font-medium">{label}</label>
        {children}
        {error
            ? <p id={`${id}-note`} role="alert" className="text-destructive text-[13px]">{error}</p>
            : hint && <p id={`${id}-note`} className="text-muted-foreground text-[13px]">{hint}</p>}
    </div>
)

const CreateNewProject = () => {
    const { register, handleSubmit, watch, setValue, getFieldState, formState } = useForm<FormInput>({
        defaultValues: { repoUrl: "", projectName: "", githubToken: "" }
    })
    const { errors, dirtyFields } = formState
    const [showToken, setShowToken] = useState(false)

    const createProject = api.project.createProject.useMutation()
    const checkCredits = api.project.checkCredits.useMutation()
    const refetchProjects = useRefetch()
    const { setProjectId } = useProject()
    const router = useRouter()

    const repo = readRepo(watch("repoUrl"))
    const cost = checkCredits.data
    const missing = cost ? Math.max(0, cost.fileCount - cost.userCredits) : 0
    // Stays busy after success too, until the dashboard has opened
    const creating = createProject.isPending || createProject.isSuccess
    const busy = creating || checkCredits.isPending
    const failure = createProject.error ?? checkCredits.error

    // A price only holds for the repository it was checked against
    const clearCheck = () => {
        checkCredits.reset()
        createProject.reset()
    }

    const onSubmit = (data: FormInput) => {
        if (busy || missing) return
        if (!cost) {
            checkCredits.mutate({ githubUrl: data.repoUrl, githubToken: data.githubToken })
            return
        }
        createProject.mutate({
            name: data.projectName,
            githubUrl: data.repoUrl,
            githubToken: data.githubToken
        }, {
            onSuccess: (project) => {
                toast.success("Project created")
                // The list has to include the new project before it can be selected
                void refetchProjects().then(() => {
                    setProjectId(project.id)
                    router.push("/dashboard")
                })
            }
        })
    }

    const inputStyle = "h-11 rounded-lg bg-background"

    return (
        <div className="flex min-h-full items-center justify-center py-4 lg:p-8">
            <div className="bg-card grid w-full max-w-xl overflow-hidden rounded-2xl border shadow-sm lg:max-w-6xl lg:grid-cols-[1.05fr_1fr]">
                <div className="flex flex-col justify-center p-6 sm:p-10 xl:p-14">
                    <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                        Link your GitHub repository
                    </h1>
                    <p className="text-muted-foreground mt-2 text-[15px] text-pretty">
                        Enter the URL of your public GitHub repository to link it to Dionysus
                    </p>

                    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
                        <Field id="repoUrl" label="Repository URL" error={errors.repoUrl?.message}>
                            <div className="relative">
                                <Github className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
                                <Input
                                    id="repoUrl"
                                    inputMode="url"
                                    autoComplete="off"
                                    spellCheck={false}
                                    placeholder="https://github.com/owner/repo"
                                    readOnly={busy}
                                    aria-invalid={!!errors.repoUrl}
                                    aria-describedby="repoUrl-note"
                                    className={cn(inputStyle, "pl-10")}
                                    {...register("repoUrl", {
                                        required: "Enter the repository URL",
                                        validate: (url) => !!readRepo(url) || "Use a link like https://github.com/owner/repo",
                                        onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                                            clearCheck()
                                            // Suggest a name until they write their own
                                            if (!dirtyFields.projectName) {
                                                setValue("projectName", readRepo(e.target.value)?.repo ?? "", {
                                                    shouldValidate: getFieldState("projectName").invalid
                                                })
                                            }
                                        }
                                    })}
                                />
                            </div>
                        </Field>

                        <Field id="projectName" label="Project name" error={errors.projectName?.message}>
                            <Input
                                id="projectName"
                                autoComplete="off"
                                placeholder="Filled in from the repository"
                                readOnly={busy}
                                aria-invalid={!!errors.projectName}
                                aria-describedby="projectName-note"
                                className={inputStyle}
                                {...register("projectName", {
                                    validate: (name) => !!name.trim() || "Enter a project name"
                                })}
                            />
                        </Field>

                        {showToken ? (
                            <Field
                                id="githubToken"
                                label="GitHub access token"
                                hint="Only needed for private repositories. It must be able to read the repository, and we don't save it."
                            >
                                <Input
                                    id="githubToken"
                                    type="password"
                                    autoComplete="off"
                                    autoFocus
                                    readOnly={busy}
                                    aria-describedby="githubToken-note"
                                    className={inputStyle}
                                    {...register("githubToken", { onChange: clearCheck })}
                                />
                            </Field>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowToken(true)}
                                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 inline-flex cursor-pointer items-center gap-2 rounded-md text-sm transition-colors outline-none focus-visible:ring-[3px]"
                            >
                                <KeyRound className="size-4" />
                                Private repository? Add an access token
                            </button>
                        )}

                        <div aria-live="polite" className="space-y-5 empty:hidden">
                            {cost && (
                                <dl className="divide-border bg-muted/50 divide-y rounded-lg border px-4 text-sm tabular-nums">
                                    {[
                                        ["Files to read", cost.fileCount.toLocaleString()],
                                        ["Cost, at 1 credit per file", `${cost.fileCount.toLocaleString()} credits`],
                                        missing
                                            ? ["Your balance", `${cost.userCredits.toLocaleString()} credits`]
                                            : ["Balance afterwards", `${(cost.userCredits - cost.fileCount).toLocaleString()} credits`],
                                    ].map(([label, value]) => (
                                        <div key={label} className="flex justify-between gap-4 py-2.5">
                                            <dt className="text-muted-foreground">{label}</dt>
                                            <dd className="font-medium">{value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            )}
                            {(failure ?? missing > 0) && (
                                <p className={cn(
                                    "flex gap-2.5 rounded-lg border p-3.5 text-sm",
                                    failure
                                        ? "border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
                                        : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
                                )}>
                                    <CircleAlert className="mt-0.5 size-4 shrink-0" />
                                    <span className="min-w-0 break-words">
                                        {failure
                                            ? failure.message || "Something went wrong. Please try again."
                                            : `You need ${missing.toLocaleString()} more credits to add this repository.`}
                                    </span>
                                </p>
                            )}
                        </div>

                        {missing > 0 ? (
                            <Button asChild className="h-11 w-full rounded-lg bg-blue-600 text-[15px] text-white hover:bg-blue-700">
                                <Link href="/billing">
                                    Buy credits
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                type="submit"
                                disabled={busy}
                                className="h-11 w-full cursor-pointer rounded-lg bg-blue-600 text-[15px] text-white transition-[background-color,transform] duration-150 hover:bg-blue-700 active:scale-[0.98]"
                            >
                                {busy && <Loader2 className="size-4 animate-spin" />}
                                {creating ? "Creating project" : checkCredits.isPending ? "Counting files" : cost ? "Create project" : "Check repository"}
                                {!busy && <ArrowRight className="size-4" />}
                            </Button>
                        )}
                        {(creating || !cost) && (
                            <p className="text-muted-foreground text-center text-[13px] text-balance">
                                {creating
                                    ? "Reading every file. Large repositories take a few minutes, so keep this page open."
                                    : "You'll see the cost before anything is charged."}
                            </p>
                        )}
                    </form>
                </div>

                {/* The landing page's ink, in both themes */}
                <div className="bg-ink-raised hidden items-center justify-center border-l bg-[radial-gradient(70%_55%_at_50%_50%,rgb(27_79_216/0.28),transparent)] p-8 lg:flex">
                    <RepoIllustration
                        repo={repo ? `${repo.owner}/${repo.repo}` : undefined}
                        busy={busy}
                        status={
                            creating ? "Reading every file"
                                : checkCredits.isPending ? "Counting files"
                                    : cost ? `${cost.fileCount.toLocaleString()} files found`
                                        : repo ? "Ready to check" : "Your repository"
                        }
                    />
                </div>
            </div>
        </div>
    )
}

export default CreateNewProject
