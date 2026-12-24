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
import { keepPreviousData } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { GitCommitHorizontal, Loader2, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CommitSummary } from "./commit-summary";

const PER_PAGE = 10;

/** The last row of the list. Asks for more once it is scrolled into view. */
const LoadMore = ({ onVisible }: { onVisible: () => void }) => {
  const row = useRef<HTMLLIElement>(null);
  const callback = useRef(onVisible);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      callback.current();
    });
    observer.observe(row.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <li
      ref={row}
      role="status"
      className="text-muted-foreground flex items-center justify-center gap-2 p-5 text-sm"
    >
      <Loader2 className="size-4 animate-spin" />
      Loading more commits
    </li>
  );
};

const CommitLog = () => {
  const { projectId, project } = useProject();
  const utils = api.useUtils();
  const [take, setTake] = useState(PER_PAGE);
  const { data, isLoading, isError, isFetching, refetch } =
    api.project.getCommits.useQuery(
      { projectId, take },
      {
        enabled: !!projectId,
        // Keeps the list on screen while the next page loads
        placeholderData: keepPreviousData,
        // Summaries are written in the background, so show them as they arrive
        refetchInterval: ({ state }) =>
          state.data?.commits.some(({ commitSummary }) => !commitSummary)
            ? 5000
            : false,
      },
    );
  const commits = data?.commits;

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
        <h2 className="text-lg font-semibold tracking-tight">Commits</h2>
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
      ) : isError || (data?.loadFailed && !commits?.length) ? (
        <div
          role="alert"
          className="text-muted-foreground flex flex-col items-center gap-3 rounded-xl border py-14 text-sm"
        >
          Could not load the commits.
          <Button
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            Try again
          </Button>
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
          {commits.map((commit) => {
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
          {data?.hasMore && (
            <LoadMore
              // A new row for every page, so it can ask again
              key={commits.length}
              onVisible={() => setTake(commits.length + PER_PAGE)}
            />
          )}
          {data?.loadFailed && (
            <li className="text-muted-foreground flex items-center justify-center gap-3 p-4 text-sm">
              Could not load older commits.
              <Button
                variant="outline"
                size="sm"
                disabled={isFetching}
                onClick={() => refetch()}
              >
                Try again
              </Button>
            </li>
          )}
        </ol>
      )}
    </section>
  );
};

export default CommitLog;
