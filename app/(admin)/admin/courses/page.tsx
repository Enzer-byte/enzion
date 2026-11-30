"use client";

import { useEffect, useState } from "react";
import { Search, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";

type CourseItem = {
  id: string;
  code: string;
  title: string;
  tutor: string;
  studentCount?: number;
  enrollmentCount?: number;
  examCount?: number;
  status?: string;
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    async function loadCourses() {
      try {
        const res = await fetch("/api/courses");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.courses)) {
            setCourses(data.courses);
          }
        }
      } catch (err) {
        console.error("Failed to load courses:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadCourses();
  }, []);

  const filtered = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.code.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Manage courses</h1>
        <p className="text-body-md text-muted-text mt-1">
          {isLoading ? "Loading courses..." : "All courses across every tutor."}
        </p>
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
            {filtered.map((c) => {
              const students = c.studentCount ?? c.enrollmentCount ?? 0;
              const exams = c.examCount ?? 0;
              const status = c.status || "active";
              return (
                <TR key={c.id}>
                  <TD>
                    <p className="text-heading-text font-medium">{c.title}</p>
                    <p className="text-body-sm text-muted-text">{c.code}</p>
                  </TD>
                  <TD>{c.tutor}</TD>
                  <TD>{students}</TD>
                  <TD>{exams}</TD>
                  <TD>
                    <Badge tone={status === "active" ? "success" : "neutral"} className="capitalize">
                      {status}
                    </Badge>
                  </TD>
                </TR>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <EmptyState
          icon={BookOpen}
          title={isLoading ? "Loading courses..." : "No courses found"}
          description={isLoading ? "Please wait while we fetch courses." : "Try a different search term."}
        />
      )}
    </div>
  );
}
