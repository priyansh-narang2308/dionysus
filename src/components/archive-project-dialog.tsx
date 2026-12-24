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
import useProject from "@/hooks/use-project";
import { api } from "@/trpc/react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Props = {
  project?: { id: string; name: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Asks first, then archives. Used by the sidebar and the dashboard menu. */
export function ArchiveProjectDialog({ project, open, onOpenChange }: Props) {
  const { projects } = useProject();
  const utils = api.useUtils();
  const router = useRouter();

  const archiveProject = api.project.archiveProject.useMutation({
    onSuccess: (_, { projectId }) => {
      toast.success("Project archived", {
        description: "You can restore it from Archived projects.",
      });
      onOpenChange(false);

      // Removed from the list first, so nothing asks for its data again.
      // useProject then picks the next project.
      utils.project.getProjects.setData(undefined, (list) =>
        list?.filter(({ id }) => id !== projectId),
      );
      void utils.project.getProjects.invalidate();
      void utils.project.getArchivedProjects.invalidate();
      if (!projects?.some(({ id }) => id !== projectId)) {
        router.push("/create-project");
      }
    },
    onError: () => {
      toast.error("Could not archive the project. Please try again.");
    },
  });

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => !archiveProject.isPending && onOpenChange(next)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Archive {project?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            It will be hidden for everyone on the team. Nothing is deleted, and
            you can restore it from Archived projects at any time.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={archiveProject.isPending}>
            Cancel
          </AlertDialogCancel>
          <Button
            disabled={archiveProject.isPending || !project}
            onClick={() =>
              project && archiveProject.mutate({ projectId: project.id })
            }
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            {archiveProject.isPending && <Loader2 className="animate-spin" />}
            {archiveProject.isPending ? "Archiving" : "Archive project"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
