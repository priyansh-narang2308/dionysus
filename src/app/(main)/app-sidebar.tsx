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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import useProject from "@/hooks/use-project";
import { LogoMark } from "@/components/logo";
import { cn } from "@/lib/utils";
import {
  BotIcon,
  CreditCard,
  LayoutDashboardIcon,
  Loader2,
  Plus,
  Presentation,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/trpc/react";
import { toast } from "sonner";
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

  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(
    null,
  );

  const utils = api.useUtils();
  const archiveProject = api.project.archiveProject.useMutation({
    onSuccess: () => {
      toast.success("Project deleted successfully");
      setDeletingProjectId(null);
      void utils.project.getProjects.invalidate();
    },
    onError: () => {
      toast.error("Failed to delete project");
      setDeletingProjectId(null);
    },
  });

  const confirmDelete = (id: string) => {
    setDeletingProjectId(id);
    archiveProject.mutate({ projectId: id });
    // Fallback to select another project if we just deleted the active one
    if (id === projectId) {
      const nextProject = projects?.find((p) => p.id !== id);
      setProjectId(nextProject ? nextProject.id : "");
    }
  };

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

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <SidebarMenuAction
                          showOnHover
                          aria-label={`Delete ${project.name}`}
                          className="text-muted-foreground peer-hover/menu-button:text-muted-foreground right-2 w-7 cursor-pointer transition-opacity peer-data-[size=default]/menu-button:top-2 hover:bg-red-600/10 hover:text-red-600 dark:hover:bg-red-500/20 dark:hover:text-red-300"
                        >
                          <Trash2 />
                        </SidebarMenuAction>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Are you absolutely sure?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently
                            delete the
                            <span className="text-foreground font-semibold">
                              {" "}
                              {project.name}{" "}
                            </span>
                            project and archive its data.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="cursor-pointer">
                            Cancel
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={(e) => {
                              // Stay open until the project is gone
                              e.preventDefault();
                              confirmDelete(project.id);
                            }}
                            disabled={deletingProjectId === project.id}
                            className="cursor-pointer bg-red-600 text-white hover:bg-red-700"
                          >
                            {deletingProjectId === project.id ? (
                              <>
                                <Loader2 className="mr-2 size-4 animate-spin" />
                                Deleting...
                              </>
                            ) : (
                              "Delete Project"
                            )}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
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
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter />
    </Sidebar>
  );
};

export default AppSidebar;
