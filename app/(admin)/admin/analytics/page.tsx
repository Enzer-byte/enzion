import { TrendingUp, Users, Award, Download } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressLineChart } from "@/components/charts/ProgressLineChart";
import { platformGrowth, platformStats, adminCourses } from "@/lib/constants/admin-mock-data";

// A6. SYSTEM ANALYTICS SCREEN
export default function AdminAnalyticsPage() {
  const topCourse = [...adminCourses].sort((a, b) => b.students - a.students)[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">System analytics</h1>
          <p className="text-body-md text-muted-text mt-1">Platform-wide performance and engagement.</p>
        </div>
        <Button variant="secondary">
          <Download className="h-4 w-4" /> Export report
        </Button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <Users className="h-5 w-5 text-primary mb-2" />
          <p className="text-headline-md text-heading-text">{platformStats.activeThisWeek}</p>
          <p className="text-body-sm text-muted-text">Active students this week</p>
        </Card>
        <Card>
          <TrendingUp className="h-5 w-5 text-primary mb-2" />
          <p className="text-headline-md text-heading-text">
            {Math.round(((platformGrowth.at(-1)!.students - platformGrowth.at(-2)!.students) / platformGrowth.at(-2)!.students) * 100)}%
          </p>
          <p className="text-body-sm text-muted-text">Growth this month</p>
        </Card>
        <Card>
          <Award className="h-5 w-5 text-primary mb-2" />
          <p className="text-headline-md text-heading-text">{topCourse.title}</p>
          <p className="text-body-sm text-muted-text">Most enrolled course</p>
        </Card>
      </div>

      <Card>
        <h3 className="text-headline-sm text-heading-text mb-1">Platform growth</h3>
        <p className="text-body-sm text-muted-text mb-4">Total registered students, last 6 months</p>
        <ProgressLineChart data={platformGrowth.map((p) => ({ date: p.date, score: p.students }))} />
      </Card>

      <Card>
        <h3 className="text-headline-sm text-heading-text mb-4">Enrollment by course</h3>
        <div className="flex flex-col gap-4">
          {adminCourses.map((c) => {
            const pct = Math.round((c.students / platformStats.totalStudents) * 100);
            return (
              <div key={c.id}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-body-sm text-body-text">{c.title}</span>
                  <span className="text-label-md text-heading-text">{c.students} students</span>
                </div>
                <div className="h-2 w-full rounded-full bg-primary-light overflow-hidden">
                  <div className="h-full rounded-full bg-primary-container" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
