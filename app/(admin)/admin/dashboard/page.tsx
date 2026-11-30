import Link from "next/link";
import { Users, GraduationCap, BookOpen, ClipboardList, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressLineChart } from "@/components/charts/ProgressLineChart";
import { adminUser, platformStats, adminTutors, auditLogs, platformGrowth } from "@/lib/constants/admin-mock-data";

// A1. ADMINISTRATOR OVERVIEW
export default function AdminDashboardPage() {
  const stats = [
    { label: "Total students", value: platformStats.totalStudents, icon: Users },
    { label: "Total tutors", value: platformStats.totalTutors, icon: GraduationCap },
    { label: "Active courses", value: platformStats.totalCourses, icon: BookOpen },
    { label: "Published exams", value: platformStats.totalExams, icon: ClipboardList },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">
          Welcome, {adminUser.name.split(" ")[0]}
        </h1>
        <p className="text-body-md text-muted-text mt-1">Here&rsquo;s what&rsquo;s happening across Enzion.</p>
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
          <h3 className="text-headline-sm text-heading-text mb-1">Platform growth</h3>
          <p className="text-body-sm text-muted-text mb-4">Total students over the last 6 months</p>
          <ProgressLineChart data={platformGrowth.map((p) => ({ date: p.date, score: p.students }))} />
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-headline-sm text-heading-text">Pending tutor approvals</h3>
            <Link href="/admin/tutors" className="text-label-md text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {adminTutors.filter((t) => t.status === "pending").length > 0 ? (
              adminTutors
                .filter((t) => t.status === "pending")
                .map((t) => (
                  <div key={t.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-label-md text-heading-text">{t.name}</p>
                      <p className="text-body-sm text-muted-text">{t.email}</p>
                    </div>
                    <Badge tone="warning">Pending</Badge>
                  </div>
                ))
            ) : (
              <p className="text-body-sm text-muted-text">No pending approvals right now.</p>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-headline-sm text-heading-text">Recent activity</h3>
          <Link href="/admin/audit-logs" className="text-label-md text-primary hover:underline flex items-center gap-1">
            View audit logs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="flex flex-col gap-3">
          {auditLogs.slice(0, 4).map((l) => (
            <div key={l.id} className="flex items-center justify-between flex-wrap gap-1">
              <p className="text-body-sm text-body-text">
                <span className="text-heading-text font-medium">{l.actor}</span> {l.action.toLowerCase()} — {l.target}
              </p>
              <p className="text-body-sm text-muted-text">{l.time}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
