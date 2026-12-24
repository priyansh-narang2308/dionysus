"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import MDEditor from "@uiw/react-md-editor";
import { Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";
import CodeReference, { type FileReference } from "./code-reference";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question: string;
  answer: string;
  files: FileReference[];
  /** True while the answer is still being written */
  streaming?: boolean;
  /** True while the files of a past question are on their way */
  loadingFiles?: boolean;
  /** Shown beside the question, such as a link */
  action?: React.ReactNode;
};

/** An answer beside the code it came from. Used for new and saved questions. */
export function AnswerSheet({
  open,
  onOpenChange,
  question,
  answer,
  files,
  streaming = false,
  loadingFiles = false,
  action,
}: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const following = useRef(true);

  useEffect(() => {
    if (streaming) following.current = true;
  }, [streaming]);

  // Keeps up with the answer, until the reader scrolls up
  useEffect(() => {
    const element = scroller.current;
    if (streaming && element && following.current) {
      element.scrollTop = element.scrollHeight;
    }
  }, [answer, streaming]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="w-full gap-0 outline-none sm:w-[92vw] sm:max-w-[1400px]"
        onOpenAutoFocus={(event) => {
          // Focus the panel, not its first button, which would look selected
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
      >
        <SheetHeader className="shrink-0 flex-row flex-wrap items-center gap-x-6 gap-y-3 border-b px-6 py-4 pr-14">
          <div className="min-w-0 flex-1 basis-60">
            <SheetTitle className="line-clamp-2 text-lg leading-snug">
              {question}
            </SheetTitle>
            <SheetDescription className="mt-0.5 flex items-center gap-2">
              {(streaming || loadingFiles) && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              {streaming
                ? "Writing the answer"
                : loadingFiles
                  ? "Loading the files"
                  : `Based on ${files.length} ${files.length === 1 ? "file" : "files"} from your project`}
            </SheetDescription>
          </div>
          {action}
        </SheetHeader>

        <div className="hide-scrollbars min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-2 lg:overflow-hidden">
          <div
            ref={scroller}
            onScroll={({ currentTarget: el }) => {
              following.current =
                el.scrollHeight - el.scrollTop - el.clientHeight < 60;
            }}
            className="p-6 lg:min-h-0 lg:overflow-y-auto"
          >
            {answer ? (
              <MDEditor.Markdown
                source={answer}
                className="answer mx-auto max-w-[72ch]"
              />
            ) : (
              streaming && (
                <div
                  aria-hidden
                  className="mx-auto max-w-[72ch] animate-pulse space-y-3"
                >
                  {["w-11/12", "w-full", "w-4/5", "w-2/3"].map((width) => (
                    <div
                      key={width}
                      className={`bg-muted h-4 rounded ${width}`}
                    />
                  ))}
                </div>
              )
            )}
          </div>
          <div className="bg-muted/40 flex min-w-0 flex-col border-t lg:min-h-0 lg:border-t-0 lg:border-l">
            <CodeReference files={files} />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
