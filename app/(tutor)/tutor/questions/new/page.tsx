"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { QuestionForm, CourseOption, QuestionFormData } from "@/components/questions/QuestionForm";
import { useToast } from "@/components/ui/Toast";

export default function NewQuestionPage() {
  const router = useRouter();
  const { show } = useToast();
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadCourses() {
      try {
        const res = await fetch("/api/courses");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data?.courses) {
            setCourses(
              data.courses.map((c: any) => ({
                id: c.id,
                code: c.code,
                title: c.title,
              }))
            );
          }
        } else {
          const err = await res.json().catch(() => ({}));
          show(err.error || "Failed to load courses", "error");
        }
      } catch (err) {
        console.error("Failed to fetch courses:", err);
        show("Failed to load courses", "error");
      } finally {
        if (isMounted) setIsLoadingCourses(false);
      }
    }

    loadCourses();
    return () => {
      isMounted = false;
    };
  }, [show]);

  async function handleSubmit(values: QuestionFormData) {
    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: values.courseId,
          text: values.text,
          options: values.options,
          correctIndex: values.correctIndex,
          category: values.category,
          difficulty: values.difficulty,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        show(data.error || "Failed to create question", "error");
        return;
      }

      show("Question added to bank", "success");
      router.push("/tutor/questions");
    } catch (err) {
      console.error("Error creating question:", err);
      show("Failed to create question", "error");
    }
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link
        href="/tutor/questions"
        className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit"
      >
        <ArrowLeft className="h-4 w-4" /> Back to question bank
      </Link>
      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">New question</h1>
      
      {isLoadingCourses ? (
        <div className="py-8 text-center text-muted-text text-body-md">Loading course data...</div>
      ) : (
        <QuestionForm
          courses={courses}
          submitLabel="Add question to bank"
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
