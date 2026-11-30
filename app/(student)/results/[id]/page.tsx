"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Clock, RotateCcw, ListChecks } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { resultsById } from "@/lib/constants/mock-data";
import { FileQuestion } from "lucide-react";

type ResultData = (typeof resultsById)[string];

// 20. RESULT SUMMARY SCREEN
export default function ResultSummaryPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [result, setResult] = useState<ResultData | null | undefined>(undefined);

  useEffect(() => {
    if (params.id === "latest") {
      const raw = window.localStorage.getItem("enzion:latest-result");
      setResult(raw ? JSON.parse(raw) : null);
    } else {
      setResult(resultsById[params.id] ?? null);
    }
  }, [params.id]);

  if (result === undefined) return null; // avoid flash while reading localStorage
  if (!result) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Result not found"
        description="We couldn't find this result. It may have been an older test."
        actionLabel="Back to results"
        onAction={() => router.push("/results")}
      />
    );
  }

  const pct = Math.round((result.score / result.total) * 100);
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
          {passed ? "Pass" : "Needs improvement"}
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
