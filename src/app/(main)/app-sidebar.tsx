"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { ArchiveProjectDialog } from "@/components/archive-project-dialog";
import useProject from "@/hooks/use-project";
import { LogoMark } from "@/components/logo";
import { cn } from "@/lib/utils";
import {
  Archive,
  BotIcon,
  CreditCard,
  LayoutDashboardIcon,
  Plus,
  Presentation,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/trpc/react";
import { useState } from "react";

const items = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    title: "Q&A",
    url: "/question-and-answer",
    icon: BotIcon,
  },
  {
    title: "Meetings",
    url: "/meetings",
    icon: Presentation,
  },
  {
    title: "Billing",
    url: "/billing",
    icon: CreditCard,
  },
];

/** Shared by every project and "Create project", so they line up open or collapsed. */
const projectRow =
  "h-11 cursor-pointer gap-3 rounded-lg px-2 font-medium group-data-[collapsible=icon]:p-0!";
const projectTile =
  "flex size-7 shrink-0 items-center justify-center rounded-md text-[13px] font-semibold group-data-[collapsible=icon]:size-8";

const AppSidebar = () => {
  const pathname = usePathname();
  const { open: expanded, isMobile } = useSidebar();
  // The phone drawer is always full width, whatever the desktop setting
  const open = expanded || isMobile;
  const { projects, projectId, setProjectId } = useProject();

  const { data: archived } = api.project.getArchivedProjects.useQuery();

  const [confirming, setConfirming] = useState(false);
  // Kept after closing, so the name does not vanish while the dialog fades
  const [toArchive, setToArchive] = useState<{ id: string; name: string }>();

  return (
    <Sidebar
      collapsible="icon"
      variant="floating"
      className="fixed z-40 md:relative"
    >
      <SidebarHeader>
        <div
          className={cn(
            "flex items-center transition-all duration-300",
            open ? "justify-between px-2 py-2" : "flex-col gap-4 py-2",
          )}
        >
          <Link href="/" className="block">
            <div
              className={cn(
                "flex cursor-pointer items-center transition-opacity hover:opacity-80",
                open ? "gap-3" : "justify-center",
              )}
            >
              <LogoMark className="size-9 shrink-0" />

              {open && (
                <h1 className="text-primary/90 text-xl font-semibold tracking-tight">
                  Dionysus
                </h1>
              )}
            </div>
          </Link>
          <div
            className={cn(
              "flex items-center justify-center",
              open ? "" : "hover:bg-sidebar-accent h-10 w-10 rounded-lg",
            )}
          >
            <SidebarTrigger
              className={cn(
                "flex items-center justify-center rounded-md",
                "h-8 w-8",
                "text-muted-foreground hover:text-primary",
                "hover:bg-primary/10 cursor-pointer transition-all",
              )}
            />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          {open && (
            <SidebarGroupLabel className="text-muted-foreground/70 px-3 text-sm font-medium">
              Application
            </SidebarGroupLabel>
          )}

          <SidebarMenu
            className={cn(
              "mt-2",
              open ? "gap-1 px-2" : "flex flex-col items-center gap-2",
            )}
          >
            {items.map((item) => {
              const active = pathname === item.url;

              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    tooltip={!open ? item.title : undefined}
                    className={cn(
                      active &&
                        "bg-blue-600 text-white! shadow-md shadow-blue-600/30 hover:bg-blue-700",
                    )}
                  >
                    <Link
                      href={item.url}
                      className={cn(
                        "flex items-center transition-all duration-200",
                        open
                          ? "gap-3 rounded-lg px-3 py-2.5"
                          : "h-10 w-10 justify-center rounded-lg",
                        !active &&
                          "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                      )}
                    >
                      <item.icon
                        className={cn(
                          "size-5 shrink-0",
                          active ? "text-white" : "",
                        )}
                      />

                      {open && (
                        <span className="text-sm font-medium">
                          {item.title}
                        </span>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          {open ? (
            <SidebarGroupLabel className="text-muted-foreground/70 px-3 text-sm font-medium">
              Your Projects
            </SidebarGroupLabel>
          ) : (
            <SidebarSeparator className="mx-auto mb-3 w-6!" />
          )}

          <SidebarGroupContent>
            <SidebarMenu
              className={cn("mt-1 gap-1", open ? "px-2" : "items-center gap-2")}
            >
              {projects?.map((project) => {
                const active = project.id === projectId;

                return (
                  <SidebarMenuItem key={project.id}>
                    <SidebarMenuButton
                      tooltip={project.name}
                      aria-current={active || undefined}
                      onClick={() => setProjectId(project.id)}
                      className={cn(
                        projectRow,
                        active
                          ? "bg-blue-600/10 text-blue-700 hover:bg-blue-600/15 hover:text-blue-700 active:bg-blue-600/15 active:text-blue-700 dark:bg-blue-400/15 dark:text-blue-200 dark:hover:bg-blue-400/20 dark:hover:text-blue-200"
                          : "text-foreground/80",
                      )}
                    >
                      <span
                        className={cn(
                          projectTile,
                          active
                            ? "bg-blue-600 text-white"
                            : "bg-foreground/10 text-foreground/70",
                        )}
                      >
                        {project.name[0]?.toUpperCase()}
                      </span>
                      {open && <span className="truncate">{project.name}</span>}
                    </SidebarMenuButton>

                    <SidebarMenuAction
                      showOnHover
                      aria-label={`Archive ${project.name}`}
                      title="Archive project"
                      onClick={() => {
                        setToArchive(project);
                        setConfirming(true);
                      }}
                      className="text-muted-foreground peer-hover/menu-button:text-muted-foreground hover:bg-foreground/10 hover:text-foreground right-2 w-7 cursor-pointer transition-opacity peer-data-[size=default]/menu-button:top-2"
                    >
                      <Archive />
                    </SidebarMenuAction>
                  </SidebarMenuItem>
                );
              })}

              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip="Create project"
                  className={cn(projectRow, "text-muted-foreground")}
                >
                  <Link href="/create-project">
                    <span
                      className={cn(
                        projectTile,
                        "border-foreground/25 border border-dashed",
                      )}
                    >
                      <Plus className="size-4" />
                    </span>
                    {open && <span>Create project</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              {!!archived?.length && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    tooltip="Archived projects"
                    isActive={pathname === "/archived"}
                    className={cn(projectRow, "text-muted-foreground")}
                  >
                    <Link href="/archived">
                      <span className={projectTile}>
                        <Archive className="size-4" />
                      </span>
                      {open && (
                        <>
                          <span className="flex-1 truncate">Archived</span>
                          <span className="px-1 text-xs tabular-nums">
                            {archived.length}
                          </span>
                        </>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter />

      <ArchiveProjectDialog
        project={toArchive}
        open={confirming}
        onOpenChange={setConfirming}
      />
    </Sidebar>
  );
};

export default AppSidebar;
