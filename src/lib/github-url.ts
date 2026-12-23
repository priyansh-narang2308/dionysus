/** Accepts https://github.com/owner/repo, with or without .git, a trailing slash or a longer path. */
export const parseGithubUrl = (githubUrl: string) => {
    const match = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+)/i.exec(githubUrl.trim());
    const owner = match?.[1];
    const repo = match?.[2]?.replace(/\.git$/, "");
    if (!owner || !repo) {
        throw new Error("Invalid GitHub URL. It should look like https://github.com/owner/repo");
    }
    return { owner, repo, url: `https://github.com/${owner}/${repo}` };
}

/** The token someone entered, else the shared one. Form fields send "" when left empty. */
export const resolveGithubToken = (githubToken?: string) =>
    // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
    githubToken || process.env.GITHUB_TOKEN;
