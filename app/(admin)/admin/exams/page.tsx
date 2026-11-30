"use client";

import { useEffect, useState } from "react";
import { Search, ClipboardList } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";

type ExamItem = {
  id: string;
  title: string;
  course: string;
  tutor?: { id: string; name: string } | string;
  submissions?: number;
  avgScore?: number;
  status: string;
};

export default function AdminExamsPage() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    async function loadExams() {
      try {
        const res = await fetch("/api/exams");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.exams)) {
            setExams(data.exams);
          }
        }
      } catch (err) {
        console.error("Failed to load exams:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadExams();
  }, []);

  const filtered = exams.filter(
    (e) =>
      e.title.toLowerCase().includes(query.toLowerCase()) ||
      (typeof e.course === "string" && e.course.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Manage exams</h1>
        <p className="text-body-md text-muted-text mt-1">
          {isLoading ? "Loading exams..." : "All exams across every course."}
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search exams..."
          className="w-full rounded-input border border-border-subtle pl-9 pr-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
        />
      </div>

      {filtered.length > 0 ? (
        <Table>
          <THead>
            <TH>Exam</TH>
            <TH>Course</TH>
            <TH>Tutor</TH>
            <TH>Submissions</TH>
            <TH>Avg. score</TH>
            <TH>Status</TH>
          </THead>
          <tbody>
            {filtered.map((e) => {
              const tutorName =
                typeof e.tutor === "object" && e.tutor !== null
                  ? e.tutor.name
                  : String(e.tutor || "Tutor");
              const submissions = e.submissions ?? 0;
              const avgScore = e.avgScore ?? 0;
              const statusNormalized = e.status.toLowerCase();

              return (
                <TR key={e.id}>
                  <TD className="text-heading-text font-medium">{e.title}</TD>
                  <TD>{e.course || "—"}</TD>
                  <TD>{tutorName}</TD>
                  <TD>{submissions}</TD>
                  <TD>{submissions > 0 ? `${avgScore}%` : "—"}</TD>
                  <TD>
                    <Badge
                      tone={statusNormalized === "published" ? "success" : "neutral"}
                      className="capitalize"
                    >
                      {statusNormalized}
                    </Badge>
                  </TD>
                </TR>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <EmptyState
          icon={ClipboardList}
          title={isLoading ? "Loading exams..." : "No exams found"}
          description={isLoading ? "Please wait while we fetch exams." : "Try a different search term."}
        />
      )}
    </div>
  );
}
