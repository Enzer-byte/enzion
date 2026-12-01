"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Clock,
  Award,
  Calendar,
  CheckCircle2,
  XCircle,
  FileQuestion,
  Loader2,
  ListChecks,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { clsx } from "clsx";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { normalizeProctoringEvents } from "@/lib/assessment";

interface ReviewQuestion {
  id: string;
  order: number;
  text: string;
  options: string[];
  correctIndex: number;
  givenIndex: number | null;
  isCorrect: boolean;
}

interface AttemptDetails {
  id: string;
  examId: string;
  studentId: string;
  durationSeconds: number | null;
  score: number;
  totalQuestions: number;
  status: string;
  startedAt: string;
  submittedAt: string | null;
  proctoringEvents?: unknown;
  student: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  exam: {
    id: string;
    title: string;
    passingScore: number;
    course: { id: string; code: string; title: string };
    tutor: { id: string; name: string };
  };
}

interface FormattedResult {
  id: string;
  examId: string;
  examTitle: string;
  course: string;
  score: number;
  total: number;
  status: "pass" | "fail" | "expired";
  timeTaken: string;
  date: string;
}

// TUTOR: STUDENT ATTEMPT REVIEW SCREEN
export default function TutorStudentPerformanceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [attempt, setAttempt] = useState<AttemptDetails | null>(null);
  const [result, setResult] = useState<FormattedResult | null>(null);
  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      if (!params.id) return;
      try {
        setIsLoading(true);

        const [attemptRes, reviewRes] = await Promise.all([
          fetch(`/api/results/${params.id}`),
          fetch(`/api/results/${params.id}/review`),
        ]);

        if (attemptRes.ok) {
          const data = await attemptRes.json();
          if (isMounted) {
            setAttempt(data.attempt);
            setResult(data.result);
          }
        } else {
          if (isMounted) {
            setAttempt(null);
          }
        }

        if (reviewRes.ok) {
          const reviewData = await reviewRes.json();
          if (isMounted && reviewData.review?.questions) {
            setQuestions(reviewData.review.questions);
          }
        }
      } catch (err) {
        console.error("Failed to load attempt details:", err);
        if (isMounted) setAttempt(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-body-md text-muted-text">Loading submission details...</p>
      </div>
    );
  }

  if (!attempt) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Student submission not found"
        description="This exam attempt may have been removed or does not exist."
        actionLabel="Back to results"
        onAction={() => router.push("/tutor/results")}
      />
    );
  }

  const total = attempt.totalQuestions > 0 ? attempt.totalQuestions : 1;
  const pct = Math.round((attempt.score / total) * 100);
  const passed = attempt.status !== "EXPIRED" && attempt.score >= attempt.exam.passingScore;
  const durationMinutes = attempt.durationSeconds
    ? Math.ceil(attempt.durationSeconds / 60)
    : 0;

  const dateFormatted = attempt.submittedAt
    ? new Date(attempt.submittedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : attempt.startedAt
    ? new Date(attempt.startedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  const proctoringEvents = normalizeProctoringEvents(attempt.proctoringEvents);
  const tabHiddenCount = proctoringEvents.filter((e) => e.type === "TAB_HIDDEN").length;
  const windowBlurCount = proctoringEvents.filter((e) => e.type === "WINDOW_BLUR").length;
  const copyAttemptCount = proctoringEvents.filter((e) => e.type === "COPY_ATTEMPT").length;
  const totalProctoringEvents = proctoringEvents.length;

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <Link
        href="/tutor/results"
        className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit"
      >
        <ArrowLeft className="h-4 w-4" /> Back to results
      </Link>

      {/* Student Profile & Exam Header */}
      <Card className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={attempt.student.name} size="lg" />
          <div>
            <h1 className="text-headline-md text-heading-text">
              {attempt.student.name}
            </h1>
            <p className="text-body-sm text-muted-text flex items-center gap-1.5 mt-0.5">
              <Mail className="h-3.5 w-3.5" /> {attempt.student.email}
            </p>
            <p className="text-body-sm text-muted-text mt-1">
              {attempt.exam.course.code}: {attempt.exam.title}
            </p>
          </div>
        </div>
        <Badge
          tone={
            attempt.status === "EXPIRED"
              ? "error"
              : passed
              ? "success"
              : "error"
          }
          className="text-body-sm py-1.5 px-3 capitalize"
        >
          {attempt.status === "EXPIRED"
            ? "Expired"
            : passed
            ? "Passed"
            : "Failed"}
        </Badge>
      </Card>

      {/* Attempt Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center gap-2 mb-1 text-muted-text text-body-sm">
            <Award className="h-4 w-4 text-primary" />
            <span>Score</span>
          </div>
          <p className="text-headline-md text-heading-text">
            {attempt.score}/{attempt.totalQuestions}
          </p>
          <p className="text-body-xs text-muted-text mt-0.5">{pct}% grade</p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1 text-muted-text text-body-sm">
            <Clock className="h-4 w-4 text-primary" />
            <span>Duration</span>
          </div>
          <p className="text-headline-md text-heading-text">
            {result?.timeTaken || `${durationMinutes} min`}
          </p>
          <p className="text-body-xs text-muted-text mt-0.5">Time taken</p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1 text-muted-text text-body-sm">
            <Calendar className="h-4 w-4 text-primary" />
            <span>Submitted</span>
          </div>
          <p className="text-headline-sm text-heading-text">{dateFormatted}</p>
          <p className="text-body-xs text-muted-text mt-0.5">Date completed</p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1 text-muted-text text-body-sm">
            <ListChecks className="h-4 w-4 text-primary" />
            <span>Status</span>
          </div>
          <p className="text-headline-sm text-heading-text capitalize">
            {attempt.status.toLowerCase()}
          </p>
          <p className="text-body-xs text-muted-text mt-0.5">
            Pass mark: {attempt.exam.passingScore}
          </p>
        </Card>
      </div>

      {/* Exam Integrity Log */}
      <Card>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            {totalProctoringEvents === 0 ? (
              <ShieldCheck className="h-5 w-5 text-success" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-warning" />
            )}
            <div>
              <h2 className="text-title-md text-heading-text">Exam Integrity Log</h2>
              <p className="text-body-xs text-muted-text">
                Browser focus, tab visibility, and clipboard activity during this attempt.
              </p>
            </div>
          </div>
          <Badge tone={totalProctoringEvents === 0 ? "success" : "warning"}>
            {totalProctoringEvents === 0
              ? "0 flagged events"
              : `${totalProctoringEvents} flagged event${totalProctoringEvents === 1 ? "" : "s"}`}
          </Badge>
        </div>

        {totalProctoringEvents > 0 && (
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-border-subtle">
            <div>
              <p className="text-body-xs text-muted-text">Tab hidden</p>
              <p className="text-title-md text-heading-text">{tabHiddenCount}</p>
            </div>
            <div>
              <p className="text-body-xs text-muted-text">Window blur</p>
              <p className="text-title-md text-heading-text">{windowBlurCount}</p>
            </div>
            <div>
              <p className="text-body-xs text-muted-text">Copy attempt</p>
              <p className="text-title-md text-heading-text">{copyAttemptCount}</p>
            </div>
          </div>
        )}
      </Card>

      {/* Question Breakdown */}
      <div>
        <div className="mb-4">
          <h2 className="text-headline-sm text-heading-text flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-primary" /> Question breakdown
          </h2>
          <p className="text-body-sm text-muted-text mt-0.5">
            Comparison of student choices against correct answers.
          </p>
        </div>

        {questions.length > 0 ? (
          <div className="flex flex-col gap-4">
            {questions.map((q) => {
              const wasAnswered =
                q.givenIndex !== null && q.givenIndex !== undefined;

              return (
                <Card key={q.id}>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <p className="text-body-lg text-heading-text font-medium">
                      {q.order}. {q.text}
                    </p>
                    {q.isCorrect ? (
                      <span className="flex items-center gap-1 text-success text-body-sm shrink-0 font-medium">
                        <CheckCircle2 className="h-5 w-5" /> Correct
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-error text-body-sm shrink-0 font-medium">
                        <XCircle className="h-5 w-5" /> Incorrect
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    {q.options.map((option, oi) => {
                      const isCorrectOption = oi === q.correctIndex;
                      const isGivenOption = oi === q.givenIndex;

                      return (
                        <div
                          key={oi}
                          className={clsx(
                            "rounded-md border px-4 py-3 text-body-md flex items-center justify-between",
                            isCorrectOption && isGivenOption
                              ? "border-success bg-success/10 text-on-surface"
                              : isCorrectOption
                              ? "border-success bg-success/10 text-on-surface"
                              : isGivenOption
                              ? "border-error bg-error/10 text-on-surface"
                              : "border-border-subtle text-body-text"
                          )}
                        >
                          <span>{option}</span>
                          <div className="flex items-center gap-2 ml-2">
                            {isGivenOption && isCorrectOption && (
                              <Badge tone="success" className="text-label-xs">
                                Student&apos;s answer (Correct)
                              </Badge>
                            )}
                            {isGivenOption && !isCorrectOption && (
                              <Badge tone="error" className="text-label-xs">
                                Student&apos;s answer
                              </Badge>
                            )}
                            {isCorrectOption && !isGivenOption && (
                              <Badge tone="success" className="text-label-xs">
                                Correct answer
                              </Badge>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {!wasAnswered && (
                      <p className="text-body-sm text-muted-text italic mt-1">
                        Student did not answer this question.
                      </p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <p className="text-body-md text-muted-text text-center py-4">
              Detailed question breakdown is not available for this attempt.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
