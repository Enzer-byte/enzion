"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, FileQuestion, Users, TrendingUp, Rocket } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { useToast } from "@/components/ui/Toast";

interface ExamDetail {
  id: string;
  title: string;
  description?: string | null;
  course: string;
  courseId?: string;
  duration?: number;
  durationMinutes?: number;
  passingScore?: number;
  questionCount?: number;
  status: string;
  submissions?: number;
  avgScore?: number;
  examQuestions?: Array<{ id: string }>;
}

interface AttemptRecord {
  id: string;
  examId: string;
  studentId: string;
  student?: {
    id: string;
    name: string;
    email: string;
  };
  score: number;
  totalQuestions: number;
  status: string;
  submittedAt: string | null;
  startedAt: string;
}

export default function TutorExamDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { show } = useToast();

  const [exam, setExam] = useState<ExamDetail | null>(null);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);

  const loadData = useCallback(async () => {
    if (!params.id) return;
    try {
      setIsLoading(true);

      // 1. Fetch exam details from GET /api/exams/[id]
      const examRes = await fetch(`/api/exams/${params.id}`);
      if (!examRes.ok) {
        if (examRes.status === 404) {
          setExam(null);
          return;
        }
        throw new Error("Failed to load exam");
      }
      const examData = await examRes.json();
      const currentExam: ExamDetail = examData.exam;
      setExam(currentExam);

      // 2. Fetch results from GET /api/results?examId=[id]
      const resultsRes = await fetch(`/api/results?examId=${params.id}`);
      if (resultsRes.ok) {
        const resultsData = await resultsRes.json();
        const allAttempts: AttemptRecord[] = resultsData.results || [];
        // Filter by current examId for safety
        setAttempts(allAttempts.filter((a) => a.examId === params.id));
      }
    } catch (err) {
      console.error("Load exam detail error:", err);
      show("Could not load exam details", "error");
    } finally {
      setIsLoading(false);
    }
  }, [params.id, show]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handlePublish() {
    if (!exam) return;
    try {
      setIsPublishing(true);
      const res = await fetch(`/api/exams/${exam.id}/publish`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        show(data.error || "Failed to publish exam", "error");
        return;
      }
      show("Exam published successfully", "success");
      await loadData();
    } catch (err) {
      console.error("Publish exam error:", err);
      show("Network error while publishing exam", "error");
    } finally {
      setIsPublishing(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-5 w-32" />
        <Card className="flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-8 w-64" />
            </div>
            <Skeleton className="h-7 w-24" />
          </div>
          <div className="flex gap-6 pt-6 border-t border-border-subtle">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-28" />
          </div>
        </Card>
        <Skeleton className="h-7 w-40" />
        <div className="flex flex-col gap-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="p-4 border border-border-subtle rounded-card bg-surface flex justify-between">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Exam not found"
        description="This exam may have been removed."
        actionLabel="Back to exams"
        onAction={() => router.push("/tutor/exams")}
      />
    );
  }

  // Calculate live stats from submitted attempts
  const submittedAttempts = attempts.filter((a) => a.status === "SUBMITTED" || a.submittedAt !== null);
  const submissionsCount = submittedAttempts.length;
  const avgScore =
    submissionsCount > 0
      ? Math.round(submittedAttempts.reduce((acc, a) => acc + (a.score || 0), 0) / submissionsCount)
      : 0;

  const questionCount = exam.questionCount ?? exam.examQuestions?.length ?? 0;
  const duration = exam.duration ?? exam.durationMinutes ?? 45;
  const passingScore = exam.passingScore ?? 50;
  const isDraft = exam.status.toLowerCase() === "draft";

  return (
    <div className="flex flex-col gap-6">
      <Link href="/tutor/exams" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to exams
      </Link>

      <Card>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <Badge tone="primary" className="mb-3">{exam.course}</Badge>
            <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">{exam.title}</h1>
            {exam.description && (
              <p className="text-body-md text-muted-text mt-2">{exam.description}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Badge
              tone={exam.status.toLowerCase() === "published" ? "success" : "neutral"}
              className="capitalize text-body-sm py-1.5 px-3"
            >
              {exam.status}
            </Badge>
            {isDraft && (
              <Button onClick={handlePublish} isLoading={isPublishing}>
                <Rocket className="h-4 w-4" /> Publish
              </Button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-6 text-body-sm text-muted-text mt-6 pt-6 border-t border-border-subtle flex-wrap">
          <span className="flex items-center gap-1.5">
            <FileQuestion className="h-4 w-4" /> {questionCount} questions
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" /> {duration} minutes
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4" /> {submissionsCount} submissions
          </span>
          {submissionsCount > 0 && (
            <span className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4" /> {avgScore}% average
            </span>
          )}
        </div>
      </Card>

      <h2 className="text-headline-sm text-heading-text">Submissions</h2>
      {submittedAttempts.length > 0 ? (
        <Table>
          <THead>
            <TH>Student</TH>
            <TH>Score</TH>
            <TH>Date</TH>
            <TH>Status</TH>
          </THead>
          <tbody>
            {submittedAttempts.map((s) => {
              const isPassed = s.score >= passingScore;
              const statusLabel = isPassed ? "pass" : "fail";
              const studentName = s.student?.name || s.student?.email || "Student";
              const formattedDate = s.submittedAt
                ? new Date(s.submittedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "—";

              const scoreDisplay =
                s.totalQuestions > 0
                  ? `${Math.round((s.score / 100) * s.totalQuestions)}/${s.totalQuestions}`
                  : `${s.score}%`;

              return (
                <TR key={s.id}>
                  <TD>
                    <Link href={`/tutor/results/${s.id}`} className="text-heading-text font-medium hover:text-primary">
                      {studentName}
                    </Link>
                  </TD>
                  <TD>{scoreDisplay}</TD>
                  <TD>{formattedDate}</TD>
                  <TD>
                    <Badge tone={isPassed ? "success" : "error"} className="capitalize">
                      {statusLabel}
                    </Badge>
                  </TD>
                </TR>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <EmptyState
          icon={Users}
          title="No submissions yet"
          description="Once students take this exam, their results will show up here."
        />
      )}
    </div>
  );
}
