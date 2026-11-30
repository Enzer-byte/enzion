import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot publish exams." }, { status: 403 });
  }

  try {
    const exam = await prisma.exam.findUnique({ where: { id: params.id } });
    if (!exam) {
      return NextResponse.json({ error: "Exam not found." }, { status: 404 });
    }

    if (session.user.role === "TUTOR" && exam.tutorId !== session.user.id) {
      return NextResponse.json({ error: "You cannot publish another tutor's exam." }, { status: 403 });
    }

    const updatedExam = await prisma.exam.update({
      where: { id: params.id },
      data: { status: "PUBLISHED" },
    });

    return NextResponse.json({ exam: updatedExam });
  } catch (error) {
    console.error("Publish exam error:", error);
    return NextResponse.json({ error: "Unable to publish exam." }, { status: 500 });
  }
}
