"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, FileQuestion, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { examsById } from "@/lib/constants/mock-data";

// 14. EXAM INSTRUCTIONS SCREEN + 15. EXAM START CONFIRMATION MODAL
export default function ExamInstructionsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const exam = examsById[params.id];
  const [showConfirm, setShowConfirm] = useState(false);

  if (!exam) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Exam not found"
        description="This exam may no longer be available."
        actionLabel="Back to courses"
        onAction={() => router.push("/courses")}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link href={`/courses/${exam.courseId}`} className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to {exam.course}
      </Link>

      <Card>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text mb-2">{exam.title}</h1>
        <div className="flex items-center gap-6 text-body-sm text-muted-text mb-6">
          <span className="flex items-center gap-1.5"><FileQuestion className="h-4 w-4" /> {exam.questionCount} questions</span>
          <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {exam.duration} minutes</span>
        </div>

        <h2 className="text-label-md text-heading-text mb-3">Before you begin</h2>
        <ul className="flex flex-col gap-2.5 mb-6">
          {exam.instructions.map((line, i) => (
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
            Make sure you have a stable internet connection before starting. Your progress is saved as you go.
          </p>
        </div>

        <Button size="lg" fullWidth onClick={() => setShowConfirm(true)}>
          Start exam
        </Button>
      </Card>

      <Modal open={showConfirm} onClose={() => setShowConfirm(false)} title="Start this exam now?">
        <p className="text-body-md text-body-text mb-6">
          The {exam.duration}-minute timer starts as soon as you confirm. Make sure you&rsquo;re ready to focus.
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
