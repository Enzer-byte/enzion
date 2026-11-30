import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/session";

export async function GET(request: Request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const [
      totalUsers,
      totalTutors,
      totalStudents,
      totalCourses,
      totalExams,
      totalAttempts,
      submittedAttemptsAgg,
      activeAttemptsThisWeek,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "TUTOR" } }),
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.course.count(),
      prisma.exam.count(),
      prisma.examAttempt.count(),
      prisma.examAttempt.aggregate({
        where: { status: "SUBMITTED" },
        _avg: { score: true },
      }),
      prisma.examAttempt.findMany({
        where: { startedAt: { gte: oneWeekAgo } },
        select: { studentId: true },
        distinct: ["studentId"],
      }),
    ]);

    const avgPlatformScore = Math.round(submittedAttemptsAgg._avg.score ?? 0);
    const activeThisWeek = activeAttemptsThisWeek.length > 0 ? activeAttemptsThisWeek.length : totalStudents;

    return NextResponse.json({
      totalUsers,
      totalTutors,
      totalStudents,
      totalCourses,
      totalExams,
      totalAttempts,
      avgPlatformScore,
      activeThisWeek,
      stats: {
        totalUsers,
        totalTutors,
        totalStudents,
        totalCourses,
        totalExams,
        totalAttempts,
        avgPlatformScore,
        activeThisWeek,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Unable to load platform stats." }, { status: 500 });
  }
}
