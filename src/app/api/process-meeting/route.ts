import { processMeeting } from "@/lib/assembly";
import { db } from "@/server/db";
import { auth } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import z from "zod";

const bodyParser = z.object({
    meetingId: z.string(),
})

export const maxDuration = 300 //5 minutes

export async function POST(req: NextRequest) {
    const { userId } = await auth()
    if (!userId) return new NextResponse("Unauthorized", { status: 401 })

    const body = bodyParser.safeParse(await req.json().catch(() => null))
    if (!body.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 })

    const meeting = await db.meeting.findFirst({
        where: {
            id: body.data.meetingId,
            status: "PROCESSING",
            project: { userToProjects: { some: { userId } } },
        },
    })
    if (!meeting) return NextResponse.json({ error: "Meeting not found" }, { status: 404 })

    try {
        const chapters = await processMeeting(meeting.meetingUrl)

        await db.$transaction([
            db.issue.createMany({
                data: chapters.map((chapter) => ({ ...chapter, meetingId: meeting.id })),
            }),
            db.meeting.update({
                where: { id: meeting.id },
                data: { status: "COMPLETED", name: chapters[0]?.headline ?? meeting.name },
            }),
        ])
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error(error)
        // Otherwise the meeting would show "Processing" forever
        await db.meeting.updateMany({ where: { id: meeting.id }, data: { status: "FAILED" } })
        return NextResponse.json({ error: "Failed to process meeting" }, { status: 500 })
    }
}
