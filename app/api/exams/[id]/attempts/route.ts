import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";
import {
  toStudentSafeExam,
  toStudentSafeAttempt,
  buildAttemptQuestionOrder,
  orderExamQuestionsByAttemptOrder,
} from "@/lib/assessment";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

async function getExamForAttempt(session: any, examId: string) {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: {
      course: { select: { id: true, code: true, title: true } },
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
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: session.user.id,
          courseId: exam.courseId,
        },
      },
    });

    if (enrollment && enrollment.status === "ACTIVE") {
      return { allowed: true, exam };
    }
  }

  return { allowed: false, exam };
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { allowed, exam } = await getExamForAttempt(session, params.id);
  if (!allowed || !exam) {
    return NextResponse.json({ error: "Exam not found." }, { status: 404 });
  }

  const attempts = await prisma.examAttempt.findMany({
    where: {
      examId: params.id,
      ...(session.user.role === "STUDENT" ? { studentId: session.user.id } : {}),
    },
    orderBy: { startedAt: "desc" },
  });

  const isStudent = session.user.role === "STUDENT";
  const orderedExam =
    isStudent && attempts.length > 0 && attempts[0].questionOrder
      ? {
          ...exam,
          examQuestions: orderExamQuestionsByAttemptOrder(exam.examQuestions, attempts[0].questionOrder),
        }
      : exam;
  const projectedExam = isStudent ? toStudentSafeExam(orderedExam, true) : orderedExam;
  const projectedAttempts = isStudent ? attempts.map((a) => toStudentSafeAttempt(a, true)) : attempts;

  return NextResponse.json({ exam: projectedExam, attempts: projectedAttempts });
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Only students can start an exam attempt." }, { status: 403 });
  }

  const rate = checkRateLimit(
    "exam:attempt:start",
    `${session.user.id}:${getClientIp(request)}`,
    30,
    60_000
  );
  if (!rate.allowed) {
    return rateLimitResponse(rate.retryAfterSeconds);
  }

  try {
    const exam = await prisma.exam.findUnique({
      where: { id: params.id },
      include: {
        course: { select: { id: true, code: true, title: true } },
        examQuestions: { include: { question: true }, orderBy: { sortOrder: "asc" } },
      },
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found." }, { status: 404 });
    }

    if (exam.status !== "PUBLISHED") {
      return NextResponse.json({ error: "This exam is not currently published." }, { status: 400 });
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: session.user.id,
          courseId: exam.courseId,
        },
      },
    });

    if (!enrollment || enrollment.status !== "ACTIVE") {
      return NextResponse.json({ error: "You are not enrolled in this course." }, { status: 403 });
    }

    const existingAttempt = await prisma.examAttempt.findFirst({
      where: {
        examId: exam.id,
        studentId: session.user.id,
        status: "IN_PROGRESS",
      },
      orderBy: { startedAt: "desc" },
    });

    if (existingAttempt) {
      const orderedExam = {
        ...exam,
        examQuestions: orderExamQuestionsByAttemptOrder(exam.examQuestions, existingAttempt.questionOrder),
      };
      const safeExam = toStudentSafeExam(orderedExam, true);
      return NextResponse.json({ attempt: existingAttempt, exam: safeExam, resumed: true }, { status: 200 });
    }

    const questionOrder = buildAttemptQuestionOrder(
      exam.examQuestions.map((eq) => eq.questionId),
      exam.shuffleQuestions
    );

    const attempt = await prisma.examAttempt.create({
      data: {
        examId: exam.id,
        studentId: session.user.id,
        totalQuestions: exam.examQuestions.length,
        status: "IN_PROGRESS",
        responses: [],
        questionOrder: questionOrder as any,
      },
    });

    const orderedExam = {
      ...exam,
      examQuestions: orderExamQuestionsByAttemptOrder(exam.examQuestions, questionOrder),
    };
    const safeExam = toStudentSafeExam(orderedExam, true);

    return NextResponse.json({ attempt, exam: safeExam, resumed: false }, { status: 201 });
  } catch (error) {
    console.error("Start exam attempt error:", error);
    return NextResponse.json({ error: "Unable to start exam attempt." }, { status: 500 });
  }
}

