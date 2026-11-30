"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { QuestionForm } from "@/components/questions/QuestionForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { tutorQuestionBank } from "@/lib/constants/tutor-mock-data";
import { FileQuestion } from "lucide-react";

export default function EditQuestionPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { show } = useToast();
  const question = tutorQuestionBank.find((q) => q.id === params.id);

  if (!question) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Question not found"
        description="This question may have been removed."
        actionLabel="Back to question bank"
        onAction={() => router.push("/tutor/questions")}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link href="/tutor/questions" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to question bank
      </Link>
      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Edit question</h1>
      <QuestionForm
        initialValues={question}
        submitLabel="Save changes"
        onSubmit={() => {
          show("Question updated", "success");
          router.push("/tutor/questions");
        }}
      />
    </div>
  );
}
