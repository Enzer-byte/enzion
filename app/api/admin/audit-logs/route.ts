import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/session";

export async function GET(request: Request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const [recentUsers, recentCourses, recentExams, recentAttempts] = await Promise.all([
      prisma.user.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, role: true, createdAt: true },
      }),
      prisma.course.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { tutor: { select: { name: true } } },
      }),
      prisma.exam.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { tutor: { select: { name: true } } },
      }),
      prisma.examAttempt.findMany({
        take: 10,
        orderBy: { startedAt: "desc" },
        include: {
          student: { select: { name: true } },
          exam: { select: { title: true } },
        },
      }),
    ]);

    type AuditLogItem = {
      id: string;
      actor: string;
      action: string;
      target: string;
      time: string;
      timestamp: number;
    };

    const logs: AuditLogItem[] = [];

    for (const u of recentUsers) {
      logs.push({
        id: `user-${u.id}`,
        actor: u.name,
        action: "Registered account",
        target: `Role: ${u.role}`,
        time: new Date(u.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }) + " · " + new Date(u.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        timestamp: new Date(u.createdAt).getTime(),
      });
    }

    for (const c of recentCourses) {
      logs.push({
        id: `course-${c.id}`,
        actor: c.tutor.name,
        action: "Created course",
        target: `${c.code} — ${c.title}`,
        time: new Date(c.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }) + " · " + new Date(c.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        timestamp: new Date(c.createdAt).getTime(),
      });
    }

    for (const e of recentExams) {
      logs.push({
        id: `exam-${e.id}`,
        actor: e.tutor.name,
        action: e.status === "PUBLISHED" ? "Published exam" : "Drafted exam",
        target: e.title,
        time: new Date(e.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }) + " · " + new Date(e.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        timestamp: new Date(e.createdAt).getTime(),
      });
    }

    for (const a of recentAttempts) {
      const ts = a.submittedAt || a.startedAt;
      logs.push({
        id: `attempt-${a.id}`,
        actor: a.student.name,
        action: a.status === "SUBMITTED" ? "Completed exam" : "Started exam",
        target: `${a.exam.title} (${a.status === "SUBMITTED" ? `Score: ${a.score}%` : "In progress"})`,
        time: new Date(ts).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }) + " · " + new Date(ts).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        timestamp: new Date(ts).getTime(),
      });
    }

    logs.sort((a, b) => b.timestamp - a.timestamp);

    return NextResponse.json({ logs: logs.slice(0, 20) });
  } catch (error) {
    console.error("Admin audit logs error:", error);
    return NextResponse.json({ error: "Failed to load audit logs." }, { status: 500 });
  }
}
