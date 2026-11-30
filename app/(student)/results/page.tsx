"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TrendingUp, FileQuestion, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

interface AttemptResultItem {
  id: string;
  score: number;
  totalQuestions: number;
  status: string;
  submittedAt: string | null;
  startedAt: string;
  exam: {
    id: string;
    title: string;
    course?: {
      id: string;
      title: string;
      code: string;
    };
  };
}

export default function ResultsListPage() {
  const [results, setResults] = useState<AttemptResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadResults() {
      try {
        setIsLoading(true);
        const res = await fetch("/api/results");
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setResults(data.results || []);
          }
        }
      } catch (err) {
        console.error("Failed to load results list:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadResults();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Results</h1>
          <p className="text-body-md text-muted-text mt-1">All your past exam attempts.</p>
        </div>
        <Link href="/results/analytics" className="text-label-md text-primary hover:underline flex items-center gap-1.5">
          <TrendingUp className="h-4 w-4" /> View progress over time
        </Link>
      </div>

      {isLoading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
          <p className="text-body-md text-muted-text">Loading past results...</p>
        </div>
      ) : results.length > 0 ? (
        <div className="flex flex-col gap-3">
          {results.map((r) => {
            const dateStr = r.submittedAt
              ? new Date(r.submittedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : new Date(r.startedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });
            const courseTitle = r.exam.course?.title || r.exam.course?.code || "Course";
            const passed = r.status === "SUBMITTED" && r.score >= 50;

            return (
              <Link key={r.id} href={`/results/${r.id}`}>
                <Card hoverable className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <p className="text-label-md text-heading-text">{r.exam.title}</p>
                    <p className="text-body-sm text-muted-text mt-0.5">
                      {courseTitle} &middot; {dateStr}
                    </p>
                  </div>
                  <Badge tone={r.status === "EXPIRED" ? "error" : passed ? "success" : "error"}>
                    {r.status === "EXPIRED" ? "Expired" : `${r.score}%`}
                  </Badge>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={FileQuestion}
          title="No results yet"
          description="Take your first practice exam to see your results here."
          actionLabel="Browse courses"
          onAction={() => (window.location.href = "/courses")}
        />
      )}
    </div>
  );
}
