import { cn } from "@/lib/utils";

const count = (amount: number, noun: string) =>
  `${amount.toLocaleString()} ${noun}${amount === 1 ? "" : "s"}`;

/** What adding the repository costs, and what that leaves. */
export function CostSummary({
  fileCount,
  userCredits,
}: {
  fileCount: number;
  userCredits: number;
}) {
  const left = userCredits - fileCount;
  const enough = left >= 0;
  const used =
    enough && userCredits > 0 ? (fileCount / userCredits) * 100 : 100;

  return (
    <div className="bg-muted/50 rounded-xl border p-5 tabular-nums">
      <p className="text-lg leading-snug font-semibold tracking-tight">
        This project {enough ? "will use" : "needs"}{" "}
        {count(fileCount, "credit")}
      </p>
      <p className="text-muted-foreground mt-1 text-sm">
        We found {count(fileCount, "file")}. Each file costs 1 credit.
      </p>

      <div
        aria-hidden
        className="mt-5 h-2 overflow-hidden rounded-full bg-blue-100 dark:bg-blue-400/20"
      >
        <div
          className={cn(
            "h-full rounded-full",
            enough ? "bg-blue-600 dark:bg-blue-500" : "bg-amber-500",
          )}
          style={{ width: `${used}%` }}
        />
      </div>
      <div className="mt-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm">
        <p className="text-muted-foreground">
          You have {count(userCredits, "credit")}
        </p>
        <p
          className={cn(
            "font-semibold",
            !enough && "text-amber-700 dark:text-amber-300",
          )}
        >
          {enough
            ? `${left.toLocaleString()} left afterwards`
            : `You need ${(-left).toLocaleString()} more`}
        </p>
      </div>
    </div>
  );
}
