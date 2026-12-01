"use client";

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Flag, ChevronLeft, ChevronRight, FileQuestion, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Radio } from "@/components/ui/Checkbox";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { QuestionNavPanel } from "@/components/exams/QuestionNavPanel";
import { ExamTimer } from "@/components/exams/ExamTimer";
import { useExamSession } from "@/lib/hooks/useExamSession";
import type { ProctoringEvent, ProctoringEventType } from "@/lib/assessment";
import { clsx } from "clsx";

interface QuestionItem {
  id: string;
  text: string;
  options: string[];
}

interface ExamData {
  id: string;
  title: string;
  durationMinutes: number;
  passingScore: number;
  course?: { id: string; code: string; title: string };
  examQuestions?: Array<{
    sortOrder: number;
    question: {
      id: string;
      text: string;
      options: string[] | string;
    };
  }>;
}

interface AttemptData {
  id: string;
  examId: string;
  startedAt: string;
  status: string;
  responses: Array<{ questionId: string; selectedIndex: number }>;
}

export default function ExamInterfacePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [exam, setExam] = useState<ExamData | null>(null);
  const [attempt, setAttempt] = useState<AttemptData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isSubmittingManual, setIsSubmittingManual] = useState(false);

  const pendingEventsRef = useRef<ProctoringEvent[]>([]);
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch live exam and start/resume attempt
  useEffect(() => {
    let isMounted = true;

    async function loadExamSession() {
      try {
        setIsLoading(true);
        setLoadError(null);

        // 1. Fetch live exam details
        const examRes = await fetch(`/api/exams/${params.id}`);
        if (!examRes.ok) {
          const errData = await examRes.json().catch(() => null);
          throw new Error(errData?.error || "Exam not found.");
        }
        const examJson = await examRes.json();
        const loadedExam: ExamData = examJson.exam;

        // 2. Start or resume attempt on server
        const attemptRes = await fetch(`/api/exams/${params.id}/attempts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        if (!attemptRes.ok) {
          const errData = await attemptRes.json().catch(() => null);
          throw new Error(errData?.error || "Failed to initialize exam attempt.");
        }

        const attemptJson = await attemptRes.json();
        const loadedAttempt: AttemptData = attemptJson.attempt;
        const attemptExam: ExamData = attemptJson.exam || loadedExam;

        if (isMounted) {
          setExam(attemptExam);
          setAttempt(loadedAttempt);
        }
      } catch (err) {
        if (isMounted) {
          setLoadError(err instanceof Error ? err.message : "Unable to load exam.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (params.id) {
      loadExamSession();
    }

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  // Extract student-safe questions from live exam data
  const questions: QuestionItem[] = useMemo(() => {
    if (!exam?.examQuestions) return [];
    return exam.examQuestions.map((eq) => {
      let parsedOptions: string[] = [];
      if (Array.isArray(eq.question.options)) {
        parsedOptions = eq.question.options;
      } else if (typeof eq.question.options === "string") {
        try {
          parsedOptions = JSON.parse(eq.question.options);
        } catch {
          parsedOptions = [];
        }
      }
      return {
        id: eq.question.id,
        text: eq.question.text,
        options: parsedOptions,
      };
    });
  }, [exam]);

  // Server attempt deadline
  const deadline = useMemo(() => {
    if (!attempt?.startedAt || !exam?.durationMinutes) return null;
    const startedMs = new Date(attempt.startedAt).getTime();
    return new Date(startedMs + exam.durationMinutes * 60 * 1000);
  }, [attempt?.startedAt, exam?.durationMinutes]);

  // Exam session hook syncing with server PATCH
  const {
    state,
    setAnswer,
    toggleFlag,
    submitAttempt,
    answeredCount,
  } = useExamSession(params.id, {
    attemptId: attempt?.id,
    questions,
    initialResponses: attempt?.responses,
  });

  // Record and sync proctoring integrity events while the attempt is active
  useEffect(() => {
    if (!params.id || !attempt?.id || attempt.status !== "IN_PROGRESS") {
      return;
    }

    const attemptId = attempt.id;
    const examId = params.id;

    async function flushEvents() {
      if (pendingEventsRef.current.length === 0) return;
      const batch = pendingEventsRef.current.splice(0, pendingEventsRef.current.length);
      try {
        await fetch(`/api/exams/${examId}/attempts/${attemptId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ proctoringEvents: batch }),
        });
      } catch (err) {
        console.warn("Failed to sync proctoring events:", err);
      }
    }

    function recordEvent(type: ProctoringEventType) {
      pendingEventsRef.current.push({
        type,
        timestamp: new Date().toISOString(),
      });
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
      }
      flushTimerRef.current = setTimeout(() => {
        void flushEvents();
      }, 400);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        recordEvent("TAB_HIDDEN");
      }
    }

    function handleWindowBlur() {
      recordEvent("WINDOW_BLUR");
    }

    function handleCopy() {
      recordEvent("COPY_ATTEMPT");
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("copy", handleCopy);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("copy", handleCopy);
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      void flushEvents();
    };
  }, [attempt?.id, attempt?.status, params.id]);

  // Handle final submission (manual or auto-timer)
  const handleFinalSubmit = useCallback(async () => {
    try {
      setIsSubmittingManual(true);
      const submittedAttempt = await submitAttempt();
      setShowSubmitModal(false);
      router.push(`/results/${submittedAttempt.id}`);
    } catch (err) {
      console.error("Submission failed:", err);
    } finally {
      setIsSubmittingManual(false);
    }
  }, [router, submitAttempt]);

  const handleAutoSubmit = useCallback(async () => {
    try {
      const submittedAttempt = await submitAttempt();
      router.push(`/results/${submittedAttempt.id}`);
    } catch (err) {
      console.error("Auto submission failed:", err);
      // Fallback navigation if error
      if (attempt?.id) {
        router.push(`/results/${attempt.id}`);
      }
    }
  }, [attempt?.id, router, submitAttempt]);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-body-md text-muted-text">Loading exam and starting session...</p>
      </div>
    );
  }

  if (loadError || !exam) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Exam not found"
        description={loadError || "This exam may no longer be available."}
        actionLabel="Back to courses"
        onAction={() => router.push("/courses")}
      />
    );
  }

  if (questions.length === 0) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="No questions in this exam"
        description="This exam does not have any questions assigned yet."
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
      setShowSubmitModal(true);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-label-sm text-muted-text uppercase tracking-wide">
            {exam.course?.title || exam.course?.code || "Course"}
          </p>
          <h1 className="text-headline-sm text-heading-text">{exam.title}</h1>
        </div>
        <ExamTimer
          durationMinutes={exam.durationMinutes}
          deadline={deadline}
          onExpire={handleAutoSubmit}
        />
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

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border-subtle flex-wrap gap-3">
            <Button
              variant="secondary"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => setShowSubmitModal(true)}>
                Submit exam
              </Button>
              <Button onClick={goNext}>
                {isLast ? "Review & Submit" : "Next"} <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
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

      {/* Submission Confirmation Modal */}
      <Modal open={showSubmitModal} onClose={() => setShowSubmitModal(false)} title="Submit your exam?">
        <p className="text-body-md text-body-text mb-4">
          You have answered {answeredCount} of {questions.length} questions.
          {questions.length - answeredCount > 0 && (
            <span className="block mt-2 text-warning font-medium">
              You still have {questions.length - answeredCount} unanswered question(s). Unanswered questions will receive 0 marks.
            </span>
          )}
        </p>
        <p className="text-body-sm text-muted-text mb-6">
          Once submitted, your answers are sent to the grading server and cannot be edited.
        </p>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => setShowSubmitModal(false)}
            disabled={isSubmittingManual}
          >
            Keep reviewing
          </Button>
          <Button
            fullWidth
            onClick={handleFinalSubmit}
            isLoading={isSubmittingManual}
          >
            Confirm & Submit
          </Button>
        </div>
      </Modal>
    </div>
  );
}
