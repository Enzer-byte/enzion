"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Circle, Flag, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { useExamSession } from "@/lib/hooks/useExamSession";
import { examsById, sampleQuestions } from "@/lib/constants/mock-data";
import { FileQuestion } from "lucide-react";
import { clsx } from "clsx";

// 17. QUESTION REVIEW SCREEN (before submit) + 18. SUBMIT CONFIRMATION MODAL
export default function ExamReviewPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const exam = examsById[params.id];
  const questions = sampleQuestions;
  const { state, answeredCount, clearSession } = useExamSession(params.id, questions.length);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!exam) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Exam not found"
        description="This exam may no longer be available."
        actionLabel="Back to courses"
        onAction={() => router.push("/courses")}
      />
    );
  }

  const unanswered = questions.length - answeredCount;

  function handleSubmit() {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      router.push(`/exam/${exam.id}/submitted`);
    }, 1000);
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text mb-1">Review your answers</h1>
        <p className="text-body-md text-muted-text">
          {answeredCount} of {questions.length} questions answered. Check flagged questions before submitting.
        </p>
      </div>

      {unanswered > 0 && (
        <div className="flex items-start gap-2.5 bg-warning/10 rounded-md p-4">
          <AlertTriangle className="h-4 w-4 text-[#92650a] shrink-0 mt-0.5" />
          <p className="text-body-sm text-[#7a5308]">
            You have {unanswered} unanswered question{unanswered > 1 ? "s" : ""}. You can still submit, but unanswered questions are marked wrong.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {questions.map((q, i) => {
          const answered = state.answers[i] !== undefined;
          const flagged = state.flagged.includes(i);
          return (
            <button
              key={q.id}
              onClick={() => router.push(`/exam/${exam.id}?q=${i}`)}
              className="flex items-center justify-between gap-3 card-elevated card-elevated-hover p-4 text-left"
            >
              <div className="flex items-center gap-3">
                {answered ? (
                  <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-text shrink-0" />
                )}
                <span className="text-body-md text-body-text line-clamp-1">
                  {i + 1}. {q.text}
                </span>
              </div>
              {flagged && <Flag className="h-4 w-4 fill-warning text-warning shrink-0" />}
            </button>
          );
        })}
      </div>

      <Card className={clsx("sticky bottom-4 flex items-center justify-between flex-wrap gap-3")}>
        <p className="text-body-sm text-muted-text">Ready to submit? This can&rsquo;t be undone.</p>
        <Button size="lg" onClick={() => setShowConfirm(true)}>
          Submit exam
        </Button>
      </Card>

      <Modal open={showConfirm} onClose={() => setShowConfirm(false)} title="Submit this exam?">
        <p className="text-body-md text-body-text mb-6">
          You&rsquo;ve answered {answeredCount} of {questions.length} questions. Once submitted, you can&rsquo;t change your answers.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={() => setShowConfirm(false)}>
            Keep reviewing
          </Button>
          <Button fullWidth onClick={handleSubmit} isLoading={isSubmitting}>
            Submit
          </Button>
        </div>
      </Modal>
    </div>
  );
}
