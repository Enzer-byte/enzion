"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { Search, Download, Users, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { useToast } from "@/components/ui/Toast";

interface CourseItem {
  id: string;
  code: string;
  title: string;
}

interface ResultItem {
  id: string;
  examId: string;
  studentId: string;
  startedAt: string;
  submittedAt: string | null;
  durationSeconds?: number | null;
  score: number;
  totalQuestions: number;
  status: string;
  exam: {
    id: string;
    title: string;
    passingScore?: number;
    course?: {
      id: string;
      code: string;
      title: string;
    } | null;
  };
  student: {
    id: string;
    name: string;
    email: string;
  };
}

// STUDENT RESULTS SCREEN
export default function TutorResultsPage() {
  const [results, setResults] = useState<ResultItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const { show } = useToast();

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [resultsRes, coursesRes] = await Promise.all([
        fetch("/api/results"),
        fetch("/api/courses"),
      ]);

      if (resultsRes.ok) {
        const resultsData = await resultsRes.json();
        setResults(resultsData.results || []);
      } else {
        show("Failed to load results", "error");
      }

      if (coursesRes.ok) {
        const coursesData = await coursesRes.json();
        setCourses(coursesData.courses || []);
      }
    } catch (err) {
      console.error("Fetch results error:", err);
      show("Failed to load student results", "error");
    } finally {
      setIsLoading(false);
    }
  }, [show]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    return results.filter((r) => {
      const studentName = r.student?.name || "";
      const examTitle = r.exam?.title || "";
      const courseCode = r.exam?.course?.code || "";
      const courseId = r.exam?.course?.id || "";

      const q = query.toLowerCase();
      const matchesQuery =
        studentName.toLowerCase().includes(q) ||
        examTitle.toLowerCase().includes(q) ||
        courseCode.toLowerCase().includes(q);

      const matchesCourse =
        selectedCourse === "all" ||
        courseId === selectedCourse ||
        courseCode === selectedCourse;

      return matchesQuery && matchesCourse;
    });
  }, [results, query, selectedCourse]);

  function handleExportCSV() {
    if (filtered.length === 0) {
      show("No results to export", "info");
      return;
    }

    const headers = [
      "Student Name",
      "Student Email",
      "Exam",
      "Course Code",
      "Score",
      "Total",
      "Percentage",
      "Status",
      "Date",
    ];

    const rows = filtered.map((r) => {
      const total = r.totalQuestions || 0;
      const pct = total > 0 ? Math.round((r.score / total) * 100) : 0;
      const passingScore = r.exam?.passingScore ?? 50;
      const isPassed = r.status === "SUBMITTED" && r.score >= passingScore;
      const statusText =
        r.status === "SUBMITTED"
          ? isPassed
            ? "Pass"
            : "Fail"
          : r.status;
      const dateText = r.submittedAt
        ? new Date(r.submittedAt).toLocaleDateString("en-US")
        : r.startedAt
        ? new Date(r.startedAt).toLocaleDateString("en-US")
        : "—";

      return [
        `"${r.student?.name || ""}"`,
        `"${r.student?.email || ""}"`,
        `"${r.exam?.title || ""}"`,
        `"${r.exam?.course?.code || ""}"`,
        r.score,
        total,
        `${pct}%`,
        statusText,
        `"${dateText}"`,
      ].join(",");
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `student-results-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    show("Results exported as CSV", "success");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">
            Student results
          </h1>
          <p className="text-body-md text-muted-text mt-1">
            All submissions across your exams.
          </p>
        </div>
        <Button variant="secondary" onClick={handleExportCSV}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by student, exam, or course..."
            className="w-full rounded-input border border-border-subtle pl-9 pr-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
          />
        </div>

        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          aria-label="Filter by course"
          className="rounded-input border border-border-subtle px-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40"
        >
          <option value="all">All courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} — {c.title}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="min-h-[300px] flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
          <p className="text-body-md text-muted-text">Loading student submissions...</p>
        </div>
      ) : filtered.length > 0 ? (
        <Table>
          <THead>
            <TH>Student</TH>
            <TH>Exam</TH>
            <TH>Course</TH>
            <TH>Score</TH>
            <TH>Percentage</TH>
            <TH>Date</TH>
            <TH>Status</TH>
          </THead>
          <tbody>
            {filtered.map((r) => {
              const total = r.totalQuestions || 0;
              const pct = total > 0 ? Math.round((r.score / total) * 100) : 0;
              const passingScore = r.exam?.passingScore ?? 50;
              const isPassed = r.status === "SUBMITTED" && r.score >= passingScore;
              const dateStr = r.submittedAt
                ? new Date(r.submittedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : r.startedAt
                ? new Date(r.startedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "—";

              return (
                <TR key={r.id}>
                  <TD>
                    <Link
                      href={`/tutor/results/${r.id}`}
                      className="text-heading-text font-medium hover:text-primary hover:underline"
                    >
                      {r.student?.name || "Unknown"}
                    </Link>
                  </TD>
                  <TD>{r.exam?.title || "Untitled Exam"}</TD>
                  <TD>{r.exam?.course?.code || "—"}</TD>
                  <TD>
                    {r.score}/{total}
                  </TD>
                  <TD>{pct}%</TD>
                  <TD>{dateStr}</TD>
                  <TD>
                    {r.status === "SUBMITTED" ? (
                      <Badge
                        tone={isPassed ? "success" : "error"}
                        className="capitalize"
                      >
                        {isPassed ? "Pass" : "Fail"}
                      </Badge>
                    ) : (
                      <Badge
                        tone={r.status === "IN_PROGRESS" ? "warning" : "neutral"}
                        className="capitalize"
                      >
                        {r.status.toLowerCase().replace("_", " ")}
                      </Badge>
                    )}
                  </TD>
                </TR>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <EmptyState
          icon={Users}
          title="No results found"
          description={
            query || selectedCourse !== "all"
              ? "Try adjusting your search or course filter."
              : "No student submissions have been recorded yet."
          }
        />
      )}
    </div>
  );
}
