"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, BookOpen, Users, FileQuestion, ClipboardList } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CourseFormModal } from "@/components/modals/CourseFormModal";
import { useToast } from "@/components/ui/Toast";
import { tutorCourses as initialCourses } from "@/lib/constants/tutor-mock-data";

// T2. COURSE MANAGEMENT SCREEN + T3. CREATE COURSE (modal, reused for edit)
export default function TutorCoursesPage() {
  const [courses, setCourses] = useState(initialCourses);
  const [showModal, setShowModal] = useState(false);
  const { show } = useToast();

  function handleCreate(values: { code: string; title: string }) {
    setCourses((prev) => [
      { id: `c-${Date.now()}`, code: values.code, title: values.title, studentCount: 0, examCount: 0, questionCount: 0, status: "draft" },
      ...prev,
    ]);
    setShowModal(false);
    show("Course created", "success");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Courses</h1>
          <p className="text-body-md text-muted-text mt-1">Manage the courses you teach.</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" /> New course
        </Button>
      </div>

      {courses.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => (
            <Link key={c.id} href={`/tutor/courses/${c.id}`}>
              <Card hoverable className="h-full flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <Badge tone="primary">{c.code}</Badge>
                  <Badge tone={c.status === "active" ? "success" : "neutral"} className="capitalize">{c.status}</Badge>
                </div>
                <h3 className="text-headline-sm text-heading-text mb-4">{c.title}</h3>
                <div className="flex items-center gap-4 text-body-sm text-muted-text mt-auto pt-4 border-t border-border-subtle">
                  <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {c.studentCount}</span>
                  <span className="flex items-center gap-1.5"><ClipboardList className="h-3.5 w-3.5" /> {c.examCount} exams</span>
                  <span className="flex items-center gap-1.5"><FileQuestion className="h-3.5 w-3.5" /> {c.questionCount} Qs</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="No courses yet"
          description="Create your first course to start building exams for your students."
          actionLabel="New course"
          onAction={() => setShowModal(true)}
        />
      )}

      <CourseFormModal open={showModal} onClose={() => setShowModal(false)} onSave={handleCreate} mode="create" />
    </div>
  );
}
