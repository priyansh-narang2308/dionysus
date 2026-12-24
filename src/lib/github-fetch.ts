import { db } from "@/server/db";
import { Octokit } from "octokit";
import axios from "axios"
import { BATCH_SIZE, NO_SUMMARY, summariseDiffs } from "./gemini-integration";
import { parseGithubUrl, resolveGithubToken } from "./github-url";

const createOctokit = (githubToken?: string) => new Octokit({
    auth: resolveGithubToken(githubToken),
});

/** Commits are fetched and shown this many at a time. */
export const COMMITS_PER_PAGE = 10;

type ResponseType = {
    commitHash: string;
    commitMessage: string;
    commitAuthorName: string;
    commitAuthorAvatar: string;
    commitDate: string;
}

const getCommitPage = async (githubUrl: string, page: number, githubToken?: string): Promise<ResponseType[]> => {
    const { owner, repo } = parseGithubUrl(githubUrl)

    const { data } = await createOctokit(githubToken).rest.repos.listCommits({
        owner,
        repo,
        per_page: COMMITS_PER_PAGE,
        page,
    });

    return data.map((commit) => ({
        commitHash: commit.sha,
        commitMessage: commit.commit.message ?? "",
        commitAuthorName: commit.commit?.author?.name ?? "",
        commitAuthorAvatar: commit?.author?.avatar_url ?? "",
        commitDate: commit.commit?.author?.date ?? ""
    }));
}

/** Saves one page from GitHub. fillMissingCommitSummaries writes the summaries. */
const savePage = async (projectId: string, githubUrl: string, page: number, githubToken?: string) => {
    const commits = await getCommitPage(githubUrl, page, githubToken)
    const { count } = await db.githubCommits.createMany({
        skipDuplicates: true, // already saved
        data: commits.map((commit) => ({
            ...commit,
            projectId,
            commitDate: new Date(commit.commitDate),
            commitSummary: ""
        }))
    })
    return { found: commits.length, added: count }
}

const MAX_PAGES = 10;

/** Saves the newest commits and returns how many were new. A new project starts with one page. */
export const pullCommits = async (projectId: string, githubToken?: string) => {
    const { githubUrl } = await fetchProjectGithubUrl(projectId)
    const isFirstTime = await db.githubCommits.count({ where: { projectId } }) === 0
    // A private repository's token is not kept, so its older commits can only be fetched now
    const pages = isFirstTime && !githubToken ? 1 : MAX_PAGES

    let total = 0
    for (let page = 1; page <= pages; page++) {
        const { found, added } = await savePage(projectId, githubUrl, page, githubToken)
        total += added
        // Reached the end, or the commits saved last time
        if (found < COMMITS_PER_PAGE || added < found) break
    }
    return total
}

/** Saves the next page of older commits and returns how many were added. Zero means there are no more. */
export const pullOlderCommits = async (projectId: string) => {
    const { githubUrl } = await fetchProjectGithubUrl(projectId)
    const saved = await db.githubCommits.count({ where: { projectId } })
    const firstPage = Math.floor(saved / COMMITS_PER_PAGE) + 1

    // Commits pushed since the last visit move the rest down, so a page can be one that is already saved
    for (let page = firstPage; page < firstPage + MAX_PAGES; page++) {
        const { found, added } = await savePage(projectId, githubUrl, page)
        if (added > 0 || found < COMMITS_PER_PAGE) return added
    }
    return 0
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
