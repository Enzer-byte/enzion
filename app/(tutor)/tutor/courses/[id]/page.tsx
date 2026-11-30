"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil, Users, FileQuestion, Plus, ClipboardList } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { CourseFormModal, CourseFormValues } from "@/components/modals/CourseFormModal";
import { useToast } from "@/components/ui/Toast";

interface ExamSummary {
  id: string;
  title: string;
  duration: number;
  questions?: number;
  questionCount?: number;
  passingScore?: number;
  status: string;
}

interface CourseDetail {
  id: string;
  code: string;
  title: string;
  description: string | null;
  tutor: string;
  tutorId?: string;
  studentCount?: number;
  questionCount?: number;
  exams: ExamSummary[];
}

export default function TutorCourseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { show } = useToast();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);

  const fetchCourse = useCallback(async () => {
    if (!params.id) return;
    try {
      setIsLoading(true);
      const res = await fetch(`/api/courses/${params.id}`);
      if (!res.ok) {
        if (res.status === 404) {
          setCourse(null);
          return;
        }
        throw new Error("Failed to load course");
      }
      const data = await res.json();
      setCourse(data.course);
    } catch (err) {
      console.error("Fetch course error:", err);
      show("Could not load course details", "error");
    } finally {
      setIsLoading(false);
    }
  }, [params.id, show]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  async function handleEdit(values: CourseFormValues) {
    if (!course) return;
    try {
      const res = await fetch(`/api/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: values.code,
          title: values.title,
          description: values.description || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        show(data.error || "Failed to update course", "error");
        return;
      }
      setShowEdit(false);
      show("Course updated", "success");
      await fetchCourse();
    } catch (err) {
      console.error("Edit course error:", err);
      show("Network error while updating course", "error");
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-5 w-32" />
        <Card className="flex flex-col gap-4">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-8 w-2/3" />
          <div className="flex gap-6 pt-6 border-t border-border-subtle">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-36" />
          </div>
        </Card>
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="flex flex-col gap-3">
          {[1, 2].map((i) => (
            <Card key={i} className="h-20 flex items-center justify-between">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
              <Skeleton className="h-6 w-16" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Course not found"
        description="This course may have been removed."
        actionLabel="Back to courses"
        onAction={() => router.push("/tutor/courses")}
      />
    );
  }

  const exams = course.exams || [];

  return (
    <div className="flex flex-col gap-6">
      <Link href="/tutor/courses" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to courses
      </Link>

      <Card>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <Badge tone="primary" className="mb-3">{course.code}</Badge>
            <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">{course.title}</h1>
            {course.description && (
              <p className="text-body-md text-muted-text mt-2">{course.description}</p>
            )}
          </div>
          <Button variant="secondary" onClick={() => setShowEdit(true)}>
            <Pencil className="h-4 w-4" /> Edit course
          </Button>
        </div>
        <div className="flex items-center gap-6 text-body-sm text-muted-text mt-6 pt-6 border-t border-border-subtle">
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4" /> {course.studentCount ?? 0} students enrolled
          </span>
          <span className="flex items-center gap-1.5">
            <FileQuestion className="h-4 w-4" /> {course.questionCount ?? 0} questions in bank
          </span>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-headline-sm text-heading-text">Exams for this course</h2>
        <Link href={`/tutor/exams/new?courseId=${course.id}`}>
          <Button variant="secondary">
            <Plus className="h-4 w-4" /> New exam
          </Button>
        </Link>
      </div>

      {exams.length > 0 ? (
        <div className="flex flex-col gap-3">
          {exams.map((e) => (
            <Link key={e.id} href={`/tutor/exams/${e.id}`}>
              <Card hoverable className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <p className="text-label-md text-heading-text">{e.title}</p>
                  <p className="text-body-sm text-muted-text mt-0.5">
                    {e.questionCount ?? e.questions ?? 0} questions &middot; {e.duration} min
                  </p>
                </div>
                <Badge tone={e.status === "published" ? "success" : "neutral"} className="capitalize">
                  {e.status}
                </Badge>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ClipboardList}
          title="No exams yet"
          description="Create your first exam for this course."
          actionLabel="New exam"
          onAction={() => router.push(`/tutor/exams/new?courseId=${course.id}`)}
        />
      )}

      <CourseFormModal
        open={showEdit}
        onClose={() => setShowEdit(false)}
        mode="edit"
        initialValues={{ code: course.code, title: course.title, description: course.description || "" }}
        onSave={handleEdit}
      />
    </div>
  );
}
