"use client";

import { useState } from "react";
import { Search, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { adminCourses } from "@/lib/constants/admin-mock-data";

// A4. MANAGE COURSES SCREEN
export default function AdminCoursesPage() {
  const [query, setQuery] = useState("");
  const filtered = adminCourses.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()) || c.code.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Manage courses</h1>
        <p className="text-body-md text-muted-text mt-1">All courses across every tutor.</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses..."
          className="w-full rounded-input border border-border-subtle pl-9 pr-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
        />
      </div>

      {filtered.length > 0 ? (
        <Table>
          <THead>
            <TH>Course</TH>
            <TH>Tutor</TH>
            <TH>Students</TH>
            <TH>Exams</TH>
            <TH>Status</TH>
          </THead>
          <tbody>
            {filtered.map((c) => (
              <TR key={c.id}>
                <TD>
                  <p className="text-heading-text font-medium">{c.title}</p>
                  <p className="text-body-sm text-muted-text">{c.code}</p>
                </TD>
                <TD>{c.tutor}</TD>
                <TD>{c.students}</TD>
                <TD>{c.exams}</TD>
                <TD><Badge tone={c.status === "active" ? "success" : "neutral"} className="capitalize">{c.status}</Badge></TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState icon={BookOpen} title="No courses found" description="Try a different search term." />
      )}
    </div>
  );
}
