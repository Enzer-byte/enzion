"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Clock, RotateCcw, ListChecks, FileQuestion, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

interface FormattedResult {
  id: string;
  examTitle: string;
  course: string;
  score: number;
  total: number;
  status: "pass" | "fail" | "expired";
  timeTaken: string;
  date: string;
}

// 20. RESULT SUMMARY SCREEN
export default function ResultSummaryPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [result, setResult] = useState<FormattedResult | null | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadResult() {
      try {
        setIsLoading(true);

        if (params.id === "latest") {
          // Fetch student's most recent submitted attempt
          const listRes = await fetch("/api/results");
          if (!listRes.ok) throw new Error("Failed to load results list.");
          const listData = await listRes.json();
          const latestAttempt = listData.results?.[0];

          if (!latestAttempt) {
            if (isMounted) setResult(null);
            return;
          }

          const passed = latestAttempt.status !== "EXPIRED" && latestAttempt.score >= (latestAttempt.exam?.passingScore ?? 50);
          const durationMinutes = latestAttempt.durationSeconds ? Math.ceil(latestAttempt.durationSeconds / 60) : 0;
          const formatted: FormattedResult = {
            id: latestAttempt.id,
            examTitle: latestAttempt.exam?.title ?? "Exam",
            course: latestAttempt.exam?.course?.title || latestAttempt.exam?.course?.code || "Course",
            score: latestAttempt.score ?? 0,
            total: latestAttempt.totalQuestions ?? 0,
            status: latestAttempt.status === "EXPIRED" ? "expired" : passed ? "pass" : "fail",
            timeTaken: `${durationMinutes} min`,
            date: latestAttempt.submittedAt
              ? new Date(latestAttempt.submittedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "Recent",
          };

          if (isMounted) setResult(formatted);
        } else {
          // Fetch specific attempt result by ID
          const res = await fetch(`/api/results/${params.id}`);
          if (!res.ok) {
            if (isMounted) setResult(null);
            return;
          }

          const data = await res.json();
          if (isMounted) {
            setResult(data.result);
          }
        }
      } catch (err) {
        console.error("Failed to load result:", err);
        if (isMounted) setResult(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    if (params.id) {
      loadResult();
    }

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  if (isLoading || result === undefined) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-body-md text-muted-text">Loading your graded exam results...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Result not found"
        description="We couldn't find this exam result in the database."
        actionLabel="Back to results"
        onAction={() => router.push("/results")}
      />
    );
  }

  const total = result.total > 0 ? result.total : 1;
  const pct = Math.round((result.score / total) * 100);
  const passed = result.status === "pass";

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Card className="text-center py-10">
        <div
          className={`h-20 w-20 rounded-full mx-auto flex items-center justify-center mb-5 ${
            passed ? "bg-success/10" : "bg-error/10"
          }`}
        >
          {passed ? (
            <CheckCircle2 className="h-10 w-10 text-success" />
          ) : (
            <XCircle className="h-10 w-10 text-error" />
          )}
        </div>
        <p className="text-label-md text-muted-text uppercase tracking-wide mb-1">{result.course}</p>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text mb-2">{result.examTitle}</h1>
        <Badge tone={passed ? "success" : "error"} className="text-body-sm py-1.5 px-3 mb-6">
          {passed ? "Pass" : result.status === "expired" ? "Time Expired" : "Needs improvement"}
        </Badge>

        <div className="flex items-center justify-center gap-10 mb-2">
          <div>
            <p className="text-display-lg text-heading-text leading-none">{pct}%</p>
            <p className="text-body-sm text-muted-text mt-1">
              {result.score}/{result.total} correct
            </p>
          </div>
        </div>
        <p className="text-body-sm text-muted-text flex items-center justify-center gap-1.5 mt-4">
          <Clock className="h-3.5 w-3.5" /> Completed in {result.timeTaken} &middot; {result.date}
        </p>
      </Card>

      <div className="flex gap-3 flex-col sm:flex-row">
        <Link href={`/results/${result.id}/review`} className="flex-1">
          <Button fullWidth variant="secondary">
            <ListChecks className="h-4 w-4" /> Review answers
          </Button>
        </Link>
        <Link href="/courses" className="flex-1">
          <Button fullWidth>
            <RotateCcw className="h-4 w-4" /> Practice again
          </Button>
        </Link>
      </div>
    </div>
  );
}
