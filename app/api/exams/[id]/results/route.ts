import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const exam = await prisma.exam.findUnique({
      where: { id: params.id },
      include: {
        course: { select: { id: true, title: true, code: true } },
      },
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found." }, { status: 404 });
    }

    if (session.user.role === "STUDENT") {
      const attempt = await prisma.examAttempt.findFirst({
        where: {
          examId: exam.id,
          studentId: session.user.id,
        },
        orderBy: { submittedAt: "desc" },
        include: { student: { select: { id: true, name: true, email: true } } },
      });

      return NextResponse.json({ exam, attempts: attempt ? [attempt] : [] });
    }

    if (session.user.role === "TUTOR" && exam.tutorId !== session.user.id) {
      return NextResponse.json({ error: "You cannot view results for another tutor's exam." }, { status: 403 });
    }

    const attempts = await prisma.examAttempt.findMany({
      where: { examId: exam.id },
      include: { student: { select: { id: true, name: true, email: true } } },
      orderBy: { submittedAt: "desc" },
    });

    return NextResponse.json({ exam, attempts });
  } catch (error) {
    console.error("Fetch exam results error:", error);
    return NextResponse.json({ error: "Unable to load exam results." }, { status: 500 });
  }
}
