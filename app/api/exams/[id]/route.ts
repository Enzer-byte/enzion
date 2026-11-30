import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";
import { toStudentSafeExam } from "@/lib/assessment";

async function getExamForAccess(session: any, examId: string) {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: {
      course: true,
      attempts: { select: { score: true, status: true } },
      examQuestions: { include: { question: true }, orderBy: { sortOrder: "asc" } },
    },
  });

  if (!exam) return { allowed: false, exam: null };

  if (session.user.role === "ADMIN") {
    return { allowed: true, exam };
  }

  if (session.user.role === "TUTOR" && exam.tutorId === session.user.id) {
    return { allowed: true, exam };
  }

  if (session.user.role === "STUDENT" && exam.status === "PUBLISHED") {
    return { allowed: true, exam };
  }

  return { allowed: false, exam };
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { allowed, exam } = await getExamForAccess(session, params.id);
  if (!allowed || !exam) {
    return NextResponse.json({ error: "Exam not found." }, { status: 404 });
  }

  const submittedAttempts = exam.attempts?.filter((a: any) => a.status === "SUBMITTED") ?? [];
  const submissions = submittedAttempts.length;
  const avgScore = submissions > 0
    ? Math.round(submittedAttempts.reduce((sum: number, a: any) => sum + a.score, 0) / submissions)
    : 0;

  const formattedExam = {
    ...exam,
    course: exam.course?.code ?? "",
    duration: exam.durationMinutes,
    questionCount: exam.examQuestions.length,
    submissions,
    avgScore,
    status: exam.status.toLowerCase(),
  };

  const isStudent = session.user.role === "STUDENT";
  const projectedExam = isStudent ? toStudentSafeExam(formattedExam, true) : formattedExam;

  return NextResponse.json({ exam: projectedExam });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot update exams." }, { status: 403 });
  }

  const { allowed, exam } = await getExamForAccess(session, params.id);
  if (!exam) {
    return NextResponse.json({ error: "Exam not found." }, { status: 404 });
  }
  if (!allowed) {
    return NextResponse.json({ error: "You cannot update another tutor's exam." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const update: any = {};

    if (body?.title !== undefined) update.title = String(body.title).trim();
    if (body?.description !== undefined) update.description = String(body.description).trim() || null;
    if (body?.durationMinutes !== undefined) {
      const durationMinutes = Number(body.durationMinutes);
      if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
        return NextResponse.json({ error: "Duration must be a positive integer." }, { status: 400 });
      }
      update.durationMinutes = durationMinutes;
    }
    if (body?.passingScore !== undefined) {
      const passingScore = Number(body.passingScore);
      if (!Number.isInteger(passingScore) || passingScore < 0 || passingScore > 100) {
        return NextResponse.json({ error: "Passing score must be between 0 and 100." }, { status: 400 });
      }
      update.passingScore = passingScore;
    }

    if (body?.questionIds !== undefined) {
      const questionIds = Array.isArray(body.questionIds) ? body.questionIds.map((id: unknown) => String(id)) : [];
      if (questionIds.length) {
        const questions = await prisma.question.findMany({
          where: { id: { in: questionIds }, courseId: exam.courseId },
        });

        if (questions.length !== questionIds.length) {
          return NextResponse.json({ error: "One or more selected questions were invalid for this course." }, { status: 400 });
        }

        await prisma.examQuestion.deleteMany({ where: { examId: exam.id } });
        await prisma.examQuestion.createMany({
          data: questionIds.map((questionId: string, index: number) => ({
            examId: exam.id,
            questionId,
            sortOrder: index,
          })),
        });
      }
    }

    if (!Object.keys(update).length) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const updatedExam = await prisma.exam.update({
      where: { id: params.id },
      data: update,
    });

    return NextResponse.json({ exam: updatedExam });
  } catch (error) {
    console.error("Update exam error:", error);
    return NextResponse.json({ error: "Unable to update exam." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot delete exams." }, { status: 403 });
  }

  const { allowed, exam } = await getExamForAccess(session, params.id);
  if (!exam) {
    return NextResponse.json({ error: "Exam not found." }, { status: 404 });
  }
  if (!allowed) {
    return NextResponse.json({ error: "You cannot delete another tutor's exam." }, { status: 403 });
  }

  await prisma.examQuestion.deleteMany({ where: { examId: params.id } });
  await prisma.examAttempt.deleteMany({ where: { examId: params.id } });
  await prisma.exam.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
