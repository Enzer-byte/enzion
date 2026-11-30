"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, TrendingUp, ClipboardList } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressLineChart } from "@/components/charts/ProgressLineChart";
import { studentSubmissions, studentPerformanceDetail } from "@/lib/constants/tutor-mock-data";
import { Users } from "lucide-react";

// STUDENT PERFORMANCE DETAIL SCREEN
export default function StudentPerformanceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const submission = studentSubmissions.find((s) => s.id === params.id);
  const detail = studentPerformanceDetail[params.id as keyof typeof studentPerformanceDetail];

  if (!submission) {
    return (
      <EmptyState
        icon={Users}
        title="Student record not found"
        description="This submission may have been removed."
        actionLabel="Back to results"
        onAction={() => router.push("/tutor/results")}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link href="/tutor/results" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to results
      </Link>

      <Card className="flex items-center gap-4">
        <Avatar name={submission.studentName} size="lg" />
        <div>
          <h1 className="text-headline-md text-heading-text">{submission.studentName}</h1>
          {detail && (
            <p className="text-body-sm text-muted-text flex items-center gap-1.5 mt-0.5">
              <Mail className="h-3.5 w-3.5" /> {detail.email}
            </p>
          )}
        </div>
      </Card>

      {detail ? (
        <>
          <div className="grid sm:grid-cols-2 gap-4">
            <Card>
              <p className="text-headline-md text-heading-text">{detail.testsTaken}</p>
              <p className="text-body-sm text-muted-text">Tests taken</p>
            </Card>
            <Card>
              <p className="text-headline-md text-heading-text">{detail.avgScore}%</p>
              <p className="text-body-sm text-muted-text">Average score</p>
            </Card>
          </div>

          <Card>
            <h3 className="text-headline-sm text-heading-text flex items-center gap-2 mb-4">
              <TrendingUp className="h-4.5 w-4.5 text-primary" /> Score trend
            </h3>
            <ProgressLineChart data={detail.history} />
          </Card>

          <Card>
            <h3 className="text-headline-sm text-heading-text flex items-center gap-2 mb-4">
              <ClipboardList className="h-4.5 w-4.5 text-primary" /> Recent submissions
            </h3>
            <div className="flex flex-col gap-3">
              {detail.recentSubmissions.map((r, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div>
                    <p className="text-label-md text-heading-text">{r.exam}</p>
                    <p className="text-body-sm text-muted-text">{r.date}</p>
                  </div>
                  <Badge tone={r.score / r.total >= 0.5 ? "success" : "error"}>{r.score}/{r.total}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </>
      ) : (
        <Card>
          <p className="text-body-sm text-muted-text mb-2">Latest submission on record:</p>
          <div className="flex items-center justify-between">
            <p className="text-label-md text-heading-text">{submission.exam}</p>
            <Badge tone={submission.status === "pass" ? "success" : "error"}>{submission.score}/{submission.total}</Badge>
          </div>
        </Card>
      )}
    </div>
  );
}
