"use client";

import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import {
  oneDark,
  oneLight,
} from "react-syntax-highlighter/dist/esm/styles/prism";

export type FileReference = {
  fileName: string;
  sourceCode: string;
  summary: string;
};

const LANGUAGES: Record<string, string> = {
  js: "jsx",
  mjs: "jsx",
  jsx: "jsx",
  json: "json",
  css: "css",
  html: "markup",
  svg: "markup",
  md: "markdown",
  py: "python",
  go: "go",
  rs: "rust",
  java: "java",
  sql: "sql",
  sh: "bash",
  yml: "yaml",
  yaml: "yaml",
};

const languageOf = (fileName: string) =>
  LANGUAGES[fileName.split(".").pop() ?? ""] ?? "tsx";

/** The folder tells apart files that share a name. The full path is shown above the code. */
const shortName = (fileName: string) => fileName.split("/").slice(-2).join("/");

const CodeReference = ({ files }: { files: FileReference[] }) => {
  const [selected, setSelected] = useState<string>();
  const { resolvedTheme } = useTheme();
  const file = files.find(({ fileName }) => fileName === selected) ?? files[0];

  if (!file) {
    return (
      <p className="text-muted-foreground p-6 text-sm">
        No matching files were found for this question.
      </p>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 gap-1 overflow-x-auto border-b px-4 py-2.5">
        {files.map(({ fileName }) => (
          <button
            key={fileName}
            type="button"
            title={fileName}
            aria-pressed={fileName === file.fileName}
            onClick={({ currentTarget }) => {
              setSelected(fileName);
              // Brings the next files into view, as there is no scrollbar to drag
              currentTarget.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "center",
              });
            }}
            className={cn(
              "focus-visible:ring-ring/50 shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px]",
              fileName === file.fileName
                ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-200"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {shortName(fileName)}
          </button>
        ))}
      </div>
      <p className="text-muted-foreground shrink-0 truncate px-6 pt-4 font-mono text-xs">
        {file.fileName}
      </p>
      {/* A new key puts each file back at its first line */}
      <div
        key={file.fileName}
        className="max-h-[70vh] min-h-0 flex-1 overflow-auto lg:max-h-none"
      >
        <SyntaxHighlighter
          language={languageOf(file.fileName)}
          style={resolvedTheme === "dark" ? oneDark : oneLight}
          customStyle={{
            margin: 0,
            padding: "12px 24px 24px",
            background: "transparent",
            fontSize: 13,
            overflow: "visible",
          }}
          codeTagProps={{ style: { background: "transparent" } }}
        >
          {file.sourceCode}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};

export default CodeReference;
