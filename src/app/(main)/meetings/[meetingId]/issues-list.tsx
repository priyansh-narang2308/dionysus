"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer"
import { api, type RouterOutputs } from "@/trpc/react"
import { Clock, Video, X } from "lucide-react"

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
            <div className="md:p-2">
                <div className="mx-auto flex max-w-2xl items-center justify-between gap-x-8 border-b pb-4 lg:mx-0 lg:max-w-none">
                    <div className=" flex items-center gap-x-4">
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
    return (
        <Card className="relative">
            <CardHeader>
                <CardTitle>{issue.gist}</CardTitle>
                <CardDescription>
                    {issue.headline}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Drawer>
                    <DrawerTrigger asChild>
                        <Button className="cursor-pointer text-white bg-blue-600 hover:bg-blue-700">
                            View Details
                        </Button>
                    </DrawerTrigger>
                    <DrawerContent className="sm:mx-auto sm:max-w-2xl sm:rounded-t-2xl! sm:border-x">
                        <div className="flex min-h-0 flex-col px-6 pt-5 pb-8 sm:px-8">
                            <DrawerHeader className="shrink-0 flex-row items-start justify-between gap-4 p-0 text-left!">
                                <div className="min-w-0">
                                    <DrawerTitle className="text-xl leading-snug">{issue.gist}</DrawerTitle>
                                    <DrawerDescription className="mt-1.5 flex items-center gap-1.5 tabular-nums">
                                        <Clock className="size-3.5" />
                                        {issue.start} - {issue.end}
                                    </DrawerDescription>
                                </div>
                                <DrawerClose asChild>
                                    <Button variant="ghost" size="icon" aria-label="Close" className="cursor-pointer -mt-1 -mr-2 shrink-0">
                                        <X />
                                    </Button>
                                </DrawerClose>
                            </DrawerHeader>
                            <div className="hide-scrollbars mt-5 min-h-0 space-y-4 overflow-y-auto">
                                <p className="font-medium leading-relaxed">{issue.headline}</p>
                                <p className="text-muted-foreground leading-relaxed">{issue.summary}</p>
                            </div>
                        </div>
                    </DrawerContent>
                </Drawer>
            </CardContent>
        </Card>
    )
}

export default IssuesList