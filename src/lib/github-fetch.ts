import { db } from "@/server/db";
import { Octokit } from "octokit";
import axios from "axios"
import { summariseCommitFromGemini } from "./gemini-integration";
import { parseGithubUrl, resolveGithubToken } from "./github-url";

const createOctokit = (githubToken?: string) => new Octokit({
    auth: resolveGithubToken(githubToken),
});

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
    });

    const sortedCommits = data.sort((a, b) => {
        return new Date(b.commit.author?.date ?? "").getTime() - new Date(a.commit.author?.date ?? "").getTime();
    });

    // Give the first 10 commits
    return sortedCommits.slice(0, 10).map((commit) => ({
        commitHash: commit.sha,
        commitMessage: commit.commit.message ?? "",
        commitAuthorName: commit.commit?.author?.name ?? "",
        commitAuthorAvatar: commit?.author?.avatar_url ?? "",
        commitDate: commit.commit?.author?.date ?? ""
    }));
}

export const pullCommits = async (projectId: string, githubToken?: string) => {
    const { githubUrl } = await fetchProjectGithubUrl(projectId)
    const commitHashes = await getCommitHashes(githubUrl, githubToken)
    // get the most updated 15 comits and compare with the daabse have we read that or not as we dont want summary for all commits
    const unprocessedCommits = await filterUnprocessedCommits(projectId, commitHashes)

    // For the AI
    const summaryResponse = await Promise.allSettled(unprocessedCommits.map(commit => {
        return summariseCommit(githubUrl, commit.commitHash, githubToken)
    }))
    const summaries = summaryResponse.map((response) => {
        if (response.status === "fulfilled") {
            return response.value
        }
        return ""
    })


    // To save in databse
    const commits = await db.githubCommits.createMany({
        skipDuplicates: true, // two open tabs can fetch the same commits
        data: summaries.map((summary, index) => {
            return {
                projectId,
                commitHash: unprocessedCommits[index]?.commitHash ?? "",
                commitMessage: unprocessedCommits[index]?.commitMessage ?? "",
                commitAuthorName: unprocessedCommits[index]?.commitAuthorName ?? "",
                commitAuthorAvatar: unprocessedCommits[index]?.commitAuthorAvatar ?? "",
                commitDate: new Date(unprocessedCommits[index]?.commitDate ?? ""),
                commitSummary: summary
            }
        })
    })

    return commits
}

// fetch it from AI
async function summariseCommit(githubUrl: string, commitHash: string, githubToken?: string) {
    return summariseCommitFromGemini(await fetchDiff(githubUrl, commitHash, githubToken))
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

async function filterUnprocessedCommits(projectId: string, commitHashes: ResponseType[]) {
    const processedCommits = await db.githubCommits.findMany({
        where: {
            projectId
        }
    })

    // Only see the commits not processed from the processed 
    const unprocessedCommits = commitHashes.filter((commit) => {
        return !processedCommits.some((processedCommit) => processedCommit.commitHash === commit.commitHash)
    })
    return unprocessedCommits
}
