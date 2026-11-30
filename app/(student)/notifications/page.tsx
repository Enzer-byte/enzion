"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { clsx } from "clsx";

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

function formatRelativeTime(dateInput?: string | Date | null): string {
  if (!dateInput) return "Recently";
  const date = new Date(dateInput);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// NOTIFICATION CENTER (shared system screen)
export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    let isMounted = true;

    async function loadNotifications() {
      try {
        setIsLoading(true);
        const [coursesRes, resultsRes, examsRes] = await Promise.allSettled([
          fetch("/api/courses"),
          fetch("/api/results"),
          fetch("/api/exams"),
        ]);

        const items: NotificationItem[] = [];

        // 1. Notifications from exam results
        if (resultsRes.status === "fulfilled" && resultsRes.value.ok) {
          const resultsData = await resultsRes.value.json();
          const attempts = Array.isArray(resultsData.results) ? resultsData.results : [];

          for (const att of attempts.slice(0, 5)) {
            const courseName = att.exam?.course?.title || att.exam?.course?.code || "course";
            const isPassed = att.score >= 50;
            const submittedDate = att.submittedAt ? new Date(att.submittedAt) : new Date(att.startedAt);
            const isRecent = Date.now() - submittedDate.getTime() < 48 * 60 * 60 * 1000;

            items.push({
              id: `result-${att.id}`,
              title: isPassed ? `Passed: ${att.exam?.title || "Exam"}` : `Result: ${att.exam?.title || "Exam"}`,
              body: isPassed
                ? `Congratulations! You scored ${att.score}% in ${courseName}.`
                : `You scored ${att.score}% in ${courseName}. Keep practicing to improve.`,
              time: formatRelativeTime(att.submittedAt || att.startedAt),
              unread: isRecent,
            });
          }
        }

        // 2. Notifications from published exams
        if (examsRes.status === "fulfilled" && examsRes.value.ok) {
          const examsData = await examsRes.value.json();
          const exams = Array.isArray(examsData.exams) ? examsData.exams : [];

          for (const exam of exams.slice(0, 3)) {
            items.push({
              id: `exam-${exam.id}`,
              title: `New Exam: ${exam.title}`,
              body: `${exam.title} is now available for practice (${exam.questionCount || 0} questions).`,
              time: formatRelativeTime(exam.createdAt),
              unread: true,
            });
          }
        }

        // 3. Notifications from enrolled courses
        if (coursesRes.status === "fulfilled" && coursesRes.value.ok) {
          const coursesData = await coursesRes.value.json();
          const courses = Array.isArray(coursesData.courses) ? coursesData.courses : [];
          const enrolledCourses = courses.filter((c: { enrolled: boolean }) => c.enrolled);

          for (const course of enrolledCourses.slice(0, 2)) {
            items.push({
              id: `course-${course.id}`,
              title: `Enrolled in ${course.code}`,
              body: `You are enrolled in ${course.title} instructed by ${course.tutor}.`,
              time: formatRelativeTime(course.createdAt),
              unread: false,
            });
          }
        }

        if (isMounted) {
          setNotifications(items);
        }
      } catch (err) {
        console.error("Failed to load notifications:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadNotifications();

    return () => {
      isMounted = false;
    };
  }, []);

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Notifications</h1>
          <p className="text-body-md text-muted-text mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
          <p className="text-body-md text-muted-text">Loading notifications...</p>
        </div>
      ) : notifications.length > 0 ? (
        <div className="flex flex-col gap-2">
          {notifications.map((n) => (
            <Card key={n.id} className={clsx("flex gap-3", n.unread && "bg-primary-light/40 border-primary-container/20")}>
              {n.unread && <span className="h-2 w-2 rounded-full bg-primary-container mt-2 shrink-0" />}
              <div className={!n.unread ? "pl-5" : ""}>
                <p className="text-label-md text-heading-text">{n.title}</p>
                <p className="text-body-sm text-body-text mt-0.5">{n.body}</p>
                <p className="text-body-sm text-muted-text mt-1.5">{n.time}</p>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={Bell} title="No notifications" description="You'll see updates about exams and results here." />
      )}
    </div>
  );
}
