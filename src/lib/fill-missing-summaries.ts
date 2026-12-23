import { fillMissingCommitSummaries } from "./github-fetch";
import { fillMissingFileSummaries } from "./github-loader-files";

const TRY_AGAIN_AFTER_MS = 10 * 60_000;
const lastTried = new Map<string, number>();

/** Meant to run in the background. Does nothing if this project was tried in the last few minutes. */
export const fillMissingSummaries = async (projectId: string) => {
    if (Date.now() - (lastTried.get(projectId) ?? 0) < TRY_AGAIN_AFTER_MS) return;
    lastTried.set(projectId, Date.now());
    try {
        await fillMissingCommitSummaries(projectId);
        await fillMissingFileSummaries(projectId);
    } catch (error) {
        console.error("Could not fill in the missing summaries:", error);
    }
}
