const MAX_FILES = 4;

// One [file] at the end of a line. Next.js paths can have brackets of their own.
const FILE = String.raw`\[(?:[^[\]]|\[[^[\]]*\])+\]`;
const TRAILING_FILES = new RegExp(String.raw`(?:[\s,]*${FILE})+[\s.]*$`);

/** Splits "* Fixed the login [src/a.ts], [src/b.ts]" into its text and files. */
export const parseSummary = (summary: string) =>
  summary
    .split("\n")
    .map((line) => line.replace(/^\s*[*-]\s+/, "").trim())
    .filter(Boolean)
    .map((line) => {
      const trailing = TRAILING_FILES.exec(line)?.[0] ?? "";
      return {
        text: line.slice(0, line.length - trailing.length),
        files: (trailing.match(new RegExp(FILE, "g")) ?? []).map((file) =>
          file.slice(1, -1),
        ),
      };
    });

export function CommitSummary({ summary }: { summary: string }) {
  const changes = parseSummary(summary);
  const files = [...new Set(changes.flatMap((change) => change.files))];

  return (
    <div className="mt-2 space-y-3">
      <ul className="text-muted-foreground max-w-[85ch] space-y-1 text-sm leading-relaxed">
        {changes.map(({ text }, index) => (
          <li key={index}>
            {/* Every second part was between backticks */}
            {text.split("`").map((part, i) =>
              i % 2 ? (
                <code key={i} className="text-foreground text-[13px]">
                  {part}
                </code>
              ) : (
                part
              ),
            )}
          </li>
        ))}
      </ul>
      {files.length > 0 && (
        <ul aria-label="Files changed" className="flex flex-wrap gap-1.5">
          {files.slice(0, MAX_FILES).map((file) => (
            <li
              key={file}
              title={file}
              className="bg-muted text-muted-foreground max-w-full truncate rounded-md px-2 py-0.5 font-mono text-xs"
            >
              {file.split("/").pop()}
            </li>
          ))}
          {files.length > MAX_FILES && (
            <li
              title={files.slice(MAX_FILES).join("\n")}
              className="text-muted-foreground px-1 py-0.5 text-xs"
            >
              +{files.length - MAX_FILES} more
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
