"use client"

import React, { useState } from 'react'
import useProject from '@/hooks/use-project'
import { api } from '@/trpc/react'
import MeetingCard from '../dashboard/_components/meeting-card'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui/empty'
import { AudioLines, Eye, Loader2, Plus, Trash2 } from 'lucide-react'
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toast } from 'sonner'

const EmptyMeetings = ({ description, children }: {
    description: string
    children?: React.ReactNode
}) => (
    <Empty className="mt-4 border py-14">
        <EmptyHeader>
            <EmptyMedia className="size-14 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                <AudioLines className="size-7" />
            </EmptyMedia>
            <EmptyTitle className="font-semibold">No meetings yet</EmptyTitle>
            <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
)

const MeetingsPage = () => {
    const { projectId, projects } = useProject()
    const utils = api.useUtils()
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const { data: meetings, isLoading } = api.project.getMeetings.useQuery(
        { projectId },
        { refetchInterval: 4000, enabled: !!projectId }
    )

    const deleteMeeting = api.project.deleteMeeting.useMutation({
        onSuccess: async () => {
            await utils.project.getMeetings.invalidate({ projectId })
            toast.success("Meeting deleted successfully")
            setDeletingId(null)
        },
        onError: () => {
            toast.error("Failed to delete meeting")
            setDeletingId(null)
        }
    })

    return (
        <>
            <MeetingCard />
            <div className="h-4"></div>

            <h1 className='text-2xl mt-3 font-semibold'>Meetings</h1>

            {(isLoading || !projects) && (
                <div className="flex flex-col items-center justify-center py-16">
                    <Loader2 className="animate-spin h-8 w-8 text-muted-foreground mb-4" />
                    <p className="text-lg text-muted-foreground font-medium">
                        Loading meetings...
                    </p>
                </div>
            )}

            {projects?.length === 0 && (
                <EmptyMeetings description="Meetings belong to a project. Create one first, then upload a recording and it will appear here.">
                    <Button asChild className="bg-blue-600 text-white hover:bg-blue-700">
                        <Link href="/create-project">
                            <Plus className="size-4" />
                            Create project
                        </Link>
                    </Button>
                </EmptyMeetings>
            )}

            {meetings?.length === 0 && (
                <EmptyMeetings description="Upload a recording above and it will appear here, split into chapters with a summary of each." />
            )}

            <ul className='divide-y divide-border'>
                {meetings?.map((meeting) => (
                    <li key={meeting.id} className='flex items-center justify-between py-5 gap-x-6'>
                        <div>
                            <div className='min-w-0'>
                                <div className='flex items-center gap-2'>
                                    <Link href={`/meetings/${meeting.id}`} className='text-sm font-semibold hover:underline'>
                                        {meeting.name}
                                    </Link>

                                    {meeting.status === "PROCESSING" && (
                                        <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-500/15 dark:text-yellow-300 dark:border-yellow-500/30">
                                            Processing...
                                        </Badge>
                                    )}
                                    {meeting.status === "COMPLETED" && (
                                        <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30">
                                            Completed
                                        </Badge>
                                    )}
                                    {meeting.status === "FAILED" && (
                                        <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30">
                                            Failed
                                        </Badge>
                                    )}

                                </div>
                            </div>

                            <div className='flex items-center text-xs text-muted-foreground gap-x-2'>
                                <p className='whitespace-nowrap'>{meeting.createdAt.toLocaleString()}</p>
                                <p className='truncate'>{meeting.issues.length} issues</p>
                            </div>
                        </div>

                        <div className='flex items-center flex-none gap-x-4'>
                            <Link href={`/meetings/${meeting.id}`}>
                                <Button variant="outline" size="sm" className="gap-2 cursor-pointer">
                                    <Eye className="h-4 w-4" />
                                    View
                                </Button>
                            </Link>

                            <AlertDialog
                                open={deletingId === meeting.id}
                                onOpenChange={(open) => !open && !deleteMeeting.isPending && setDeletingId(null)}
                            >
                                <AlertDialogTrigger asChild>
                                    <Button
                                        variant="destructive"
                                        className='cursor-pointer'
                                        size="sm"
                                        onClick={() => setDeletingId(meeting.id)}
                                    >
                                        <Trash2 className="h-4 w-4 mr-1" />
                                        Delete
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete the
                                            meeting <strong>{meeting.name}</strong> and all associated data.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel
                                            disabled={deleteMeeting.isPending}
                                            className='cursor-pointer'
                                        >
                                            Cancel
                                        </AlertDialogCancel>
                                        <Button
                                            disabled={deleteMeeting.isPending}
                                            variant="destructive"
                                            className="bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                deleteMeeting.mutate({ meetingId: meeting.id });
                                            }}
                                        >
                                            {deleteMeeting.isPending ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Deleting...
                                                </>
                                            ) : (
                                                "Delete Permanently"
                                            )}
                                        </Button>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </li>
                ))}
            </ul>
        </>
    )
}

export default MeetingsPage