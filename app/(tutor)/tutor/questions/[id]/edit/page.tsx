"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { QuestionForm, CourseOption, QuestionFormData } from "@/components/questions/QuestionForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

interface QuestionData {
  id: string;
  courseId: string;
  text: string;
  options: string[];
  correctIndex: number;
  category: string | null;
  difficulty: "Easy" | "Medium" | "Hard" | string | null;
  course?: {
    id: string;
    code: string;
    title: string;
  };
}

export default function EditQuestionPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { show } = useToast();

  const [question, setQuestion] = useState<QuestionData | null>(null);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      if (!params?.id) return;

      setIsLoading(true);
      try {
        const [questionRes, coursesRes] = await Promise.all([
          fetch(`/api/questions/${params.id}`),
          fetch("/api/courses"),
        ]);

        if (coursesRes.ok) {
          const cData = await coursesRes.json();
          if (isMounted && cData?.courses) {
            setCourses(
              cData.courses.map((c: any) => ({
                id: c.id,
                code: c.code,
                title: c.title,
              }))
            );
          }
        }

        if (questionRes.ok) {
          const qData = await questionRes.json();
          if (isMounted && qData?.question) {
            const raw = qData.question;
            const parsedOptions = Array.isArray(raw.options)
              ? raw.options.map(String)
              : typeof raw.options === "string"
              ? JSON.parse(raw.options)
              : [];

            setQuestion({
              id: raw.id,
              courseId: raw.courseId,
              text: raw.text,
              options: parsedOptions,
              correctIndex: typeof raw.correctIndex === "number" ? raw.correctIndex : 0,
              category: raw.category || "General",
              difficulty: raw.difficulty || "Medium",
              course: raw.course,
            });
          } else if (isMounted) {
            setIsNotFound(true);
          }
        } else {
          if (isMounted) {
            setIsNotFound(true);
          }
        }
      } catch (err) {
        console.error("Failed to load question details:", err);
        if (isMounted) {
          setIsNotFound(true);
          show("Failed to load question", "error");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [params?.id, show]);

  async function handleSubmit(values: QuestionFormData) {
    if (!params?.id) return;

    try {
      const res = await fetch(`/api/questions/${params.id}`, {
        method: "PATCH",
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
        show(data.error || "Failed to update question", "error");
        return;
      }

      show("Question updated", "success");
      router.push("/tutor/questions");
    } catch (err) {
      console.error("Error updating question:", err);
      show("Failed to update question", "error");
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto py-12 flex justify-center text-muted-text text-body-md">
        Loading question...
      </div>
    );
  }

  if (isNotFound || !question) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Question not found"
        description="This question may have been removed or you don't have permission to edit it."
        actionLabel="Back to question bank"
        onAction={() => router.push("/tutor/questions")}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link
        href="/tutor/questions"
        className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit"
      >
        <ArrowLeft className="h-4 w-4" /> Back to question bank
      </Link>
      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Edit question</h1>
      <QuestionForm
        courses={courses}
        initialValues={{
          text: question.text,
          options: question.options,
          correctIndex: question.correctIndex,
          category: question.category,
          difficulty: question.difficulty,
          courseId: question.courseId,
          course: question.course,
        }}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
      />
    </div>
  );
}
