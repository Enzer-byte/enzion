"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Download, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { useToast } from "@/components/ui/Toast";
import { studentSubmissions } from "@/lib/constants/tutor-mock-data";

// STUDENT RESULTS SCREEN
export default function TutorResultsPage() {
  const [query, setQuery] = useState("");
  const { show } = useToast();

  const filtered = studentSubmissions.filter(
    (s) => s.studentName.toLowerCase().includes(query.toLowerCase()) || s.exam.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Student results</h1>
          <p className="text-body-md text-muted-text mt-1">All submissions across your exams.</p>
        </div>
        <Button variant="secondary" onClick={() => show("Results exported as CSV", "success")}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by student or exam..."
          className="w-full rounded-input border border-border-subtle pl-9 pr-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
        />
      </div>

      {filtered.length > 0 ? (
        <Table>
          <THead>
            <TH>Student</TH>
            <TH>Exam</TH>
            <TH>Score</TH>
            <TH>Date</TH>
            <TH>Status</TH>
          </THead>
          <tbody>
            {filtered.map((s) => (
              <TR key={s.id}>
                <TD>
                  <Link href={`/tutor/results/${s.id}`} className="text-heading-text font-medium hover:text-primary">
                    {s.studentName}
                  </Link>
                </TD>
                <TD>{s.exam}</TD>
                <TD>{s.score}/{s.total}</TD>
                <TD>{s.date}</TD>
                <TD><Badge tone={s.status === "pass" ? "success" : "error"} className="capitalize">{s.status}</Badge></TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState icon={Users} title="No results found" description="Try a different search term." />
      )}
    </div>
  );
}
