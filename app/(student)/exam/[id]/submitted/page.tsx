"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";

export default function ExamSubmittedPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [stage, setStage] = useState<"grading" | "done">("grading");

  useEffect(() => {
    let isMounted = true;

    async function routeToResult() {
      try {
        // Query the latest submitted attempt for this exam
        const res = await fetch(`/api/exams/${params.id}/results`);
        if (res.ok) {
          const data = await res.json();
          const attempt = data.attempts?.[0];
          if (attempt?.id && isMounted) {
            setStage("done");
            router.push(`/results/${attempt.id}`);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to redirect to attempt result:", err);
      }

      // Fallback
      if (isMounted) {
        setStage("done");
        router.push("/results");
      }
    }

    const timer = setTimeout(() => {
      routeToResult();
    }, 1200);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [params.id, router]);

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
