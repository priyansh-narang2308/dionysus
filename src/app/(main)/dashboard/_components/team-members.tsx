"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import useProject from "@/hooks/use-project";
import { api } from "@/trpc/react";

const MAX_VISIBLE = 5;

export default function TeamMembers() {
  const { projectId } = useProject();
  const { data: members } = api.project.getTeamMembers.useQuery(
    { projectId },
    { enabled: !!projectId },
  );

  if (!members?.length) return null;

  const extraCount = members.length - MAX_VISIBLE;

  return (
    <ul aria-label="Members" className="mr-2 flex -space-x-2">
      {members.slice(0, MAX_VISIBLE).map(({ id, user }) => {
        const name =
          [user.firstName, user.lastName].filter(Boolean).join(" ") || "Member";
        return (
          <li key={id}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Avatar className="ring-sidebar size-8 ring-2">
                  <AvatarImage src={user.imageUrl ?? undefined} alt={name} />
                  <AvatarFallback className="bg-blue-100 text-xs font-medium text-blue-700 dark:bg-blue-900 dark:text-blue-100">
                    {name[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </TooltipTrigger>
              <TooltipContent>{name}</TooltipContent>
            </Tooltip>
          </li>
        );
      })}
      {extraCount > 0 && (
        <li className="ring-sidebar bg-muted flex size-8 items-center justify-center rounded-full text-xs font-medium ring-2">
          +{extraCount}
        </li>
      )}
    </ul>
  );
}
