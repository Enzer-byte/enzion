"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { QuestionForm } from "@/components/questions/QuestionForm";
import { useToast } from "@/components/ui/Toast";

export default function NewQuestionPage() {
  const router = useRouter();
  const { show } = useToast();

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link href="/tutor/questions" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to question bank
      </Link>
      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">New question</h1>
      <QuestionForm
        submitLabel="Add question to bank"
        onSubmit={() => {
          show("Question added to bank", "success");
          router.push("/tutor/questions");
        }}
      />
    </div>
  );
}
