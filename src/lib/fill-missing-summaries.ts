import { fillMissingCommitSummaries } from "./github-fetch";
import { fillMissingFileSummaries } from "./github-loader-files";

const TRY_AGAIN_AFTER_MS = 10 * 60_000;
const lastTried = new Map<string, number>();
const running = new Set<string>();

/**
 * Meant to run in the background, once at a time for each project.
 * Skipped if it ran in the last few minutes, unless there are new commits to summarise.
 */
export const fillMissingSummaries = async (projectId: string, { hasNew = false, githubToken }: {
    hasNew?: boolean
    githubToken?: string
} = {}) => {
    if (running.has(projectId)) return;
    if (!hasNew && Date.now() - (lastTried.get(projectId) ?? 0) < TRY_AGAIN_AFTER_MS) return;
    running.add(projectId);
    lastTried.set(projectId, Date.now());
    try {
        await fillMissingCommitSummaries(projectId, githubToken);
        await fillMissingFileSummaries(projectId);
    } catch (error) {
        console.error("Could not fill in the missing summaries:", error);
    } finally {
        running.delete(projectId);
    }
}
