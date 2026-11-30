import Link from "next/link";
import { Calendar, Clock, ArrowRight, PlayCircle, Bell } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ProgressLineChart } from "@/components/charts/ProgressLineChart";
import {
  currentUser,
  courses,
  upcomingExams,
  recentResults,
  progressHistory,
  notifications,
} from "@/lib/constants/mock-data";

// 9. DASHBOARD HOME
export default function DashboardPage() {
  const continueCourse = courses.find((c) => c.enrolled);
  const firstName = currentUser.name.split(" ")[0];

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

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left / main column */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Continue learning */}
          {continueCourse && (
            <Card className="bg-primary text-white border-none">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-label-sm text-white/70 uppercase tracking-wide mb-1">Continue learning</p>
                  <h3 className="text-headline-sm">{continueCourse.title}</h3>
                  <p className="text-body-sm text-white/80 mt-1">{continueCourse.code} &middot; {continueCourse.tutor}</p>
                </div>
                <Link href={`/courses/${continueCourse.id}`}>
                  <Button variant="secondary" className="!bg-white !text-primary">
                    <PlayCircle className="h-4 w-4" /> Resume
                  </Button>
                </Link>
              </div>
              <ProgressBar value={continueCourse.progress} className="mt-5 [&>div>div]:bg-white [&>div]:bg-white/20" label="Course progress" />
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
              {upcomingExams.map((exam) => (
                <div key={exam.id} className="flex items-center justify-between p-4 rounded-md border border-border-subtle">
                  <div>
                    <p className="text-label-md text-heading-text">{exam.title}</p>
                    <p className="text-body-sm text-muted-text mt-0.5">{exam.course} &middot; {exam.questions} questions</p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-body-sm text-body-text flex items-center gap-1 justify-end">
                      <Calendar className="h-3.5 w-3.5" /> {exam.date}
                    </p>
                    <p className="text-body-sm text-muted-text flex items-center gap-1 justify-end mt-0.5">
                      <Clock className="h-3.5 w-3.5" /> {exam.duration} min
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Progress chart */}
          <Card>
            <h3 className="text-headline-sm text-heading-text mb-1">Performance summary</h3>
            <p className="text-body-sm text-muted-text mb-4">Your score trend over the last 5 tests</p>
            <ProgressLineChart data={progressHistory} />
          </Card>
        </div>

        {/* Right / sidebar column */}
        <div className="flex flex-col gap-6">
          {/* Recent results */}
          <Card>
            <h3 className="text-headline-sm text-heading-text mb-4">Recent results</h3>
            <div className="flex flex-col gap-3">
              {recentResults.map((r) => (
                <div key={r.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-label-md text-heading-text">{r.title}</p>
                    <p className="text-body-sm text-muted-text">{r.course} &middot; {r.date}</p>
                  </div>
                  <Badge tone={r.status === "pass" ? "success" : "error"}>
                    {r.score}/{r.total}
                  </Badge>
                </div>
              ))}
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
              {notifications.slice(0, 2).map((n) => (
                <div key={n.id} className="flex gap-2">
                  {n.unread && <span className="h-1.5 w-1.5 rounded-full bg-primary-container mt-2 shrink-0" />}
                  <div className={!n.unread ? "pl-3.5" : ""}>
                    <p className="text-body-sm text-heading-text">{n.title}</p>
                    <p className="text-body-sm text-muted-text">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/notifications" className="text-label-md text-primary hover:underline flex items-center gap-1 mt-4">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>

          {/* Calendar widget */}
          <Card>
            <h3 className="text-headline-sm text-heading-text mb-4">This week</h3>
            <div className="grid grid-cols-7 gap-1 text-center">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <span key={i} className="text-label-sm text-muted-text">{d}</span>
              ))}
              {[12, 13, 14, 15, 16, 17, 18].map((date) => (
                <div
                  key={date}
                  className={
                    date === 14
                      ? "h-8 w-8 flex items-center justify-center rounded-full bg-primary-container text-white text-label-md mx-auto"
                      : "h-8 w-8 flex items-center justify-center rounded-full text-body-sm text-body-text mx-auto"
                  }
                >
                  {date}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
