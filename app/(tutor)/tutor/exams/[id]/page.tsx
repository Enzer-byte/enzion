"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, FileQuestion, Users, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { tutorExams, studentSubmissions } from "@/lib/constants/tutor-mock-data";

export default function TutorExamDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const exam = tutorExams.find((e) => e.id === params.id);
  const submissions = studentSubmissions.filter((s) => exam && s.exam === exam.title);

  if (!exam) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Exam not found"
        description="This exam may have been removed."
        actionLabel="Back to exams"
        onAction={() => router.push("/tutor/exams")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/tutor/exams" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to exams
      </Link>

      <Card>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <Badge tone="primary" className="mb-3">{exam.course}</Badge>
            <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">{exam.title}</h1>
          </div>
          <Badge tone={exam.status === "published" ? "success" : "neutral"} className="capitalize text-body-sm py-1.5 px-3">
            {exam.status}
          </Badge>
        </div>
        <div className="flex items-center gap-6 text-body-sm text-muted-text mt-6 pt-6 border-t border-border-subtle flex-wrap">
          <span className="flex items-center gap-1.5"><FileQuestion className="h-4 w-4" /> {exam.questionCount} questions</span>
          <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {exam.duration} minutes</span>
          <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {exam.submissions} submissions</span>
          {exam.submissions > 0 && <span className="flex items-center gap-1.5"><TrendingUp className="h-4 w-4" /> {exam.avgScore}% average</span>}
        </div>
      </Card>

      <h2 className="text-headline-sm text-heading-text">Submissions</h2>
      {submissions.length > 0 ? (
        <Table>
          <THead>
            <TH>Student</TH>
            <TH>Score</TH>
            <TH>Date</TH>
            <TH>Status</TH>
          </THead>
          <tbody>
            {submissions.map((s) => (
              <TR key={s.id}>
                <TD>
                  <Link href={`/tutor/results/${s.id}`} className="text-heading-text font-medium hover:text-primary">
                    {s.studentName}
                  </Link>
                </TD>
                <TD>{s.score}/{s.total}</TD>
                <TD>{s.date}</TD>
                <TD><Badge tone={s.status === "pass" ? "success" : "error"} className="capitalize">{s.status}</Badge></TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState icon={Users} title="No submissions yet" description="Once students take this exam, their results will show up here." />
      )}
    </div>
  );
}
