import Link from "next/link";
import { Plus, ClipboardList } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { tutorExams } from "@/lib/constants/tutor-mock-data";

export default function TutorExamsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Exams</h1>
          <p className="text-body-md text-muted-text mt-1">All exams you've created.</p>
        </div>
        <Link href="/tutor/exams/new">
          <Button><Plus className="h-4 w-4" /> New exam</Button>
        </Link>
      </div>

      {tutorExams.length > 0 ? (
        <Table>
          <THead>
            <TH>Title</TH>
            <TH>Course</TH>
            <TH>Questions</TH>
            <TH>Duration</TH>
            <TH>Status</TH>
            <TH>Submissions</TH>
            <TH>Avg. score</TH>
          </THead>
          <tbody>
            {tutorExams.map((e) => (
              <TR key={e.id}>
                <TD>
                  <Link href={`/tutor/exams/${e.id}`} className="text-heading-text font-medium hover:text-primary">
                    {e.title}
                  </Link>
                </TD>
                <TD>{e.course}</TD>
                <TD>{e.questionCount}</TD>
                <TD>{e.duration} min</TD>
                <TD><Badge tone={e.status === "published" ? "success" : "neutral"} className="capitalize">{e.status}</Badge></TD>
                <TD>{e.submissions}</TD>
                <TD>{e.submissions > 0 ? `${e.avgScore}%` : "—"}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState icon={ClipboardList} title="No exams yet" description="Create your first exam to start testing your students." />
      )}
    </div>
  );
}
