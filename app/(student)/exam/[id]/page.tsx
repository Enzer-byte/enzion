"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Flag, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Radio } from "@/components/ui/Checkbox";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { QuestionNavPanel } from "@/components/exams/QuestionNavPanel";
import { ExamTimer } from "@/components/exams/ExamTimer";
import { useExamSession } from "@/lib/hooks/useExamSession";
import { examsById, sampleQuestions } from "@/lib/constants/mock-data";
import { FileQuestion } from "lucide-react";
import { clsx } from "clsx";

// 16. EXAM INTERFACE SCREEN
export default function ExamInterfacePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const exam = examsById[params.id];
  const questions = sampleQuestions; // shared question set for this prototype
  const { state, setAnswer, toggleFlag, answeredCount } = useExamSession(params.id, questions.length);
  const [currentIndex, setCurrentIndex] = useState(0);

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

  const question = questions[currentIndex];
  const isFlagged = state.flagged.includes(currentIndex);
  const isLast = currentIndex === questions.length - 1;

  function goNext() {
    if (isLast) {
      router.push(`/exam/${exam.id}/review`);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }

  function handleAutoSubmit() {
    router.push(`/exam/${exam.id}/submitted?auto=1`);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-label-sm text-muted-text uppercase tracking-wide">{exam.course}</p>
          <h1 className="text-headline-sm text-heading-text">{exam.title}</h1>
        </div>
        <ExamTimer durationMinutes={exam.duration} onExpire={handleAutoSubmit} />
      </div>

      <ProgressBar
        value={answeredCount}
        max={questions.length}
        label={`Question ${currentIndex + 1} of ${questions.length} · ${answeredCount} answered`}
      />

      <div className="grid lg:grid-cols-[1fr_260px] gap-6">
        {/* Question card */}
        <Card>
          <div className="flex items-start justify-between mb-6">
            <p className="text-label-md text-muted-text">Question {currentIndex + 1}</p>
            <button
              onClick={() => toggleFlag(currentIndex)}
              className={clsx(
                "flex items-center gap-1.5 text-label-md rounded-button px-3 py-1.5 transition-colors",
                isFlagged ? "bg-warning/10 text-[#92650a]" : "text-muted-text hover:bg-surface-container-low"
              )}
            >
              <Flag className={clsx("h-4 w-4", isFlagged && "fill-warning text-warning")} />
              {isFlagged ? "Flagged" : "Flag for review"}
            </button>
          </div>

          <p className="text-body-lg text-heading-text mb-6">{question.text}</p>

          <div className="flex flex-col gap-3">
            {question.options.map((option, i) => (
              <label
                key={i}
                className={clsx(
                  "flex items-center gap-3 rounded-md border p-4 cursor-pointer transition-colors",
                  state.answers[currentIndex] === i
                    ? "border-primary-container bg-primary-light"
                    : "border-border-subtle hover:bg-surface-container-low"
                )}
              >
                <Radio
                  name={`q-${currentIndex}`}
                  checked={state.answers[currentIndex] === i}
                  onChange={() => setAnswer(currentIndex, i)}
                />
                <span className="text-body-md text-body-text">{option}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border-subtle">
            <Button
              variant="secondary"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <Button onClick={goNext}>
              {isLast ? "Review answers" : "Next"} <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        {/* Question nav panel */}
        <div className="hidden lg:block">
          <QuestionNavPanel
            total={questions.length}
            current={currentIndex}
            answered={new Set(Object.keys(state.answers).map(Number))}
            flagged={new Set(state.flagged)}
            onJump={setCurrentIndex}
          />
        </div>
      </div>

      {/* Mobile nav panel */}
      <div className="lg:hidden">
        <QuestionNavPanel
          total={questions.length}
          current={currentIndex}
          answered={new Set(Object.keys(state.answers).map(Number))}
          flagged={new Set(state.flagged)}
          onJump={setCurrentIndex}
        />
      </div>
    </div>
  );
}
