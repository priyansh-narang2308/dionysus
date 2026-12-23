import { db } from "@/server/db";
import { Octokit } from "octokit";
import axios from "axios"
import { BATCH_SIZE, NO_SUMMARY, summariseDiffs } from "./gemini-integration";
import { parseGithubUrl, resolveGithubToken } from "./github-url";

const createOctokit = (githubToken?: string) => new Octokit({
    auth: resolveGithubToken(githubToken),
});

/** The most GitHub returns in one request. Older commits are left out. */
const MAX_COMMITS = 100;

type ResponseType = {
    commitHash: string;
    commitMessage: string;
    commitAuthorName: string;
    commitAuthorAvatar: string;
    commitDate: string;
}

export const getCommitHashes = async (githubUrl: string, githubToken?: string): Promise<ResponseType[]> => {
    const { owner, repo } = parseGithubUrl(githubUrl)

    const { data } = await createOctokit(githubToken).rest.repos.listCommits({
        owner,
        repo,
        per_page: MAX_COMMITS,
    });

    const sortedCommits = data.sort((a, b) => {
        return new Date(b.commit.author?.date ?? "").getTime() - new Date(a.commit.author?.date ?? "").getTime();
    });

    return sortedCommits.map((commit) => ({
        commitHash: commit.sha,
        commitMessage: commit.commit.message ?? "",
        commitAuthorName: commit.commit?.author?.name ?? "",
        commitAuthorAvatar: commit?.author?.avatar_url ?? "",
        commitDate: commit.commit?.author?.date ?? ""
    }));
}

/** Saves the commits that are new and returns how many. fillMissingCommitSummaries writes their summaries. */
export const pullCommits = async (projectId: string, githubToken?: string) => {
    const { githubUrl } = await fetchProjectGithubUrl(projectId)
    const commits = await getCommitHashes(githubUrl, githubToken)

    const { count } = await db.githubCommits.createMany({
        skipDuplicates: true, // already saved
        data: commits.map((commit) => ({
            ...commit,
            projectId,
            commitDate: new Date(commit.commitDate),
            commitSummary: ""
        }))
    })
    return count
}

/** One summary for each commit, in the same order. Undefined when it could not be written. */
async function summariseCommits(githubUrl: string, hashes: string[], githubToken?: string) {
    const diffs = await Promise.all(hashes.map(hash => fetchDiff(githubUrl, hash, githubToken).catch(() => undefined)))
    const readable = diffs.flatMap((diff, i) => diff?.trim() ? [i] : [])
    const written = await summariseDiffs(readable.map(i => diffs[i]!))

    // A merge can have an empty diff, which is not a failure
    const summaries: (string | undefined)[] = diffs.map(diff => diff === undefined ? undefined : diff.trim() ? undefined : "* No file changes")
    readable.forEach((i, n) => { summaries[i] = written[n] })
    return summaries
}

/** Newest first, one batch at a time, so the summaries appear as they are written. */
export const fillMissingCommitSummaries = async (projectId: string, githubToken?: string) => {
    const { githubUrl } = await fetchProjectGithubUrl(projectId)
    const tried: string[] = []
    let updated = 0

    while (true) {
        const commits = await db.githubCommits.findMany({
            where: { projectId, commitSummary: { in: ["", NO_SUMMARY] }, id: { notIn: tried } },
            orderBy: { commitDate: "desc" },
            take: BATCH_SIZE
        })
        if (commits.length === 0) break
        tried.push(...commits.map(commit => commit.id))

        const summaries = await summariseCommits(githubUrl, commits.map(commit => commit.commitHash), githubToken)
        const updates = commits.flatMap((commit, i) => summaries[i]
            ? [db.githubCommits.update({ where: { id: commit.id }, data: { commitSummary: summaries[i] } })]
            : [])
        await db.$transaction(updates)
        updated += updates.length

        // GitHub or Gemini is not answering, so the next batch would fail too
        if (updates.length === 0) break
    }
    return { missing: tried.length, updated }
}

async function fetchDiff(githubUrl: string, commitHash: string, githubToken?: string) {
    if (githubToken) {
        // Private repositories need the API. Public ones use the website, which has no hourly limit.
        const { data } = await createOctokit(githubToken).rest.repos.getCommit({
            ...ownerAndRepo(githubUrl),
            ref: commitHash,
            mediaType: { format: "diff" },
        })
        return data as unknown as string
    }
    const { data } = await axios.get<string>(`${githubUrl}/commit/${commitHash}.diff`)
    return data
}

const ownerAndRepo = (githubUrl: string) => {
    const { owner, repo } = parseGithubUrl(githubUrl)
    return { owner, repo }
}

// Fetch project github url
async function fetchProjectGithubUrl(projectId: string) {
    const project = await db.project.findUnique({
        where: {
            id: projectId
        },
        select: {
            githubUrl: true,
            id: true
        }
    })
    if (!project?.githubUrl) {
        throw new Error("Project not found")
    }
    return { project, githubUrl: project?.githubUrl }
}
