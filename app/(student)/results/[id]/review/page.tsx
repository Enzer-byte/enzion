"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { resultsById, sampleQuestions } from "@/lib/constants/mock-data";
import { FileQuestion } from "lucide-react";
import { clsx } from "clsx";

type ResultData = (typeof resultsById)[string];

// 21. DETAILED REVIEW SCREEN (correct vs wrong answers, per-question breakdown)
export default function ResultReviewPage() {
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

  if (result === undefined) return null;
  if (!result) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Result not found"
        description="We couldn't find this result."
        actionLabel="Back to results"
        onAction={() => router.push("/results")}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link href={`/results/${params.id}`} className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to result
      </Link>

      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text mb-1">Answer review</h1>
        <p className="text-body-md text-muted-text">{result.examTitle} &middot; {result.course}</p>
      </div>

      <div className="flex flex-col gap-4">
        {sampleQuestions.map((q, i) => {
          const given = result.answers[i]?.selectedIndex;
          const isCorrect = given === q.correctIndex;
          const wasAnswered = given !== null && given !== undefined;

          return (
            <Card key={q.id}>
              <div className="flex items-start justify-between gap-3 mb-4">
                <p className="text-body-lg text-heading-text">
                  {i + 1}. {q.text}
                </p>
                {isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-error shrink-0" />
                )}
              </div>
              <div className="flex flex-col gap-2">
                {q.options.map((option, oi) => {
                  const isCorrectOption = oi === q.correctIndex;
                  const isGivenOption = oi === given;
                  return (
                    <div
                      key={oi}
                      className={clsx(
                        "rounded-md border px-4 py-3 text-body-md flex items-center justify-between",
                        isCorrectOption
                          ? "border-success bg-success/10 text-on-surface"
                          : isGivenOption && !isCorrect
                          ? "border-error bg-error/10 text-on-surface"
                          : "border-border-subtle text-body-text"
                      )}
                    >
                      {option}
                      {isCorrectOption && <span className="text-label-sm text-success">Correct answer</span>}
                      {isGivenOption && !isCorrectOption && <span className="text-label-sm text-error">Your answer</span>}
                    </div>
                  );
                })}
                {!wasAnswered && (
                  <p className="text-body-sm text-muted-text italic">You did not answer this question.</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
