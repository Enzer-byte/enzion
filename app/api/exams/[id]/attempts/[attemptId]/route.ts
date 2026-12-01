import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";
import {
  toStudentSafeAttempt,
  normalizeResponses,
  normalizeProctoringEvents,
  orderExamQuestionsByAttemptOrder,
  determineSubmissionStatus,
  isAttemptExpired,
} from "@/lib/assessment";

function mergeProctoringEvents(existingRaw: unknown, incomingRaw: unknown) {
  const existingEvents = normalizeProctoringEvents(existingRaw);
  const incomingEvents = normalizeProctoringEvents(incomingRaw);
  return normalizeProctoringEvents([...existingEvents, ...incomingEvents]);
}

export async function GET(request: Request, { params }: { params: { id: string; attemptId: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const attempt = await prisma.examAttempt.findUnique({
    where: { id: params.attemptId },
    include: {
      exam: {
        include: {
          course: { select: { id: true, code: true, title: true } },
          examQuestions: { include: { question: true }, orderBy: { sortOrder: "asc" } },
        },
      },
      student: { select: { id: true, name: true, email: true, role: true } },
    },
  });

  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  }

  if (session.user.role === "STUDENT" && attempt.studentId !== session.user.id) {
    return NextResponse.json({ error: "You cannot access another student's attempt." }, { status: 403 });
  }

  if (session.user.role === "TUTOR" && attempt.exam.tutorId !== session.user.id) {
    return NextResponse.json({ error: "This exam is not available to you." }, { status: 403 });
  }

  const orderedAttempt = {
    ...attempt,
    exam: {
      ...attempt.exam,
      examQuestions: orderExamQuestionsByAttemptOrder(attempt.exam.examQuestions, attempt.questionOrder),
    },
  };

  const isStudent = session.user.role === "STUDENT";
  const projectedAttempt = isStudent ? toStudentSafeAttempt(orderedAttempt, true) : orderedAttempt;

  return NextResponse.json({ attempt: projectedAttempt });
}

export async function PATCH(request: Request, { params }: { params: { id: string; attemptId: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Only students can update exam attempts." }, { status: 403 });
  }

  try {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: params.attemptId },
      include: { exam: true },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
    }

    if (attempt.studentId !== session.user.id) {
      return NextResponse.json({ error: "You cannot modify another student's attempt." }, { status: 403 });
    }

    if (attempt.status !== "IN_PROGRESS") {
      return NextResponse.json({ error: "This attempt is no longer active." }, { status: 400 });
    }

    if (isAttemptExpired(attempt.startedAt, attempt.exam.durationMinutes)) {
      await prisma.examAttempt.update({
        where: { id: attempt.id },
        data: { status: "EXPIRED" },
      });
      return NextResponse.json({ error: "Time has expired for this attempt.", expired: true }, { status: 400 });
    }

    const body = await request.json();
    const updateData: Record<string, any> = {};

    if (body?.responses !== undefined) {
      updateData.responses = normalizeResponses(body.responses);
    }

    if (body?.proctoringEvents !== undefined) {
      updateData.proctoringEvents = mergeProctoringEvents(attempt.proctoringEvents, body.proctoringEvents);
    }

    const updatedAttempt =
      Object.keys(updateData).length > 0
        ? await prisma.examAttempt.update({
            where: { id: attempt.id },
            data: updateData,
          })
        : attempt;

    return NextResponse.json({
      attempt: toStudentSafeAttempt(updatedAttempt, true),
      saved: true,
    });
  } catch (error) {
    console.error("Save intermediate attempt error:", error);
    return NextResponse.json({ error: "Unable to save attempt progress." }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: { id: string; attemptId: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Only students can submit exam attempts." }, { status: 403 });
  }

  try {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: params.attemptId },
      include: {
        exam: {
          include: {
            examQuestions: { include: { question: true }, orderBy: { sortOrder: "asc" } },
          },
        },
      },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
    }

    if (attempt.studentId !== session.user.id) {
      return NextResponse.json({ error: "You cannot submit another student's attempt." }, { status: 403 });
    }

    if (attempt.status !== "IN_PROGRESS") {
      return NextResponse.json({ error: "This attempt has already been submitted." }, { status: 400 });
    }

    const now = new Date();
    const { status: targetStatus, expired, durationSeconds } = determineSubmissionStatus(
      attempt.status,
      attempt.startedAt,
      attempt.exam.durationMinutes,
      now
    );

    const body = await request.json();
    const rawResponses = normalizeResponses(body?.responses);
    const totalQuestions = attempt.exam.examQuestions.length;

    if (totalQuestions === 0) {
      return NextResponse.json({ error: "This exam has no questions to grade." }, { status: 400 });
    }

    const responseMap = new Map(rawResponses.map((response) => [response.questionId, response.selectedIndex]));
    const answerKey = new Map(attempt.exam.examQuestions.map((entry) => [entry.questionId, entry.question.correctIndex]));

    let correctAnswers = 0;
    for (const [questionId, correctIndex] of answerKey.entries()) {
      const selectedIndex = responseMap.get(questionId);
      if (selectedIndex === correctIndex) {
        correctAnswers += 1;
      }
    }

    const score = Math.round((correctAnswers / totalQuestions) * 100);
    const passed = !expired && score >= attempt.exam.passingScore;

    const mergedProctoringEvents =
      body?.proctoringEvents !== undefined
        ? mergeProctoringEvents(attempt.proctoringEvents, body.proctoringEvents)
        : undefined;

    const updatedAttempt = await prisma.examAttempt.update({
      where: { id: attempt.id },
      data: {
        status: targetStatus,
        score,
        totalQuestions,
        submittedAt: now,
        durationSeconds,
        responses: rawResponses as any,
        ...(mergedProctoringEvents !== undefined ? { proctoringEvents: mergedProctoringEvents as any } : {}),
      },
    });

    const isStudent = session.user.role === "STUDENT";
    const safeAttempt = isStudent ? toStudentSafeAttempt(updatedAttempt, true) : updatedAttempt;

    return NextResponse.json({
      attempt: safeAttempt,
      score,
      correctAnswers,
      totalQuestions,
      passed,
      expired,
      passingScore: attempt.exam.passingScore,
      status: expired ? "expired" : passed ? "pass" : "fail",
    });
  } catch (error) {
    console.error("Submit exam attempt error:", error);
    return NextResponse.json({ error: "Unable to submit exam attempt." }, { status: 500 });
  }
}

