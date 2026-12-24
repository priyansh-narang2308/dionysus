"use client";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import useProject from "@/hooks/use-project";
import { ArrowUpRight, FolderPlus, Github, Loader2, Plus } from "lucide-react";
import Link from "next/link";
import AskQuestionCard from "./_components/ask-question-card";
import CommitLog from "./_components/commit-log-component";
import InviteButton from "./_components/invite-button";
import MeetingCard from "./_components/meeting-card";
import ProjectMenu from "./_components/project-menu";
import TeamMembers from "./_components/team-members";

const Dashboard = () => {
  const { projects, project } = useProject();

  if (projects?.length === 0) {
    return (
      <Empty className="min-h-[70vh]">
        <EmptyHeader>
          <EmptyMedia className="size-14 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <FolderPlus className="size-7" />
          </EmptyMedia>
          <EmptyTitle className="font-semibold">No projects yet</EmptyTitle>
          <EmptyDescription>
            Connect a GitHub repository to ask questions about its code and
            follow its commits.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild className="bg-blue-600 text-white hover:bg-blue-700">
            <Link href="/create-project">
              <Plus />
              Create project
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  if (!project) {
    return (
      <div
        role="status"
        className="text-muted-foreground flex min-h-[70vh] items-center justify-center gap-3 text-sm"
      >
        <Loader2 className="size-5 animate-spin" />
        Loading your project
      </div>
    );
  }

  return (
    <div className="pinned:flex pinned:h-full pinned:flex-col pinned:gap-6 pinned:space-y-0 space-y-8 md:p-2">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">
            {project.name}
          </h1>
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground mt-1 inline-flex max-w-full items-center gap-1.5 text-sm transition-colors"
            >
              <Github className="size-4 shrink-0" />
              <span className="truncate">
                {project.githubUrl.replace(
                  /^https?:\/\/(www\.)?github\.com\//,
                  "",
                )}
              </span>
              <ArrowUpRight className="size-3.5 shrink-0" />
            </a>
          )}
        </div>
        <div className="flex items-center gap-2">
          <TeamMembers />
          <InviteButton />
          <ProjectMenu />
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-5">
        <AskQuestionCard />
        <MeetingCard />
      </div>

      <CommitLog key={project.id} />
    </div>
  );
};

export default Dashboard;
