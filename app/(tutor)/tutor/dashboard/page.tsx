"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Users,
  BookOpen,
  FileQuestion,
  TrendingUp,
  ArrowRight,
  Plus,
  Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";

interface CourseItem {
  id: string;
  code: string;
  title: string;
  status: string;
  studentCount?: number;
  enrollmentCount?: number;
  examCount?: number;
}

interface ExamItem {
  id: string;
  title: string;
  course: string;
  status: string;
  submissions: number;
  avgScore: number;
}

interface SubmissionItem {
  id: string;
  score: number;
  totalQuestions: number;
  status: string;
  exam: {
    title: string;
    passingScore?: number;
  };
  student: {
    name: string;
  };
}

interface UserProfile {
  name: string;
  email: string;
  role: string;
}

// T1. TUTOR DASHBOARD OVERVIEW
export default function TutorDashboardPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [userRes, coursesRes, examsRes, resultsRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/courses"),
        fetch("/api/exams"),
        fetch("/api/results"),
      ]);

      if (userRes.ok) {
        const userData = await userRes.json();
        setUser(userData.user || userData);
      } else {
        // Fallback to /api/auth/session
        const sessionRes = await fetch("/api/auth/session");
        if (sessionRes.ok) {
          const sessionData = await sessionRes.json();
          if (sessionData.user) setUser(sessionData.user);
        }
      }

      if (coursesRes.ok) {
        const coursesData = await coursesRes.json();
        setCourses(coursesData.courses || []);
      }

      if (examsRes.ok) {
        const examsData = await examsRes.json();
        setExams(examsData.exams || []);
      }

      if (resultsRes.ok) {
        const resultsData = await resultsRes.json();
        setSubmissions(resultsData.results || []);
      }
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-body-md text-muted-text">Loading dashboard overview...</p>
      </div>
    );
  }

  const tutorName = user?.name || "Tutor";
  const firstName = tutorName.split(" ")[0];

  const activeCoursesCount = courses.filter((c) => c.status === "active").length;
  const publishedExamsCount = exams.filter((e) => e.status === "published").length;
  const totalSubmissionsCount = submissions.length;

  const submittedAttempts = submissions.filter(
    (s) => s.status === "SUBMITTED" || s.score != null
  );
  const avgScore =
    submittedAttempts.length > 0
      ? Math.round(
          submittedAttempts.reduce((acc, r) => acc + Number(r.score ?? 0), 0) / submittedAttempts.length
        )
      : exams.filter((e) => e.submissions > 0).length > 0
      ? Math.round(
          exams
            .filter((e) => e.submissions > 0)
            .reduce((a, e) => a + e.avgScore, 0) /
            exams.filter((e) => e.submissions > 0).length
        )
      : 0;

  const stats = [
    {
      label: "Active courses",
      value: activeCoursesCount,
      icon: BookOpen,
    },
    {
      label: "Published exams",
      value: publishedExamsCount,
      icon: FileQuestion,
    },
    {
      label: "Total student submissions",
      value: totalSubmissionsCount,
      icon: Users,
    },
    {
      label: "Average score",
      value: `${avgScore}%`,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">
            Welcome, {firstName}
          </h1>
          <p className="text-body-md text-muted-text mt-1">
            Here&rsquo;s an overview of your courses and students.
          </p>
        </div>
        <Link href="/tutor/exams/new">
          <Button>
            <Plus className="h-4 w-4" /> Create exam
          </Button>
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <s.icon className="h-5 w-5 text-primary mb-2" />
            <p className="text-headline-md text-heading-text">{s.value}</p>
            <p className="text-body-sm text-muted-text">{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-headline-sm text-heading-text">Your courses</h3>
            <Link
              href="/tutor/courses"
              className="text-label-md text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {courses.length > 0 ? (
            <div className="flex flex-col gap-3">
              {courses.slice(0, 4).map((c) => (
                <div key={c.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-label-md text-heading-text">{c.title}</p>
                    <p className="text-body-sm text-muted-text">
                      {c.studentCount ?? c.enrollmentCount ?? 0} students &middot;{" "}
                      {c.examCount ?? 0} exams
                    </p>
                  </div>
                  <Badge
                    tone={c.status === "active" ? "success" : "neutral"}
                    className="capitalize"
                  >
                    {c.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-body-sm text-muted-text py-4 text-center">
              No courses created yet.
            </p>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-headline-sm text-heading-text">
              Recent submissions
            </h3>
            <Link
              href="/tutor/results"
              className="text-label-md text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {submissions.length > 0 ? (
            <div className="flex flex-col gap-3">
              {submissions.slice(0, 4).map((s) => {
                const total = s.totalQuestions || 1;
                const passing = s.exam.passingScore ?? 50;
                const isPassed = s.status === "SUBMITTED" && s.score >= passing;

                return (
                  <Link
                    key={s.id}
                    href={`/tutor/results/${s.id}`}
                    className="flex items-center justify-between p-1.5 -mx-1.5 rounded-md hover:bg-neutral-subtle/50 transition-colors"
                  >
                    <div>
                      <p className="text-label-md text-heading-text">
                        {s.student.name}
                      </p>
                      <p className="text-body-sm text-muted-text">
                        {s.exam.title}
                      </p>
                    </div>
                    <Badge tone={isPassed ? "success" : "error"}>
                      {s.score}/{s.totalQuestions}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="text-body-sm text-muted-text py-4 text-center">
              No submissions recorded yet.
            </p>
          )}
        </Card>
      </div>

      <Card padding="none">
        <div className="p-6 pb-0 flex items-center justify-between">
          <h3 className="text-headline-sm text-heading-text">Exam performance</h3>
        </div>
        <div className="p-6">
          {exams.length > 0 ? (
            <Table>
              <THead>
                <TH>Exam</TH>
                <TH>Course</TH>
                <TH>Status</TH>
                <TH>Submissions</TH>
                <TH>Avg. score</TH>
              </THead>
              <tbody>
                {exams.map((e) => (
                  <TR key={e.id}>
                    <TD className="font-medium text-heading-text">{e.title}</TD>
                    <TD>{e.course}</TD>
                    <TD>
                      <Badge
                        tone={e.status === "published" ? "success" : "neutral"}
                        className="capitalize"
                      >
                        {e.status}
                      </Badge>
                    </TD>
                    <TD>{e.submissions}</TD>
                    <TD>{e.submissions > 0 ? `${e.avgScore}%` : "—"}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          ) : (
            <p className="text-body-sm text-muted-text py-4 text-center">
              No exams found.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
