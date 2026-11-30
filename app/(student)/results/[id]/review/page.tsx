"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle, FileQuestion, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { clsx } from "clsx";

interface ReviewQuestion {
  id: string;
  order: number;
  text: string;
  options: string[];
  correctIndex: number;
  givenIndex: number | null;
  isCorrect: boolean;
}

interface ReviewData {
  attemptId: string;
  examId: string;
  examTitle: string;
  course: string;
  score: number;
  total: number;
  status: "pass" | "fail" | "expired";
  questions: ReviewQuestion[];
}

export default function ResultReviewPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [review, setReview] = useState<ReviewData | null | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadReview() {
      try {
        setIsLoading(true);
        let targetId = params.id;

        // If targetId is "latest", resolve the latest attempt ID first
        if (targetId === "latest") {
          const listRes = await fetch("/api/results");
          if (!listRes.ok) throw new Error("Failed to load results.");
          const listData = await listRes.json();
          const latestAttempt = listData.results?.[0];
          if (!latestAttempt) {
            if (isMounted) setReview(null);
            return;
          }
          targetId = latestAttempt.id;
        }

        const res = await fetch(`/api/results/${targetId}/review`);
        if (!res.ok) {
          if (isMounted) setReview(null);
          return;
        }

        const data = await res.json();
        if (isMounted) {
          setReview(data.review);
        }
      } catch (err) {
        console.error("Failed to load answer review:", err);
        if (isMounted) setReview(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    if (params.id) {
      loadReview();
    }

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  if (isLoading || review === undefined) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-body-md text-muted-text">Loading answer review...</p>
      </div>
    );
  }

  if (!review) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Review not available"
        description="We couldn't load the answers for this exam attempt."
        actionLabel="Back to results"
        onAction={() => router.push("/results")}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link
        href={`/results/${review.attemptId}`}
        className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit"
      >
        <ArrowLeft className="h-4 w-4" /> Back to result
      </Link>

      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text mb-1">Answer review</h1>
        <p className="text-body-md text-muted-text">
          {review.examTitle} &middot; {review.course}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {review.questions.map((q) => {
          const wasAnswered = q.givenIndex !== null && q.givenIndex !== undefined;

          return (
            <Card key={q.id}>
              <div className="flex items-start justify-between gap-3 mb-4">
                <p className="text-body-lg text-heading-text">
                  {q.order}. {q.text}
                </p>
                {q.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-error shrink-0" />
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
                        isCorrectOption
                          ? "border-success bg-success/10 text-on-surface"
                          : isGivenOption && !q.isCorrect
                          ? "border-error bg-error/10 text-on-surface"
                          : "border-border-subtle text-body-text"
                      )}
                    >
                      <span>{option}</span>
                      {isCorrectOption && (
                        <span className="text-label-sm text-success font-medium ml-2">Correct answer</span>
                      )}
                      {isGivenOption && !isCorrectOption && (
                        <span className="text-label-sm text-error font-medium ml-2">Your answer</span>
                      )}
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
