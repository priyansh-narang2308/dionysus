"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import useProject from "@/hooks/use-project";
import { api } from "@/trpc/react";
import { formatDistanceToNow } from "date-fns";
import { GitCommitHorizontal, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CommitSummary } from "./commit-summary";

const FIRST_SHOWN = 10;

const CommitLog = () => {
  const { projectId, project } = useProject();
  const utils = api.useUtils();
  const { data: commits, isLoading } = api.project.getCommits.useQuery(
    { projectId },
    {
      enabled: !!projectId,
      // Summaries are written in the background, so show them as they arrive
      refetchInterval: ({ state }) =>
        state.data?.some(({ commitSummary }) => !commitSummary) ? 5000 : false,
    },
  );
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? commits : commits?.slice(0, FIRST_SHOWN);

  const refreshCommits = api.project.refreshCommits.useMutation({
    // Waits for the list, so the icon spins until the new commits are in it
    onSuccess: () => utils.project.getCommits.invalidate(),
    onError: () => {
      toast.error("Could not check for new commits. Please try again.");
    },
  });

  return (
    <section className="pinned:flex pinned:min-h-0 pinned:flex-1 pinned:flex-col">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight">
          Commits
          {!!commits?.length && (
            <span className="text-muted-foreground ml-2 text-sm font-normal tabular-nums">
              {commits.length}
            </span>
          )}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          disabled={isLoading || refreshCommits.isPending}
          onClick={() => refreshCommits.mutate({ projectId })}
        >
          <RefreshCw
            className={refreshCommits.isPending ? "animate-spin" : undefined}
          />
          {refreshCommits.isPending ? "Checking" : "Refresh"}
        </Button>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-label="Loading commits"
          className="bg-card pinned:min-h-0 pinned:overflow-hidden divide-y rounded-xl border"
        >
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex gap-4 p-5">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <div className="flex-1 space-y-3 pt-1">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/4" />
                <Skeleton className="h-3 w-4/5" />
              </div>
            </div>
          ))}
        </div>
      ) : !commits?.length ? (
        <Empty className="border py-14">
          <EmptyHeader>
            <EmptyMedia className="size-14 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <GitCommitHorizontal className="size-7" />
            </EmptyMedia>
            <EmptyTitle className="font-semibold">No commits yet</EmptyTitle>
            <EmptyDescription>
              Push a commit to this repository, then refresh to see it here with
              a short summary.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ol className="bg-card hide-scrollbars pinned:min-h-0 pinned:overflow-y-auto pinned:overscroll-contain divide-y rounded-xl border">
          {visible?.map((commit) => {
            const date = new Date(commit.commitDate);
            return (
              <li key={commit.id} className="flex gap-4 p-5">
                <Avatar className="size-8">
                  <AvatarImage src={commit.commitAuthorAvatar} alt="" />
                  <AvatarFallback className="bg-blue-100 text-xs font-medium text-blue-700 dark:bg-blue-900 dark:text-blue-100">
                    {commit.commitAuthorName[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <h3 className="leading-snug font-medium break-words">
                    {commit.commitMessage.split("\n")[0]}
                  </h3>
                  <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 text-xs">
                    <span>{commit.commitAuthorName}</span>
                    <span aria-hidden>·</span>
                    <time
                      dateTime={date.toISOString()}
                      title={date.toLocaleString()}
                    >
                      {formatDistanceToNow(date, { addSuffix: true })}
                    </time>
                    <span aria-hidden>·</span>
                    <a
                      href={`${project?.githubUrl}/commit/${commit.commitHash}`}
                      target="_blank"
                      rel="noreferrer"
                      title="View on GitHub"
                      className="font-mono underline-offset-4 transition-colors hover:text-blue-600 hover:underline dark:hover:text-blue-400"
                    >
                      {commit.commitHash.slice(0, 7)}
                    </a>
                  </p>
                  {commit.commitSummary ? (
                    <CommitSummary summary={commit.commitSummary} />
                  ) : (
                    <p className="text-muted-foreground mt-2 text-sm italic">
                      Waiting for a summary
                    </p>
                  )}
                </div>
              </li>
            );
          })}
          {!showAll && commits.length > FIRST_SHOWN && (
            <li className="p-2">
              <Button
                variant="ghost"
                className="text-muted-foreground w-full"
                onClick={() => setShowAll(true)}
              >
                Show all {commits.length} commits
              </Button>
            </li>
          )}
        </ol>
      )}
    </section>
  );
};

export default CommitLog;
