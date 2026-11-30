"use client";

import { useState } from "react";
import { Search, ClipboardList } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { adminExams } from "@/lib/constants/admin-mock-data";

// A5. MANAGE EXAMS SCREEN
export default function AdminExamsPage() {
  const [query, setQuery] = useState("");
  const filtered = adminExams.filter((e) => e.title.toLowerCase().includes(query.toLowerCase()) || e.course.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Manage exams</h1>
        <p className="text-body-md text-muted-text mt-1">All exams across every course.</p>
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
            {filtered.map((e) => (
              <TR key={e.id}>
                <TD className="text-heading-text font-medium">{e.title}</TD>
                <TD>{e.course}</TD>
                <TD>{e.tutor}</TD>
                <TD>{e.submissions}</TD>
                <TD>{e.submissions > 0 ? `${e.avgScore}%` : "—"}</TD>
                <TD><Badge tone={e.status === "published" ? "success" : "neutral"} className="capitalize">{e.status}</Badge></TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState icon={ClipboardList} title="No exams found" description="Try a different search term." />
      )}
    </div>
  );
}
