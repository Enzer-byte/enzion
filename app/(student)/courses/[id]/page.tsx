"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Clock, FileQuestion, User, ArrowLeft, PlayCircle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { EnrollConfirmModal } from "@/components/modals/EnrollConfirmModal";
import { useToast } from "@/components/ui/Toast";
import { courses, courseExams } from "@/lib/constants/mock-data";
import { clsx } from "clsx";
import { FileText } from "lucide-react";

// 11. COURSE DETAILS SCREEN + 13. COURSE OVERVIEW SCREEN (available/completed exam tabs)
export default function CourseDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { show } = useToast();
  const course = courses.find((c) => c.id === params.id);
  const exams = courseExams[params.id] ?? { available: [], completed: [] };

  const [enrolled, setEnrolled] = useState(course?.enrolled ?? false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [tab, setTab] = useState<"available" | "completed">("available");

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

  function handleConfirmEnroll() {
    setIsEnrolling(true);
    setTimeout(() => {
      setIsEnrolling(false);
      setEnrolled(true);
      setShowEnrollModal(false);
      show(`Enrolled in ${course!.title}`, "success");
    }, 800);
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
          {!enrolled ? (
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

        {enrolled && (
          <ProgressBar value={course.progress} label="Your course progress" className="mt-6" />
        )}
      </Card>

      {enrolled ? (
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
            exams.available.length > 0 ? (
              <div className="flex flex-col gap-3">
                {exams.available.map((exam) => (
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
              <EmptyState icon={FileQuestion} title="No exams available yet" description="Your tutor hasn't published any exams for this course yet. Check back soon." />
            )
          ) : exams.completed.length > 0 ? (
            <div className="flex flex-col gap-3">
              {exams.completed.map((exam) => (
                <Link key={exam.id} href={`/results/${exam.id}`}>
                  <Card hoverable className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <p className="text-label-md text-heading-text">{exam.title}</p>
                      <p className="text-body-sm text-muted-text mt-0.5">{exam.date}</p>
                    </div>
                    <Badge tone={exam.score / exam.total >= 0.5 ? "success" : "error"}>
                      {exam.score}/{exam.total}
                    </Badge>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState icon={FileText} title="No completed exams yet" description="Once you finish a test in this course, it'll show up here." />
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
