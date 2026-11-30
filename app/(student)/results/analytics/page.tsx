"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, TrendingUp, Target, Award, Loader2, FileQuestion } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressLineChart } from "@/components/charts/ProgressLineChart";

interface AttemptItem {
  id: string;
  score: number;
  status: string;
  submittedAt: string | null;
  startedAt: string;
  exam: {
    title: string;
  };
}

export default function ResultsAnalyticsPage() {
  const [attempts, setAttempts] = useState<AttemptItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setIsLoading(true);
        const res = await fetch("/api/results");
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setAttempts(data.results || []);
          }
        }
      } catch (err) {
        console.error("Failed to load results for analytics:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-body-md text-muted-text">Calculating score trends...</p>
      </div>
    );
  }

  // Filter completed attempts in chronological order
  const completedAttempts = attempts
    .filter((a) => a.status === "SUBMITTED" || a.status === "EXPIRED")
    .reverse();

  if (completedAttempts.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <Link href="/results" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
          <ArrowLeft className="h-4 w-4" /> Back to results
        </Link>
        <EmptyState
          icon={FileQuestion}
          title="No analytics yet"
          description="Complete at least one practice test to start tracking your score trends over time."
          actionLabel="Browse courses"
          onAction={() => (window.location.href = "/courses")}
        />
      </div>
    );
  }

  const chartData = completedAttempts.map((a, idx) => ({
    date: a.submittedAt
      ? new Date(a.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      : `Test ${idx + 1}`,
    score: a.score,
  }));

  const latestScore = completedAttempts[completedAttempts.length - 1].score;
  const firstScore = completedAttempts[0].score;
  const change = latestScore - firstScore;

  return (
    <div className="flex flex-col gap-6">
      <Link href="/results" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to results
      </Link>

      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Your progress</h1>
        <p className="text-body-md text-muted-text mt-1">How your scores have changed over time.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <TrendingUp className="h-5 w-5 text-primary mb-2" />
          <p className="text-headline-md text-heading-text">
            {change >= 0 ? "+" : ""}
            {change}%
          </p>
          <p className="text-body-sm text-muted-text">Change since your first test</p>
        </Card>
        <Card>
          <Target className="h-5 w-5 text-primary mb-2" />
          <p className="text-headline-md text-heading-text">{latestScore}%</p>
          <p className="text-body-sm text-muted-text">Most recent score</p>
        </Card>
        <Card>
          <Award className="h-5 w-5 text-primary mb-2" />
          <p className="text-headline-md text-heading-text">{completedAttempts.length}</p>
          <p className="text-body-sm text-muted-text">Tests completed</p>
        </Card>
      </div>

      <Card>
        <h3 className="text-headline-sm text-heading-text mb-1">Score trend</h3>
        <p className="text-body-sm text-muted-text mb-4">
          Across your last {completedAttempts.length} mock tests
        </p>
        <ProgressLineChart data={chartData} />
      </Card>
    </div>
  );
}
