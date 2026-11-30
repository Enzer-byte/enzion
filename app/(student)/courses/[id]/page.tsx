"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Clock, FileQuestion, User, ArrowLeft, PlayCircle, CheckCircle2, Loader2, FileText } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { EnrollConfirmModal } from "@/components/modals/EnrollConfirmModal";
import { useToast } from "@/components/ui/Toast";
import { clsx } from "clsx";

interface ExamSummary {
  id: string;
  title: string;
  duration: number;
  questions: number;
}

interface CompletedExamItem {
  id: string;
  examId: string;
  title: string;
  date: string;
  score: number;
  total: number;
}

interface DetailedCourse {
  id: string;
  code: string;
  title: string;
  description: string | null;
  tutor: string;
  enrolled: boolean;
  progress: number;
  questionCount: number;
  duration: number;
  exams: ExamSummary[];
}

export default function CourseDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { show } = useToast();

  const [course, setCourse] = useState<DetailedCourse | null>(null);
  const [completedExams, setCompletedExams] = useState<CompletedExamItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [tab, setTab] = useState<"available" | "completed">("available");

  useEffect(() => {
    let isMounted = true;

    async function loadCourseData() {
      try {
        setIsLoading(true);

        const [courseRes, resultsRes] = await Promise.all([
          fetch(`/api/courses/${params.id}`),
          fetch("/api/results"),
        ]);

        if (courseRes.ok) {
          const data = await courseRes.json();
          if (isMounted) {
            setCourse(data.course);
          }
        }

        if (resultsRes.ok) {
          const resultsData = await resultsRes.json();
          const userAttempts = resultsData.results || [];
          const matchingAttempts = userAttempts
            .filter((a: any) => a.exam?.course?.id === params.id || a.exam?.courseId === params.id)
            .map((a: any) => ({
              id: a.id,
              examId: a.examId,
              title: a.exam?.title ?? "Exam",
              date: a.submittedAt
                ? new Date(a.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                : "Recent",
              score: a.score ?? 0,
              total: a.totalQuestions ?? 0,
            }));

          if (isMounted) {
            setCompletedExams(matchingAttempts);
          }
        }
      } catch (err) {
        console.error("Failed to load course details:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (params.id) {
      loadCourseData();
    }

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-body-md text-muted-text">Loading course details...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Course not found"
        description="This course may have been removed or the link is incorrect."
        actionLabel="Back to courses"
        onAction={() => router.push("/courses")}
      />
    );
  }

  async function handleConfirmEnroll() {
    try {
      setIsEnrolling(true);
      const res = await fetch(`/api/courses/${course!.id}/enroll`, {
        method: "POST",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to enroll.");
      }

      setCourse((prev) => (prev ? { ...prev, enrolled: true } : prev));
      setShowEnrollModal(false);
      show(`Enrolled in ${course!.title}`, "success");
    } catch (err) {
      show(err instanceof Error ? err.message : "Unable to enroll.", "error");
    } finally {
      setIsEnrolling(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/courses" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to courses
      </Link>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge tone="primary" className="mb-3">{course.code}</Badge>
            <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text mb-1">{course.title}</h1>
            <p className="text-body-md text-muted-text flex items-center gap-1.5">
              <User className="h-4 w-4" /> {course.tutor}
            </p>
          </div>
          {!course.enrolled ? (
            <Button size="lg" onClick={() => setShowEnrollModal(true)}>Enroll in course</Button>
          ) : (
            <Badge tone="success" className="text-body-sm py-2 px-3">
              <CheckCircle2 className="h-4 w-4" /> Enrolled
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-6 text-body-sm text-muted-text mt-6 pt-6 border-t border-border-subtle">
          <span className="flex items-center gap-1.5">
            <FileQuestion className="h-4 w-4" /> {course.questionCount} questions in bank
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" /> {course.duration} min average test
          </span>
        </div>

        {course.enrolled && (
          <ProgressBar value={course.progress} label="Your course progress" className="mt-6" />
        )}
      </Card>

      {course.enrolled ? (
        <div>
          <div className="flex gap-1 bg-surface-container-low rounded-button p-1 w-fit mb-4">
            {(["available", "completed"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={clsx(
                  "px-3.5 py-1.5 rounded-button text-label-md transition-colors capitalize",
                  tab === t ? "bg-white text-primary shadow-level-1" : "text-muted-text"
                )}
              >
                {t} exams
              </button>
            ))}
          </div>

          {tab === "available" ? (
            course.exams.length > 0 ? (
              <div className="flex flex-col gap-3">
                {course.exams.map((exam) => (
                  <Card key={exam.id} className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <p className="text-label-md text-heading-text">{exam.title}</p>
                      <p className="text-body-sm text-muted-text mt-0.5">
                        {exam.questions} questions &middot; {exam.duration} min
                      </p>
                    </div>
                    <Link href={`/exam/${exam.id}/instructions`}>
                      <Button>
                        <PlayCircle className="h-4 w-4" /> Start exam
                      </Button>
                    </Link>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FileQuestion}
                title="No exams available yet"
                description="Your tutor hasn't published any exams for this course yet. Check back soon."
              />
            )
          ) : completedExams.length > 0 ? (
            <div className="flex flex-col gap-3">
              {completedExams.map((exam) => (
                <Link key={exam.id} href={`/results/${exam.id}`}>
                  <Card hoverable className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <p className="text-label-md text-heading-text">{exam.title}</p>
                      <p className="text-body-sm text-muted-text mt-0.5">{exam.date}</p>
                    </div>
                    <Badge tone={exam.score >= 50 ? "success" : "error"}>
                      {exam.score}%
                    </Badge>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="No completed exams yet"
              description="Once you finish a test in this course, it'll show up here."
            />
          )}
        </div>
      ) : (
        <Card className="text-center py-10">
          <p className="text-body-md text-muted-text">
            Enroll in this course to unlock its practice exams and question bank.
          </p>
        </Card>
      )}

      <EnrollConfirmModal
        open={showEnrollModal}
        onClose={() => setShowEnrollModal(false)}
        onConfirm={handleConfirmEnroll}
        courseName={course.title}
        isLoading={isEnrolling}
      />
    </div>
  );
}
