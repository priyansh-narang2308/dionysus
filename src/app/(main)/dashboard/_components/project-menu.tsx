"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useProject from "@/hooks/use-project";
import useRefetch from "@/hooks/use-refetch";
import { api } from "@/trpc/react";
import { Archive, Loader2, MoreHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

/** Holds the actions that are needed rarely, away from the everyday ones. */
const ProjectMenu = () => {
  const [confirming, setConfirming] = useState(false);
  const { projects, project, projectId, setProjectId } = useProject();
  const refetch = useRefetch();
  const router = useRouter();

  const archiveProject = api.project.archiveProject.useMutation({
    onSuccess: async () => {
      toast.success("Project archived");
      await refetch();
      setConfirming(false);

      const nextProject = projects?.find((p) => p.id !== projectId);
      if (nextProject) {
        setProjectId(nextProject.id);
      } else {
        router.push("/create-project");
      }
    },
    onError: () => {
      toast.error("Could not archive the project. Please try again.");
    },
  });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Project options">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem
            variant="destructive"
            className="cursor-pointer"
            onSelect={() => setConfirming(true)}
          >
            <Archive />
            Archive project
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive {project?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              It will disappear from the project list for everyone on the team.
              There is no way to bring it back from the app yet.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={archiveProject.isPending}>
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={archiveProject.isPending}
              onClick={() => archiveProject.mutate({ projectId })}
            >
              {archiveProject.isPending && <Loader2 className="animate-spin" />}
              {archiveProject.isPending ? "Archiving" : "Archive project"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ProjectMenu;
