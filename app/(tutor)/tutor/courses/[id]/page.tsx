"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil, Users, FileQuestion, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CourseFormModal } from "@/components/modals/CourseFormModal";
import { useToast } from "@/components/ui/Toast";
import { tutorCourses, tutorExams } from "@/lib/constants/tutor-mock-data";
import { ClipboardList } from "lucide-react";

export default function TutorCourseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { show } = useToast();
  const course = tutorCourses.find((c) => c.id === params.id);
  const [showEdit, setShowEdit] = useState(false);
  const exams = tutorExams.filter((e) => course && e.course === course.code);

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
          </div>
          <Button variant="secondary" onClick={() => setShowEdit(true)}>
            <Pencil className="h-4 w-4" /> Edit course
          </Button>
        </div>
        <div className="flex items-center gap-6 text-body-sm text-muted-text mt-6 pt-6 border-t border-border-subtle">
          <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {course.studentCount} students enrolled</span>
          <span className="flex items-center gap-1.5"><FileQuestion className="h-4 w-4" /> {course.questionCount} questions in bank</span>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-headline-sm text-heading-text">Exams for this course</h2>
        <Link href="/tutor/exams/new">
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
                  <p className="text-body-sm text-muted-text mt-0.5">{e.questionCount} questions &middot; {e.duration} min</p>
                </div>
                <Badge tone={e.status === "published" ? "success" : "neutral"} className="capitalize">{e.status}</Badge>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState icon={ClipboardList} title="No exams yet" description="Create your first exam for this course." actionLabel="New exam" onAction={() => router.push("/tutor/exams/new")} />
      )}

      <CourseFormModal
        open={showEdit}
        onClose={() => setShowEdit(false)}
        mode="edit"
        initialValues={{ code: course.code, title: course.title }}
        onSave={() => {
          setShowEdit(false);
          show("Course updated", "success");
        }}
      />
    </div>
  );
}
