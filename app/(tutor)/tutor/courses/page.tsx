"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, BookOpen, Users, FileQuestion, ClipboardList } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { CourseFormModal, CourseFormValues } from "@/components/modals/CourseFormModal";
import { useToast } from "@/components/ui/Toast";

interface TutorCourse {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  studentCount?: number;
  enrollmentCount?: number;
  examCount?: number;
  questionCount?: number;
  status?: string;
}

// T2. COURSE MANAGEMENT SCREEN + T3. CREATE COURSE (modal, reused for edit)
export default function TutorCoursesPage() {
  const [courses, setCourses] = useState<TutorCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { show } = useToast();

  const fetchCourses = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/courses");
      if (!res.ok) {
        throw new Error("Failed to load courses");
      }
      const data = await res.json();
      setCourses(data.courses || []);
    } catch (err) {
      console.error("Fetch courses error:", err);
      show("Could not load courses", "error");
    } finally {
      setIsLoading(false);
    }
  }, [show]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  async function handleCreate(values: CourseFormValues) {
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: values.code,
          title: values.title,
          description: values.description || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        show(data.error || "Failed to create course", "error");
        return;
      }
      setShowModal(false);
      show("Course created", "success");
      await fetchCourses();
    } catch (err) {
      console.error("Create course error:", err);
      show("Network error while creating course", "error");
    }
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

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="h-44 flex flex-col justify-between">
              <div className="flex justify-between">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-16" />
              </div>
              <Skeleton className="h-7 w-3/4" />
              <div className="flex gap-4 pt-4 border-t border-border-subtle">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-12" />
              </div>
            </Card>
          ))}
        </div>
      ) : courses.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => (
            <Link key={c.id} href={`/tutor/courses/${c.id}`}>
              <Card hoverable className="h-full flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <Badge tone="primary">{c.code}</Badge>
                  <Badge tone={c.status === "active" ? "success" : "neutral"} className="capitalize">
                    {c.status || "active"}
                  </Badge>
                </div>
                <h3 className="text-headline-sm text-heading-text mb-4">{c.title}</h3>
                <div className="flex items-center gap-4 text-body-sm text-muted-text mt-auto pt-4 border-t border-border-subtle">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" /> {c.studentCount ?? c.enrollmentCount ?? 0}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ClipboardList className="h-3.5 w-3.5" /> {c.examCount ?? 0} exams
                  </span>
                  <span className="flex items-center gap-1.5">
                    <FileQuestion className="h-3.5 w-3.5" /> {c.questionCount ?? 0} Qs
                  </span>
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
