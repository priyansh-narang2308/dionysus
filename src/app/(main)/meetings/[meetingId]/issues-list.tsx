"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { api, type RouterOutputs } from "@/trpc/react"
import { Video } from "lucide-react"
import { useState } from "react"

type Props = {
    meetingId: string
}

const IssuesList = ({ meetingId }: Props) => {

    const { data: meeting, isLoading } = api.project.getMeetingById.useQuery({ meetingId }, {
        refetchOnMount: true,
        refetchOnWindowFocus: true,
        refetchInterval: 10000,
    })
    if (isLoading || !meeting) {
        return (
            <div className="flex items-center justify-center min-h-[40vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-10 w-10 border-2 border-border border-t-muted-foreground"></div>
                    <p className="text-sm font-medium text-muted-foreground">
                        Loading meeting details...
                    </p>

                </div>
            </div>
        )
    }
    return (
        <>
            <div className="p-8">
                <div className="mx-auto flex max-w-2xl items-center justify-between gap-x-8 border-b pb-6 lg:mx-0 lg:max-w-none">
                    <div className=" flex items-center gap-x-6">
                        <div className="rounded-full border bg-card p-3">
                            <Video className="w-6 h-6" />
                        </div>
                        <h1>
                            <div className=" text-sm leading-6 text-muted-foreground">
                                Meeting uploaded on {""}{meeting.createdAt.toLocaleDateString()}
                            </div>
                            <div className="mt-1 text-base font-semibold leading-6 text-foreground">
                                {meeting.name}
                            </div>
                        </h1>
                    </div>
                </div>

                <div className="h-4"></div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {meeting.issues.map((issue) => (
                        <IssueCard key={issue.id} issue={issue} />
                    ))}
                </div>
            </div>
        </>
    )
}

function IssueCard({ issue }: { issue: NonNullable<RouterOutputs["project"]["getMeetingById"]>["issues"][number] }) {
    const [open, setOpen] = useState(false)

    return (
        <>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{issue.gist}</DialogTitle>
                        <DialogDescription>{issue.createdAt.toLocaleTimeString()}</DialogDescription>
                        <p className="text-muted-foreground">{issue.headline}</p>
                        <blockquote className="mt-2 border-l-4 border-border bg-muted pl-4 py-2 text-muted-foreground">
                            <span className="text-sm text-muted-foreground">
                                {issue.start} - {issue.end}
                            </span>
                            <p className="text-foreground font-medium italic leading-relaxed">{issue.summary}</p>
                        </blockquote>
                    </DialogHeader>
                </DialogContent>
            </Dialog>
            <Card className="relative">
                <CardHeader>
                    <CardTitle>{issue.gist}</CardTitle>
                    <div className="borde-b"></div>
                    <CardDescription>
                        {issue.headline}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button className="cursor-pointer text-white bg-blue-600 hover:bg-blue-700" onClick={() => setOpen(true)}>
                        View Details
                    </Button>
                </CardContent>

            </Card>
        </>
    )
}

export default IssuesList