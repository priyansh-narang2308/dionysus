import { api } from "@/trpc/react";

/** Follows the files being saved while the project is created. */
export function ReadingProgress({
  projectId,
  fileCount,
}: {
  projectId: string;
  fileCount: number;
}) {
  const { data: saved = 0 } = api.project.getSavedFileCount.useQuery(
    { projectId },
    { refetchInterval: 2000 },
  );
  // Images and lock files are counted but never saved, so this can stop just short of the total
  const percent = Math.min(100, (saved / fileCount) * 100);

  return (
    <div className="bg-muted/50 rounded-xl border p-5 tabular-nums">
      <p className="text-lg leading-snug font-semibold tracking-tight">
        {saved === 0
          ? "Downloading your repository"
          : `${saved.toLocaleString()} of ${fileCount.toLocaleString()} files read`}
      </p>
      <p className="text-muted-foreground mt-1 text-sm">
        We write a short summary of each file. Images and lock files are
        skipped.
      </p>
      <div
        role="progressbar"
        aria-label="Files read"
        aria-valuemin={0}
        aria-valuemax={fileCount}
        aria-valuenow={saved}
        className="mt-5 h-2 overflow-hidden rounded-full bg-blue-100 dark:bg-blue-400/20"
      >
        <div
          className="h-full rounded-full bg-blue-600 transition-[width] duration-700 ease-out dark:bg-blue-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
