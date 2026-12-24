"use client";

import { ArchiveProjectDialog } from "@/components/archive-project-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useProject from "@/hooks/use-project";
import { Archive, MoreHorizontal } from "lucide-react";
import { useState } from "react";

/** Holds the actions that are needed rarely, away from the everyday ones. */
const ProjectMenu = () => {
  const [confirming, setConfirming] = useState(false);
  const { project } = useProject();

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
            className="cursor-pointer"
            onSelect={() => setConfirming(true)}
          >
            <Archive />
            Archive project
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ArchiveProjectDialog
        project={project}
        open={confirming}
        onOpenChange={setConfirming}
      />
    </>
  );
};

export default ProjectMenu;
