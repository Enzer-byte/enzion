"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, FileQuestion, AlertTriangle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

interface ExamInstructionData {
  id: string;
  title: string;
  durationMinutes: number;
  questionCount: number;
  courseId: string;
  courseName: string;
}

export default function ExamInstructionsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [exam, setExam] = useState<ExamInstructionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadExam() {
      try {
        setIsLoading(true);
        setLoadError(null);

        const res = await fetch(`/api/exams/${params.id}`);
        if (!res.ok) {
          const errData = await res.json().catch(() => null);
          throw new Error(errData?.error || "Exam not found.");
        }

        const data = await res.json();
        const rawExam = data.exam;

        if (isMounted) {
          setExam({
            id: rawExam.id,
            title: rawExam.title,
            durationMinutes: rawExam.durationMinutes,
            questionCount: rawExam.examQuestions?.length ?? 0,
            courseId: rawExam.course?.id ?? rawExam.courseId,
            courseName: rawExam.course?.title || rawExam.course?.code || "Course",
          });
        }
      } catch (err) {
        if (isMounted) {
          setLoadError(err instanceof Error ? err.message : "Unable to load exam.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (params.id) {
      loadExam();
    }

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-body-md text-muted-text">Loading exam instructions...</p>
      </div>
    );
  }

  if (loadError || !exam) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Exam not found"
        description={loadError || "This exam may no longer be available."}
        actionLabel="Back to courses"
        onAction={() => router.push("/courses")}
      />
    );
  }

  const instructions = [
    `This test contains ${exam.questionCount} multiple-choice question${exam.questionCount === 1 ? "" : "s"}.`,
    `You have ${exam.durationMinutes} minutes to complete the test. The server timer will automatically submit once time expires.`,
    "Your answers are saved automatically as you progress. You can refresh or change questions without losing your answers.",
    "You can flag questions to review them before final submission.",
    "Unanswered questions will receive 0 marks. Submit once you are fully confident in your responses.",
  ];

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link
        href={`/courses/${exam.courseId}`}
        className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit"
      >
        <ArrowLeft className="h-4 w-4" /> Back to {exam.courseName}
      </Link>

      <Card>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text mb-2">{exam.title}</h1>
        <div className="flex items-center gap-6 text-body-sm text-muted-text mb-6">
          <span className="flex items-center gap-1.5">
            <FileQuestion className="h-4 w-4" /> {exam.questionCount} questions
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" /> {exam.durationMinutes} minutes
          </span>
        </div>

        <h2 className="text-label-md text-heading-text mb-3">Before you begin</h2>
        <ul className="flex flex-col gap-2.5 mb-6">
          {instructions.map((line, i) => (
            <li key={i} className="flex gap-2.5 text-body-md text-body-text">
              <span className="h-5 w-5 rounded-full bg-primary-light text-primary text-label-sm flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              {line}
            </li>
          ))}
        </ul>

        <div className="flex items-start gap-2.5 bg-warning/10 rounded-md p-4 mb-6">
          <AlertTriangle className="h-4 w-4 text-[#92650a] shrink-0 mt-0.5" />
          <p className="text-body-sm text-[#7a5308]">
            Make sure you have a stable internet connection before starting. Your progress is saved to the server as you go.
          </p>
        </div>

        <Button size="lg" fullWidth onClick={() => setShowConfirm(true)}>
          Start exam
        </Button>
      </Card>

      <Modal open={showConfirm} onClose={() => setShowConfirm(false)} title="Start this exam now?">
        <p className="text-body-md text-body-text mb-6">
          The {exam.durationMinutes}-minute timer starts as soon as you confirm. Make sure you&rsquo;re ready to focus.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={() => setShowConfirm(false)}>
            Not yet
          </Button>
          <Button fullWidth onClick={() => router.push(`/exam/${exam.id}`)}>
            Yes, start now
          </Button>
        </div>
      </Modal>
    </div>
  );
}
