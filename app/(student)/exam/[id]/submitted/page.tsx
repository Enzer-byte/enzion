"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { examsById, sampleQuestions } from "@/lib/constants/mock-data";

// 19. EXAM SUBMITTED / PROCESSING SCREEN
export default function ExamSubmittedPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const exam = examsById[params.id];
  const [stage, setStage] = useState<"grading" | "done">("grading");

  useEffect(() => {
    if (!exam) return;

    // Grade the mock session against the correct answers, then persist a
    // "latest result" so the result screens have something real to show.
    // Replace this whole effect with a real API call once the backend exists.
    const raw = window.localStorage.getItem(`enzion:exam-session:${exam.id}`);
    const session = raw ? JSON.parse(raw) : { answers: {} };
    let score = 0;
    sampleQuestions.forEach((q, i) => {
      if (session.answers[i] === q.correctIndex) score += 1;
    });

    const result = {
      id: "latest",
      examTitle: exam.title,
      course: exam.course,
      score,
      total: sampleQuestions.length,
      timeTaken: `${exam.duration} min`,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      status: score / sampleQuestions.length >= 0.5 ? "pass" : "fail",
      answers: sampleQuestions.map((q, i) => ({
        questionId: q.id,
        selectedIndex: session.answers[i] ?? null,
      })),
    };
    window.localStorage.setItem("enzion:latest-result", JSON.stringify(result));
    window.localStorage.removeItem(`enzion:exam-session:${exam.id}`);

    const timer = setTimeout(() => {
      setStage("done");
      router.push("/results/latest");
    }, 1600);
    return () => clearTimeout(timer);
  }, [exam, router]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Card className="max-w-sm text-center py-10">
        <Loader2 className="h-8 w-8 text-primary-container animate-spin mx-auto mb-4" />
        <h1 className="text-headline-sm text-heading-text mb-1">
          {stage === "grading" ? "Grading your exam..." : "Done!"}
        </h1>
        <p className="text-body-sm text-muted-text">
          Hang tight, we&rsquo;re calculating your score.
        </p>
      </Card>
    </div>
  );
}
