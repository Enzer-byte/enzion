"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, ClipboardList, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { useToast } from "@/components/ui/Toast";

interface ExamItem {
  id: string;
  title: string;
  course: string;
  questionCount: number;
  duration: number;
  durationMinutes?: number;
  status: string;
  submissions: number;
  avgScore: number;
}

export default function TutorExamsPage() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { show } = useToast();

  const fetchExams = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/exams");
      if (!res.ok) {
        throw new Error("Failed to fetch exams");
      }
      const data = await res.json();
      setExams(data.exams || []);
    } catch (err) {
      console.error("Fetch exams error:", err);
      show("Could not load exams", "error");
    } finally {
      setIsLoading(false);
    }
  }, [show]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/exams/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        show(data.error || "Failed to delete exam", "error");
        return;
      }
      setExams((prev) => prev.filter((e) => e.id !== id));
      show("Exam deleted", "success");
    } catch (err) {
      console.error("Delete exam error:", err);
      show("Network error while deleting exam", "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Exams</h1>
          <p className="text-body-md text-muted-text mt-1">All exams you've created.</p>
        </div>
        <Link href="/tutor/exams/new">
          <Button>
            <Plus className="h-4 w-4" /> New exam
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="p-4 border border-border-subtle rounded-card flex justify-between items-center bg-surface">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-16" />
            </div>
          ))}
        </div>
      ) : exams.length > 0 ? (
        <Table>
          <THead>
            <TH>Title</TH>
            <TH>Course</TH>
            <TH>Questions</TH>
            <TH>Duration</TH>
            <TH>Status</TH>
            <TH>Submissions</TH>
            <TH>Avg. score</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <tbody>
            {exams.map((e) => (
              <TR key={e.id}>
                <TD>
                  <Link href={`/tutor/exams/${e.id}`} className="text-heading-text font-medium hover:text-primary">
                    {e.title}
                  </Link>
                </TD>
                <TD>{e.course}</TD>
                <TD>{e.questionCount}</TD>
                <TD>{e.duration ?? e.durationMinutes} min</TD>
                <TD>
                  <Badge tone={e.status === "published" ? "success" : "neutral"} className="capitalize">
                    {e.status}
                  </Badge>
                </TD>
                <TD>{e.submissions}</TD>
                <TD>{e.submissions > 0 ? `${e.avgScore}%` : "—"}</TD>
                <TD className="text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(e.id, e.title)}
                    className="text-muted-text hover:text-error p-1.5 rounded transition-colors inline-flex items-center justify-center cursor-pointer"
                    title={`Delete ${e.title}`}
                    aria-label={`Delete ${e.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState
          icon={ClipboardList}
          title="No exams yet"
          description="Create your first exam to start testing your students."
          actionLabel="New exam"
          onAction={() => {
            window.location.href = "/tutor/exams/new";
          }}
        />
      )}
    </div>
  );
}
