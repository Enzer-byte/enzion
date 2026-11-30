import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: params.id },
      include: {
        exam: {
          include: {
            course: { select: { id: true, code: true, title: true } },
            tutor: { select: { id: true, name: true } },
          },
        },
        student: { select: { id: true, name: true, email: true, role: true } },
      },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Result not found." }, { status: 404 });
    }

    if (session.user.role === "STUDENT" && attempt.studentId !== session.user.id) {
      return NextResponse.json({ error: "You cannot access another student's result." }, { status: 403 });
    }

    if (session.user.role === "TUTOR" && attempt.exam.tutorId !== session.user.id) {
      return NextResponse.json({ error: "This exam result is not available to you." }, { status: 403 });
    }

    const passed = attempt.status !== "EXPIRED" && attempt.score >= attempt.exam.passingScore;
    const durationMinutes = attempt.durationSeconds ? Math.ceil(attempt.durationSeconds / 60) : 0;
    const dateFormatted = attempt.submittedAt
      ? new Date(attempt.submittedAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : new Date(attempt.startedAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });

    const result = {
      id: attempt.id,
      examId: attempt.examId,
      examTitle: attempt.exam.title,
      course: attempt.exam.course.title || attempt.exam.course.code,
      score: attempt.score,
      total: attempt.totalQuestions,
      status: attempt.status === "EXPIRED" ? "expired" : passed ? "pass" : "fail",
      timeTaken: `${durationMinutes} min`,
      date: dateFormatted,
      responses: attempt.responses,
    };

    return NextResponse.json({ result, attempt });
  } catch (error) {
    console.error("Get result by ID error:", error);
    return NextResponse.json({ error: "Unable to load result." }, { status: 500 });
  }
}
