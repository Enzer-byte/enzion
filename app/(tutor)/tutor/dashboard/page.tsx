import Link from "next/link";
import { Users, BookOpen, FileQuestion, TrendingUp, ArrowRight, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { tutorUser, tutorCourses, tutorExams, studentSubmissions } from "@/lib/constants/tutor-mock-data";

// T1. TUTOR DASHBOARD OVERVIEW
export default function TutorDashboardPage() {
  const totalStudents = tutorCourses.reduce((a, c) => a + c.studentCount, 0);
  const totalExams = tutorExams.length;
  const avgScore = Math.round(tutorExams.filter((e) => e.submissions > 0).reduce((a, e) => a + e.avgScore, 0) / tutorExams.filter((e) => e.submissions > 0).length);

  const stats = [
    { label: "Total students", value: totalStudents, icon: Users },
    { label: "Active courses", value: tutorCourses.filter((c) => c.status === "active").length, icon: BookOpen },
    { label: "Published exams", value: totalExams, icon: FileQuestion },
    { label: "Average score", value: `${avgScore}%`, icon: TrendingUp },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">
            Welcome, {tutorUser.name.split(" ")[0]}
          </h1>
          <p className="text-body-md text-muted-text mt-1">Here&rsquo;s an overview of your courses and students.</p>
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
            <Link href="/tutor/courses" className="text-label-md text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {tutorCourses.map((c) => (
              <div key={c.id} className="flex items-center justify-between">
                <div>
                  <p className="text-label-md text-heading-text">{c.title}</p>
                  <p className="text-body-sm text-muted-text">{c.studentCount} students &middot; {c.examCount} exams</p>
                </div>
                <Badge tone={c.status === "active" ? "success" : "neutral"} className="capitalize">
                  {c.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-headline-sm text-heading-text">Recent submissions</h3>
            <Link href="/tutor/results" className="text-label-md text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {studentSubmissions.slice(0, 4).map((s) => (
              <div key={s.id} className="flex items-center justify-between">
                <div>
                  <p className="text-label-md text-heading-text">{s.studentName}</p>
                  <p className="text-body-sm text-muted-text">{s.exam}</p>
                </div>
                <Badge tone={s.status === "pass" ? "success" : "error"}>{s.score}/{s.total}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card padding="none">
        <div className="p-6 pb-0 flex items-center justify-between">
          <h3 className="text-headline-sm text-heading-text">Exam performance</h3>
        </div>
        <div className="p-6">
          <Table>
            <THead>
              <TH>Exam</TH>
              <TH>Course</TH>
              <TH>Status</TH>
              <TH>Submissions</TH>
              <TH>Avg. score</TH>
            </THead>
            <tbody>
              {tutorExams.map((e) => (
                <TR key={e.id}>
                  <TD className="font-medium text-heading-text">{e.title}</TD>
                  <TD>{e.course}</TD>
                  <TD>
                    <Badge tone={e.status === "published" ? "success" : "neutral"} className="capitalize">{e.status}</Badge>
                  </TD>
                  <TD>{e.submissions}</TD>
                  <TD>{e.submissions > 0 ? `${e.avgScore}%` : "—"}</TD>
                </TR>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
