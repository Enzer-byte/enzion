"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, ArrowRight, PlayCircle, Bell, Loader2, BookOpen, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ProgressLineChart } from "@/components/charts/ProgressLineChart";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface CourseItem {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  tutor: string;
  enrolled: boolean;
  questionCount: number;
  duration: number;
  progress?: number;
}

interface ExamItem {
  id: string;
  title: string;
  course?: string;
  durationMinutes?: number;
  duration?: number;
  questionCount?: number;
  questions?: number;
  createdAt: string;
}

interface AttemptResult {
  id: string;
  score: number;
  totalQuestions: number;
  status: string;
  submittedAt: string | null;
  startedAt: string;
  durationSeconds?: number | null;
  exam: {
    id: string;
    title: string;
    durationMinutes?: number;
    passingScore?: number;
    course?: {
      id: string;
      title: string;
      code: string;
    };
  };
}

// 9. DASHBOARD HOME
export default function DashboardPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [results, setResults] = useState<AttemptResult[]>([]);
  const [upcomingExams, setUpcomingExams] = useState<ExamItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setIsLoading(true);
        const [meRes, coursesRes, resultsRes, examsRes] = await Promise.allSettled([
          fetch("/api/auth/me"),
          fetch("/api/courses"),
          fetch("/api/results"),
          fetch("/api/exams"),
        ]);

        if (meRes.status === "fulfilled" && meRes.value.ok) {
          const meData = await meRes.value.json();
          if (isMounted) {
            setUser(meData.user || {
              id: meData.id,
              name: meData.name,
              email: meData.email,
              role: meData.role,
            });
          }
        }

        if (coursesRes.status === "fulfilled" && coursesRes.value.ok) {
          const coursesData = await coursesRes.value.json();
          if (isMounted && Array.isArray(coursesData.courses)) {
            setCourses(coursesData.courses);
          }
        }

        if (resultsRes.status === "fulfilled" && resultsRes.value.ok) {
          const resultsData = await resultsRes.value.json();
          if (isMounted && Array.isArray(resultsData.results)) {
            setResults(resultsData.results);
          }
        }

        if (examsRes.status === "fulfilled" && examsRes.value.ok) {
          const examsData = await examsRes.value.json();
          if (isMounted && Array.isArray(examsData.exams)) {
            setUpcomingExams(examsData.exams);
          }
        }
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const firstName = user?.name ? user.name.split(" ")[0] : "Student";
  const enrolledCourses = courses.filter((c) => c.enrolled);
  const continueCourse = enrolledCourses[0] || null;

  // Live dynamic metrics calculations
  const completedAttempts = results.filter(
    (r) => r.status === "SUBMITTED" || r.status === "EXPIRED"
  );
  const totalCompleted = completedAttempts.length;
  const passedCount = completedAttempts.filter(
    (r) => r.score >= (r.exam.passingScore ?? 50)
  ).length;
  const avgScore =
    totalCompleted > 0
      ? Math.round(
          completedAttempts.reduce((sum, r) => sum + r.score, 0) / totalCompleted
        )
      : 0;

  // Study hours & course progress calculation
  const totalPracticeSeconds = completedAttempts.reduce((sum, r) => {
    if (r.durationSeconds) return sum + r.durationSeconds;
    const minutes = r.exam?.durationMinutes || 45;
    return sum + minutes * 60;
  }, 0);
  const studyHours = (totalPracticeSeconds / 3600).toFixed(1);

  const avgProgress =
    enrolledCourses.length > 0
      ? Math.round(
          enrolledCourses.reduce(
            (sum, c) => sum + (typeof c.progress === "number" ? c.progress : 50),
            0
          ) / enrolledCourses.length
        )
      : 0;

  // Progress history for chart (chronological last 5 tests)
  const progressHistory = [...completedAttempts]
    .reverse()
    .slice(-5)
    .map((r) => {
      const d = r.submittedAt ? new Date(r.submittedAt) : new Date(r.startedAt);
      return {
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: r.score,
      };
    });

  // Dynamic calendar dates for the current week
  const today = new Date();
  const currentDayOfWeek = today.getDay();
  const sunday = new Date(today);
  sunday.setDate(today.getDate() - currentDayOfWeek);

  const weekDays = [0, 1, 2, 3, 4, 5, 6].map((offset) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + offset);
    return {
      dayLabel: ["S", "M", "T", "W", "T", "F", "S"][offset],
      date: d.getDate(),
      isToday: d.toDateString() === today.toDateString(),
    };
  });

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">
          Welcome back, {firstName}
        </h1>
        <p className="text-body-md text-muted-text mt-1">
          Here&rsquo;s what&rsquo;s happening with your practice today.
        </p>
      </div>

      {/* Dynamic Live Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-body-sm text-muted-text">Exams completed</p>
          <p className="text-headline-md text-heading-text mt-1">{totalCompleted}</p>
          <p className="text-body-xs text-muted-text mt-1">Submitted attempts</p>
        </Card>
        <Card padding="md">
          <p className="text-body-sm text-muted-text">Passed exams</p>
          <p className="text-headline-md text-success mt-1">{passedCount}</p>
          <p className="text-body-xs text-muted-text mt-1">
            {totalCompleted > 0
              ? `${Math.round((passedCount / totalCompleted) * 100)}% pass rate`
              : "0% pass rate"}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-body-sm text-muted-text">Average score</p>
          <p className="text-headline-md text-primary mt-1">{avgScore}%</p>
          <p className="text-body-xs text-muted-text mt-1">All practice attempts</p>
        </Card>
        <Card padding="md">
          <p className="text-body-sm text-muted-text">Study progress</p>
          <p className="text-headline-md text-heading-text mt-1">{avgProgress}%</p>
          <p className="text-body-xs text-muted-text mt-1">{studyHours} hrs practice time</p>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Browse courses", href: "/courses" },
          { label: "View results", href: "/results" },
          { label: "My profile", href: "/profile" },
          { label: "Notifications", href: "/notifications" },
        ].map((a) => (
          <Link key={a.href} href={a.href}>
            <Card hoverable padding="sm" className="text-center">
              <span className="text-label-md text-body-text">{a.label}</span>
            </Card>
          </Link>
        ))}
      </div>

      {isLoading ? (
        <div className="min-h-[30vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
          <p className="text-body-md text-muted-text">Loading your dashboard...</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left / main column */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Continue learning */}
            {continueCourse ? (
              <Card className="bg-primary text-white border-none">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-label-sm text-white/70 uppercase tracking-wide mb-1">Continue learning</p>
                    <h3 className="text-headline-sm">{continueCourse.title}</h3>
                    <p className="text-body-sm text-white/80 mt-1">
                      {continueCourse.code} &middot; {continueCourse.tutor}
                    </p>
                  </div>
                  <Link href={`/courses/${continueCourse.id}`}>
                    <Button variant="secondary" className="!bg-white !text-primary">
                      <PlayCircle className="h-4 w-4" /> Resume
                    </Button>
                  </Link>
                </div>
                <ProgressBar
                  value={continueCourse.progress ?? 50}
                  className="mt-5 [&>div>div]:bg-white [&>div]:bg-white/20"
                  label="Course progress"
                />
              </Card>
            ) : (
              <Card className="border border-dashed border-border-subtle p-6 text-center">
                <BookOpen className="h-8 w-8 text-muted-text mx-auto mb-2" />
                <h3 className="text-headline-sm text-heading-text">No enrolled courses yet</h3>
                <p className="text-body-sm text-muted-text mt-1 max-w-sm mx-auto">
                  Browse available CBT courses to enroll and begin your preparation.
                </p>
                <Link href="/courses" className="inline-block mt-4">
                  <Button variant="primary">Browse courses</Button>
                </Link>
              </Card>
            )}

            {/* Enrolled Courses List */}
            {enrolledCourses.length > 0 && (
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-headline-sm text-heading-text">My Enrolled Courses</h3>
                  <Link href="/courses" className="text-label-md text-primary hover:underline flex items-center gap-1">
                    All courses <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="flex flex-col gap-3">
                  {enrolledCourses.map((c) => (
                    <Link key={c.id} href={`/courses/${c.id}`}>
                      <div className="flex items-center justify-between p-3 rounded-md border border-border-subtle hover:bg-surface-container-low transition-colors">
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge tone="primary">{c.code}</Badge>
                            <span className="text-label-md text-heading-text">{c.title}</span>
                          </div>
                          <p className="text-body-sm text-muted-text mt-1">{c.tutor} &middot; {c.questionCount} questions</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-text shrink-0 ml-2" />
                      </div>
                    </Link>
                  ))}
                </div>
              </Card>
            )}

            {/* Upcoming exams */}
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-headline-sm text-heading-text">Upcoming exams</h3>
                <Link href="/courses" className="text-label-md text-primary hover:underline flex items-center gap-1">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="flex flex-col gap-3">
                {upcomingExams.length > 0 ? (
                  upcomingExams.slice(0, 4).map((exam) => {
                    const dateStr = exam.createdAt
                      ? new Date(exam.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      : "Open";
                    const durationMins = exam.durationMinutes || exam.duration || 45;
                    const qCount = exam.questionCount ?? exam.questions ?? 0;

                    return (
                      <div key={exam.id} className="flex items-center justify-between p-4 rounded-md border border-border-subtle">
                        <div>
                          <p className="text-label-md text-heading-text">{exam.title}</p>
                          <p className="text-body-sm text-muted-text mt-0.5">
                            {exam.course || "CBT Practice"} &middot; {qCount} questions
                          </p>
                        </div>
                        <div className="text-right shrink-0 ml-4">
                          <p className="text-body-sm text-body-text flex items-center gap-1 justify-end">
                            <Calendar className="h-3.5 w-3.5" /> {dateStr}
                          </p>
                          <p className="text-body-sm text-muted-text flex items-center gap-1 justify-end mt-0.5">
                            <Clock className="h-3.5 w-3.5" /> {durationMins} min
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-body-sm text-muted-text py-4 text-center">
                    No upcoming exams scheduled at this time.
                  </p>
                )}
              </div>
            </Card>

            {/* Progress chart */}
            <Card>
              <h3 className="text-headline-sm text-heading-text mb-1">Performance summary</h3>
              <p className="text-body-sm text-muted-text mb-4">
                {progressHistory.length > 0
                  ? "Your score trend over your recent practice tests"
                  : "Complete tests to visualize your score progression"}
              </p>
              {progressHistory.length > 0 ? (
                <ProgressLineChart data={progressHistory} />
              ) : (
                <div className="h-44 flex items-center justify-center border border-dashed border-border-subtle rounded-md">
                  <p className="text-body-sm text-muted-text">No practice test scores recorded yet.</p>
                </div>
              )}
            </Card>
          </div>

          {/* Right / sidebar column */}
          <div className="flex flex-col gap-6">
            {/* Recent results */}
            <Card>
              <h3 className="text-headline-sm text-heading-text mb-4">Recent results</h3>
              <div className="flex flex-col gap-3">
                {completedAttempts.length > 0 ? (
                  completedAttempts.slice(0, 4).map((r) => {
                    const dateStr = r.submittedAt
                      ? new Date(r.submittedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      : new Date(r.startedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        });
                    const courseCode = r.exam.course?.code || r.exam.course?.title || "CBT";
                    const isPassed = r.score >= (r.exam.passingScore ?? 50);

                    return (
                      <div key={r.id} className="flex items-center justify-between">
                        <div>
                          <Link href={`/results/${r.id}`} className="hover:underline">
                            <p className="text-label-md text-heading-text">{r.exam.title}</p>
                          </Link>
                          <p className="text-body-sm text-muted-text">
                            {courseCode} &middot; {dateStr}
                          </p>
                        </div>
                        <Badge tone={r.status === "EXPIRED" ? "error" : isPassed ? "success" : "error"}>
                          {r.status === "EXPIRED" ? "Expired" : `${r.score}%`}
                        </Badge>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-body-sm text-muted-text py-2">No exam results recorded yet.</p>
                )}
              </div>
              <Link href="/results" className="text-label-md text-primary hover:underline flex items-center gap-1 mt-4">
                View all results <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>

            {/* Notifications preview */}
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-headline-sm text-heading-text">Notifications</h3>
                <Bell className="h-4 w-4 text-muted-text" />
              </div>
              <div className="flex flex-col gap-4">
                {completedAttempts.length > 0 || enrolledCourses.length > 0 ? (
                  <>
                    {completedAttempts.slice(0, 1).map((att) => (
                      <div key={att.id} className="flex gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary-container mt-2 shrink-0" />
                        <div>
                          <p className="text-body-sm text-heading-text">
                            Result: {att.exam.title} ({att.score}%)
                          </p>
                          <p className="text-body-sm text-muted-text">
                            {att.score >= (att.exam.passingScore ?? 50) ? "Passed" : "Needs review"}
                          </p>
                        </div>
                      </div>
                    ))}
                    {enrolledCourses.slice(0, 1).map((crs) => (
                      <div key={crs.id} className="flex gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary-container mt-2 shrink-0" />
                        <div>
                          <p className="text-body-sm text-heading-text">Enrolled in {crs.code}</p>
                          <p className="text-body-sm text-muted-text">{crs.title}</p>
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <p className="text-body-sm text-muted-text">You are all caught up.</p>
                )}
              </div>
              <Link href="/notifications" className="text-label-md text-primary hover:underline flex items-center gap-1 mt-4">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>

            {/* Calendar widget */}
            <Card>
              <h3 className="text-headline-sm text-heading-text mb-4">This week</h3>
              <div className="grid grid-cols-7 gap-1 text-center">
                {weekDays.map((d, i) => (
                  <span key={i} className="text-label-sm text-muted-text">
                    {d.dayLabel}
                  </span>
                ))}
                {weekDays.map((d, i) => (
                  <div
                    key={i}
                    className={
                      d.isToday
                        ? "h-8 w-8 flex items-center justify-center rounded-full bg-primary-container text-white text-label-md mx-auto"
                        : "h-8 w-8 flex items-center justify-center rounded-full text-body-sm text-body-text mx-auto"
                    }
                  >
                    {d.date}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
