import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";
import { toStudentSafeExam } from "@/lib/assessment";

export async function GET(request: Request) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get("courseId") || undefined;
  const status = searchParams.get("status") || undefined;

  const where: any = {};
  if (courseId) where.courseId = courseId;
  if (status) where.status = status;

  if (session.user.role === "TUTOR") {
    where.tutorId = session.user.id;
  }

  if (session.user.role === "STUDENT") {
    where.status = "PUBLISHED";
  }

  const exams = await prisma.exam.findMany({
    where,
    include: {
      course: { select: { id: true, code: true, title: true } },
      tutor: { select: { id: true, name: true } },
      attempts: { select: { score: true, status: true } },
      examQuestions: {
        include: { question: true },
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const isStudent = session.user.role === "STUDENT";
  const projectedExams = exams.map((exam) => {
    const submittedAttempts = exam.attempts.filter((a) => a.status === "SUBMITTED");
    const submissions = submittedAttempts.length;
    const avgScore = submissions > 0
      ? Math.round(submittedAttempts.reduce((sum, a) => sum + a.score, 0) / submissions)
      : 0;

    const formatted = {
      ...exam,
      course: exam.course?.code ?? "",
      duration: exam.durationMinutes,
      questionCount: exam.examQuestions.length,
      submissions,
      avgScore,
      status: exam.status.toLowerCase(),
    };

    return isStudent ? toStudentSafeExam(formatted, true) : formatted;
  });

  return NextResponse.json({ exams: projectedExams });
}

export async function POST(request: Request) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot create exams." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const title = String(body?.title ?? "").trim();
    const courseId = String(body?.courseId ?? "").trim();
    const durationMinutes = Number(body?.durationMinutes ?? 45);
    const passingScore = Number(body?.passingScore ?? body?.passPercentage ?? 50);
    const questionIds = Array.isArray(body?.questionIds) ? body.questionIds.map((id: unknown) => String(id)) : [];

    if (!title || !courseId) {
      return NextResponse.json({ error: "Title and courseId are required." }, { status: 400 });
    }

    if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
      return NextResponse.json({ error: "Duration must be a positive integer." }, { status: 400 });
    }

    if (!Number.isInteger(passingScore) || passingScore < 0 || passingScore > 100) {
      return NextResponse.json({ error: "Passing score must be between 0 and 100." }, { status: 400 });
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    if (session.user.role === "TUTOR" && course.tutorId !== session.user.id) {
      return NextResponse.json({ error: "You cannot create exams for another tutor's course." }, { status: 403 });
    }

    const exam = await prisma.exam.create({
      data: {
        title,
        description: String(body?.description ?? "") || null,
        courseId: course.id,
        tutorId: session.user.id,
        durationMinutes,
        passingScore,
        status: "DRAFT",
      },
    });

    if (questionIds.length) {
      const questions = await prisma.question.findMany({
        where: { id: { in: questionIds }, courseId: course.id },
      });

      if (questions.length !== questionIds.length) {
        return NextResponse.json({ error: "One or more selected questions were invalid for this course." }, { status: 400 });
      }

      await prisma.examQuestion.createMany({
        data: questionIds.map((questionId: string, index: number) => ({
          examId: exam.id,
          questionId,
          sortOrder: index,
        })),
      });
    }

    return NextResponse.json({ exam }, { status: 201 });
  } catch (error) {
    console.error("Create exam error:", error);
    return NextResponse.json({ error: "Unable to create exam." }, { status: 500 });
  }
}
