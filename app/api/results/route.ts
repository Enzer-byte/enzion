import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";

export async function GET(request: Request) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const examId = searchParams.get("examId") || undefined;

    const where: any =
      session.user.role === "STUDENT"
        ? { studentId: session.user.id }
        : session.user.role === "TUTOR"
          ? {
              exam: { tutorId: session.user.id },
            }
          : {};

    if (examId) {
      where.examId = examId;
    }

    const attempts = await prisma.examAttempt.findMany({
      where,
      include: {
        exam: {
          include: {
            course: { select: { id: true, code: true, title: true } },
            tutor: { select: { id: true, name: true } },
          },
        },
        student: { select: { id: true, name: true, email: true } },
      },
      orderBy: { submittedAt: "desc" },
    });

    return NextResponse.json({ results: attempts });
  } catch (error) {
    console.error("List results error:", error);
    return NextResponse.json({ error: "Unable to fetch results." }, { status: 500 });
  }
}
