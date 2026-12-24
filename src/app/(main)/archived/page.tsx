"use client";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import useProject from "@/hooks/use-project";
import { api } from "@/trpc/react";
import { formatDistanceToNow } from "date-fns";
import { Archive, Loader2, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const ArchivedProjects = () => {
  const { setProjectId } = useProject();
  const utils = api.useUtils();
  const router = useRouter();
  const {
    data: projects,
    isError,
    isFetching,
    refetch,
  } = api.project.getArchivedProjects.useQuery();

  const restoreProject = api.project.restoreProject.useMutation({
    onSuccess: async (_, { projectId }) => {
      // It has to be in the list before it can be selected
      await utils.project.getProjects.invalidate();
      setProjectId(projectId);
      utils.project.getArchivedProjects.setData(undefined, (list) =>
        list?.filter(({ id }) => id !== projectId),
      );
      toast.success("Project restored");
      router.push("/dashboard");
    },
    onError: () => {
      toast.error("Could not restore the project. Please try again.");
    },
  });

  return (
    <div className="space-y-6 md:p-2">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Archived projects
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Hidden from your team, with everything kept. Restore one to carry on
          where you left off.
        </p>
      </header>

      {isError && !projects ? (
        <div
          role="alert"
          className="text-muted-foreground flex flex-col items-center gap-3 rounded-xl border py-14 text-sm"
        >
          Could not load the archived projects.
          <Button
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            Try again
          </Button>
        </div>
      ) : !projects ? (
        <div
          role="status"
          className="text-muted-foreground flex items-center justify-center gap-3 py-16 text-sm"
        >
          <Loader2 className="size-5 animate-spin" />
          Loading archived projects
        </div>
      ) : projects.length === 0 ? (
        <Empty className="border py-14">
          <EmptyHeader>
            <EmptyMedia className="size-14 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <Archive className="size-7" />
            </EmptyMedia>
            <EmptyTitle className="font-semibold">Nothing archived</EmptyTitle>
            <EmptyDescription>
              Projects you archive are kept here until you restore them.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="bg-card divide-y rounded-xl border">
          {projects.map((project) => {
            const restoring =
              restoreProject.isPending &&
              restoreProject.variables.projectId === project.id;

            return (
              <li
                key={project.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4"
              >
                <span
                  aria-hidden
                  className="bg-foreground/10 text-foreground/70 flex size-10 shrink-0 items-center justify-center rounded-lg font-semibold"
                >
                  {project.name[0]?.toUpperCase()}
                </span>
                <div className="min-w-0 flex-1 basis-48">
                  <h2 className="truncate font-medium">{project.name}</h2>
                  <p className="text-muted-foreground mt-0.5 text-sm">
                    {project.deletedAt &&
                      `Archived ${formatDistanceToNow(project.deletedAt, { addSuffix: true })} · `}
                    {count(project._count.commits, "commit")} ·{" "}
                    {count(project._count.savedQuestions, "question")} ·{" "}
                    {count(project._count.meetings, "meeting")}
                  </p>
                </div>
                <Button
                  variant="outline"
                  disabled={restoreProject.isPending}
                  onClick={() =>
                    restoreProject.mutate({ projectId: project.id })
                  }
                  aria-label={`Restore ${project.name}`}
                >
                  {restoring ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <RotateCcw />
                  )}
                  {restoring ? "Restoring" : "Restore"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default ArchivedProjects;
