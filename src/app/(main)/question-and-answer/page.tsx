"use client";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import useProject from "@/hooks/use-project";
import { api } from "@/trpc/react";
import { ChevronRight, Loader2, MessageCircleQuestion } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { AnswerSheet } from "../dashboard/_components/answer-sheet";
import AskQuestionCard from "../dashboard/_components/ask-question-card";

const QuestionAndAnswer = () => {
  const [open, setOpen] = useState(false);
  // Kept after closing, so the panel is not blank while it slides away
  const [selectedId, setSelectedId] = useState<string>();

  const { projects, projectId } = useProject();
  const {
    data: questions,
    isLoading,
    isFetching,
  } = api.project.getQuestions.useQuery(
    { projectId },
    { enabled: !!projectId },
  );

  const loading = !projects || isLoading;
  const selected = questions?.find(({ id }) => id === selectedId);
  const { data: files, isLoading: loadingFiles } =
    api.project.getQuestionFiles.useQuery(
      { projectId, questionId: selectedId ?? "" },
      { enabled: !!projectId && !!selectedId, staleTime: Infinity },
    );

  return (
    <>
      <AskQuestionCard />

      <h1 className="mt-8 mb-3 flex items-center gap-3 text-2xl font-semibold tracking-tight">
        Past questions
        {isFetching && !loading && (
          <Loader2
            aria-label="Updating"
            className="text-muted-foreground size-4 animate-spin"
          />
        )}
      </h1>

      {loading ? (
        <div
          role="status"
          className="text-muted-foreground flex items-center justify-center gap-3 py-16 text-sm"
        >
          <Loader2 className="size-5 animate-spin" />
          Loading your questions
        </div>
      ) : !questions?.length ? (
        <Empty className="border py-14">
          <EmptyHeader>
            <EmptyMedia className="size-14 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <MessageCircleQuestion className="size-7" />
            </EmptyMedia>
            <EmptyTitle className="font-semibold">
              No questions yet
            </EmptyTitle>
            <EmptyDescription>
              Every question your team asks about this project is kept here with
              its answer.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="space-y-2">
          {questions.map((question) => (
            <li key={question.id}>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(question.id);
                  setOpen(true);
                }}
                className="group bg-card hover:bg-muted/60 focus-visible:ring-ring/50 flex w-full cursor-pointer items-center gap-4 rounded-xl border p-4 text-left transition-colors outline-none focus-visible:ring-[3px]"
              >
                <Image
                  className="size-8 shrink-0 rounded-full"
                  width={32}
                  height={32}
                  src={question.user?.imageUrl ?? "/default.png"}
                  alt=""
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {question.question}
                  </span>
                  <span className="text-muted-foreground mt-0.5 block truncate text-sm">
                    {question.answer.replace(/[#*`]/g, "")}
                  </span>
                </span>
                <span className="text-muted-foreground shrink-0 text-xs">
                  {new Date(question.createdAt).toLocaleDateString()}
                </span>
                <ChevronRight className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <AnswerSheet
          key={selected.id}
          open={open}
          onOpenChange={setOpen}
          question={selected.question}
          answer={selected.answer}
          files={files ?? []}
          loadingFiles={loadingFiles}
        />
      )}
    </>
  );
};

export default QuestionAndAnswer;
