import { GithubRepoLoader } from "@langchain/community/document_loaders/web/github";
import type { Document } from "@langchain/core/documents";
import { summarizeCode, generateEmbedding, NO_SUMMARY } from "./gemini-integration";
import { db } from "@/server/db";
import { Octokit } from "octokit";
import { parseGithubUrl, resolveGithubToken } from "./github-url";

// No longer using recursive getFileCount to avoid rate limits
// Using Git Tree API instead in checkCredits

export const checkCredits = async (githubUrl: string, githubToken?: string) => {
    // Find out how many files are there in the repo
    console.log("Checking credits for:", githubUrl)

    const octoKit = new Octokit({
        auth: resolveGithubToken(githubToken)
    })

    const { owner: githubOwner, repo: githubRepo } = parseGithubUrl(githubUrl)

    try {
        // First, get the default branch (usually main or master)
        const { data: repoData } = await octoKit.rest.repos.get({
            owner: githubOwner,
            repo: githubRepo
        })

        // Use the Git Tree API with recursive=true to get ALL files in one request
        // tree_sha can be a branch name
        const { data: treeData } = await octoKit.rest.git.getTree({
            owner: githubOwner,
            repo: githubRepo,
            tree_sha: repoData.default_branch,
            recursive: "true"
        })

        // Filter for blobs (files) and skip common ignored directories if necessary
        // but for credit calculation, we usually count all source files.
        const fileCount = treeData.tree.filter(item => item.type === "blob").length

        console.log(`Successfully counted ${fileCount} files for ${githubOwner}/${githubRepo}`)
        return fileCount

    } catch (error) {
        console.error("Error index checkCredits:", error)
        if (error instanceof Error && 'status' in error && error.status === 404) {
            throw new Error(`Repository not found: ${githubOwner}/${githubRepo}. If it's private, ensure your token is correct and has "repo" scope.`)
        }
        throw error
    }
}

export const loadGithubRepo = async (githubUrl: string, githubToken?: string) => {
    const { owner, repo, url } = parseGithubUrl(githubUrl)
    const accessToken = resolveGithubToken(githubToken)
    const { data } = await new Octokit({ auth: accessToken }).rest.repos.get({ owner, repo })

    const loader = new GithubRepoLoader(url, {
        accessToken: accessToken ?? "",
        branch: data.default_branch,
        ignoreFiles: ["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "bun.lock", "bun.lockb", "Cargo.lock", "go.sum", "composer.lock", "Gemfile.lock", "Pipfile.lock", "poetry.lock"],
        recursive: true, //to see all
        unknown: "warn",
        maxConcurrency: 5
    });

    const docs = await loader.load();
    return docs;
}

const CONCURRENT_FILES = 4;

export const indexGithubRepo = async (projectId: string, githubUrl: string, githubToken?: string) => {
    const docs = (await loadGithubRepo(githubUrl, githubToken)).filter(doc => doc.pageContent.trim());
    let indexed = 0;

    // A few at a time: quick enough for one request, without hitting the Gemini rate limits
    const queue = [...docs];
    const worker = async () => {
        for (let doc = queue.shift(); doc; doc = queue.shift()) {
            const fileName = (doc.metadata.source as string) ?? "unknown";
            try {
                await indexFile(projectId, fileName, doc);
                indexed++;
            } catch (error) {
                // One bad file should not stop the rest of the repository
                console.error(`Failed to index ${fileName}:`, error);
            }
        }
    };
    await Promise.all(Array.from({ length: CONCURRENT_FILES }, worker));

    console.log(`Indexed ${indexed} of ${docs.length} files for project ${projectId}`);
    if (docs.length > 0 && indexed === 0) {
        throw new Error("None of the files in this repository could be indexed");
    }
}

const indexFile = async (projectId: string, fileName: string, doc: Document) => {
    const summary = await summarizeCode(doc);
    const embedding = await generateEmbedding(textToEmbed({ fileName, summary, sourceCode: doc.pageContent }));

    // Together, so a file is never saved without the embedding that makes it searchable
    await db.$transaction(async (tx) => {
        const { id } = await tx.sourceCodeEmbedding.create({
            data: { projectId, fileName, summary, sourceCode: doc.pageContent }
        });
        await tx.$executeRaw`
            UPDATE "SourceCodeEmbedding"
            SET "summaryEmbedding" = ${toVector(embedding)}::vector
            WHERE "id" = ${id}
        `;
    });
}

// Falls back to the code itself when Gemini could not summarise the file
const textToEmbed = (file: { fileName: string, summary: string, sourceCode: string }) =>
    file.summary.trim() && file.summary !== NO_SUMMARY
        ? file.summary
        : `${file.fileName}\n${file.sourceCode.slice(0, 5000)}`;

const toVector = (embedding: number[]) => `[${embedding.join(",")}]`;

/** Adds embeddings to files saved without one. Uses the stored summaries, so GitHub is not needed. */
export const backfillMissingEmbeddings = async () => {
    const files = await db.$queryRaw<{ id: string, fileName: string, summary: string, sourceCode: string }[]>`
        SELECT "id", "fileName", "summary", "sourceCode"
        FROM "SourceCodeEmbedding"
        WHERE "summaryEmbedding" IS NULL AND "sourceCode" ~ '[^[:space:]]'
    `;
    let updated = 0;
    for (const file of files) {
        try {
            const embedding = await generateEmbedding(textToEmbed(file));
            await db.$executeRaw`
                UPDATE "SourceCodeEmbedding"
                SET "summaryEmbedding" = ${toVector(embedding)}::vector
                WHERE "id" = ${file.id}
            `;
            updated++;
        } catch (error) {
            console.error(`Failed to embed ${file.fileName}:`, error);
        }
        await new Promise(resolve => setTimeout(resolve, 300));
    }
    return { found: files.length, updated };
}
