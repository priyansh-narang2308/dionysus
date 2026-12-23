import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, projectProcedure, protectedProcedure } from "../trpc";
import { after } from "next/server";
import { fillMissingSummaries } from "@/lib/fill-missing-summaries";
import { pullCommits } from "@/lib/github-fetch";
import { parseGithubUrl } from "@/lib/github-url";
import { checkCredits, indexGithubRepo } from "@/lib/github-loader-files";

const lastPulled = new Map<string, number>()

export const projectRouter = createTRPCRouter({
    createProject: protectedProcedure
        .input(
            z.object({
                // Chosen by the page, so it can follow the progress before this returns
                id: z.string().uuid().optional(),
                name: z.string(),
                githubUrl: z.string(),
                githubToken: z.string().optional()
            })
        )
        .mutation(async ({ ctx, input }) => {

            const user = await ctx.db.user.findUnique({
                where: {
                    id: ctx.user.userId
                }
            })

            if (!user) {
                throw new Error("User not found")
            }

            const { url: githubUrl } = parseGithubUrl(input.githubUrl)
            const currCredits = user.credits || 0
            const fileCount = await checkCredits(githubUrl, input.githubToken)

            if (currCredits < fileCount) {
                throw new Error("Insufficient credits")
            }

            const project = await ctx.db.$transaction(async (tx) => {
                // Checked again here, so two projects created at once cannot overspend
                const { count } = await tx.user.updateMany({
                    where: { id: user.id, credits: { gte: fileCount } },
                    data: { credits: { decrement: fileCount } }
                })
                if (count === 0) {
                    throw new Error("Insufficient credits")
                }
                return tx.project.create({
                    data: {
                        id: input.id,
                        name: input.name,
                        githubUrl,
                        userToProjects: { create: { userId: user.id } }
                    }
                })
            })

            try {
                // loads all docs and summary embeddings
                await indexGithubRepo(project.id, githubUrl, input.githubToken)
            } catch (error) {
                // Nothing usable was created, so remove it and give the credits back
                await ctx.db.$transaction([
                    ctx.db.sourceCodeEmbedding.deleteMany({ where: { projectId: project.id } }),
                    ctx.db.userToProject.deleteMany({ where: { projectId: project.id } }),
                    ctx.db.project.delete({ where: { id: project.id } }),
                    ctx.db.user.update({
                        where: { id: user.id },
                        data: { credits: { increment: fileCount } }
                    })
                ])
                throw error
            }

            // The dashboard fetches commits again, so a failure here can wait
            await pullCommits(project.id, input.githubToken).catch(console.error)
            after(() => fillMissingSummaries(project.id, { hasNew: true, githubToken: input.githubToken }))
            return project
        }),
    // Zero until the project exists, and for anyone who is not a member
    getSavedFileCount: protectedProcedure
        .input(z.object({ projectId: z.string() }))
        .query(({ ctx, input }) => ctx.db.sourceCodeEmbedding.count({
            where: {
                projectId: input.projectId,
                project: { userToProjects: { some: { userId: ctx.user.userId } } }
            }
        })),

    // Fetch all the projects from the database
    getProjects: protectedProcedure.query(async ({ ctx }) => {
        const projects = await ctx.db.project.findMany({
            where: {
                userToProjects: {
                    some: {
                        userId: ctx.user.userId
                    }
                },
                deletedAt: null
            }
        })
        return projects
    }),

    getTeamMembers: projectProcedure.query(async ({ ctx, input }) => {
        return await ctx.db.userToProject.findMany({
            where: { projectId: input.projectId },
            include: {
                user: { select: { firstName: true, lastName: true, imageUrl: true } }
            }
        })
    }),

    getCommits: projectProcedure
        .query(async ({ ctx, input }) => {
            // The page asks often while summaries are being written. GitHub is asked once a minute.
            let newCommits = 0
            if (Date.now() - (lastPulled.get(input.projectId) ?? 0) > 60_000) {
                lastPulled.set(input.projectId, Date.now())
                newCommits = await pullCommits(input.projectId).catch((error) => {
                    console.error("Could not fetch commits:", error)
                    return 0
                })
            }
            after(() => fillMissingSummaries(input.projectId, { hasNew: newCommits > 0 }))
            const commits = await ctx.db.githubCommits.findMany({
                where: {
                    projectId: input.projectId
                },
                orderBy: {
                    commitDate: 'desc'
                }
            })
            
            // Properly serialize the data to avoid digest errors
            return commits.map(c => ({
                ...c,
                createdAt: c.createdAt.toISOString(),
                updatedAt: c.updatedAt.toISOString(),
                commitDate: c.commitDate.toISOString(),
            }))
        }),

    archiveProject: projectProcedure
        .mutation(async ({ ctx, input }) => {
            return await ctx.db.project.update({
                where: { id: input.projectId },
                data: {
                    deletedAt: new Date()
                }
            })
        }),

    refreshCommits: projectProcedure
        .mutation(async ({ input }) => {
            const newCommits = await pullCommits(input.projectId)
            after(() => fillMissingSummaries(input.projectId, { hasNew: newCommits > 0 }))
            return newCommits
        }),

    saveAnswer: projectProcedure
        .input(
            z.object({
                question: z.string(),
                answer: z.string(),
                filesReferences: z.array(z.object({
                    fileName: z.string(),
                    sourceCode: z.string(),
                    summary: z.string()
                })).optional()
            })
        )
        .mutation(async ({ ctx, input }) => {
            const savedQuestion = await ctx.db.saveQuestion.create({
                data: {
                    projectId: input.projectId,
                    question: input.question,
                    answer: input.answer,
                    filesReference: input.filesReferences ?? [],
                    userId: ctx.user.userId
                }
            })
            return savedQuestion
        }),

    //get the questions
    getQuestions: projectProcedure
        .query(async ({ ctx, input }) => {
            const questions = await ctx.db.saveQuestion.findMany({
                where: {
                    projectId: input.projectId
                },
                include: {
                    user: true
                },
                orderBy: {
                    createdAt: 'desc'
                }
            })
            
            // Properly serialize the data to avoid digest errors
            return questions.map(q => ({
                ...q,
                filesReference: q.filesReference ? (q.filesReference as unknown as { fileName: string; sourceCode: string; summary: string; }[]) : [],
                createdAt: q.createdAt.toISOString(),
                updatedAt: q.updatedAt.toISOString(),
                user: q.user ? {
                    ...q.user,
                    createdAt: q.user.createdAt.toISOString(),
                    updatedAt: q.user.updatedAt.toISOString(),
                } : null
            }))
        }),

    uploadMeeting: projectProcedure.input(z.object({ meetingUrl: z.string(), name: z.string() })).mutation(async ({ ctx, input }) => {
        const meeting = await ctx.db.meeting.create({
            data: {
                projectId: input.projectId,
                meetingUrl: input.meetingUrl,
                name: input.name,
            }
        })
        return meeting
    }),

    getMeetings: projectProcedure.query(async ({ ctx, input }) => {
        const meetings = await ctx.db.meeting.findMany({
            where: {
                projectId: input.projectId
            },
            include: {
                issues: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        })
        return meetings
    }),

    deleteMeeting: protectedProcedure.input(z.object({ meetingId: z.string() })).mutation(async ({ ctx, input }) => {
        const { count } = await ctx.db.meeting.deleteMany({
            where: {
                id: input.meetingId,
                project: { userToProjects: { some: { userId: ctx.user.userId } } }
            }
        })
        if (count === 0) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" })
        }
    }),

    getMeetingById: protectedProcedure.input(z.object({ meetingId: z.string() })).query(async ({ ctx, input }) => {
        const meeting = await ctx.db.meeting.findFirst({
            where: {
                id: input.meetingId,
                project: { userToProjects: { some: { userId: ctx.user.userId } } }
            },
            include: {
                issues: { orderBy: { start: 'asc' } }
            }
        })
        return meeting
    }),

    getUserCredits: protectedProcedure.query(async ({ ctx }) => {
        const user = await ctx.db.user.findUnique({
            where: {
                id: ctx.user.userId
            }, select: {
                credits: true
            }
        })
        return user
    }),


    checkCredits: protectedProcedure.input(z.object({ githubUrl: z.string(), githubToken: z.string().optional() })).mutation(async ({ input, ctx }) => {
        // Check the files then credits
        const fileCount = await checkCredits(input.githubUrl, input.githubToken)
        const userCredits = await ctx.db.user.findUnique({ where: { id: ctx.user.userId }, select: { credits: true } })
        return { fileCount, userCredits: userCredits?.credits ?? 0 }
    }),

    getTransactions: protectedProcedure.query(async ({ ctx }) => {
        return await ctx.db.stripeTransaction.findMany({
            where: {
                userId: ctx.user.userId
            },
            orderBy: {
                createdAt: 'desc'
            }
        })
    })
});