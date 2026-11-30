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
            examQuestions: {
              include: { question: true },
              orderBy: { sortOrder: "asc" },
            },
          },
        },
        student: { select: { id: true, name: true, email: true, role: true } },
      },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
    }

    if (session.user.role === "STUDENT" && attempt.studentId !== session.user.id) {
      return NextResponse.json({ error: "You cannot access another student's review." }, { status: 403 });
    }

    if (session.user.role === "TUTOR" && attempt.exam.tutorId !== session.user.id) {
      return NextResponse.json({ error: "This review is not available to you." }, { status: 403 });
    }

    // CRITICAL SECURITY GUARD: Do not release answer keys for attempts still in progress
    if (attempt.status === "IN_PROGRESS") {
      return NextResponse.json(
        { error: "Cannot review answers while exam is still in progress." },
        { status: 400 }
      );
    }

    // Parse responses safely
    let recordedResponses: Array<{ questionId: string; selectedIndex: number }> = [];
    if (Array.isArray(attempt.responses)) {
      recordedResponses = attempt.responses as Array<{ questionId: string; selectedIndex: number }>;
    } else if (typeof attempt.responses === "string") {
      try {
        recordedResponses = JSON.parse(attempt.responses);
      } catch {
        recordedResponses = [];
      }
    }

    const responseMap = new Map(recordedResponses.map((r) => [r.questionId, r.selectedIndex]));

    const questionsReview = attempt.exam.examQuestions.map((eq, index) => {
      let optionsList: string[] = [];
      if (Array.isArray(eq.question.options)) {
        optionsList = (eq.question.options as unknown[]).map((opt) => String(opt ?? ""));
      } else if (typeof eq.question.options === "string") {
        try {
          const parsed = JSON.parse(eq.question.options);
          optionsList = Array.isArray(parsed) ? parsed.map((opt) => String(opt ?? "")) : [];
        } catch {
          optionsList = [];
        }
      }

      const givenAnswer = responseMap.get(eq.question.id);
      const isCorrect = givenAnswer !== undefined && givenAnswer === eq.question.correctIndex;

      return {
        id: eq.question.id,
        order: index + 1,
        text: eq.question.text,
        options: optionsList,
        correctIndex: eq.question.correctIndex,
        givenIndex: givenAnswer !== undefined ? givenAnswer : null,
        isCorrect,
      };
    });

    const passed = attempt.status !== "EXPIRED" && attempt.score >= attempt.exam.passingScore;

    return NextResponse.json({
      review: {
        attemptId: attempt.id,
        examId: attempt.examId,
        examTitle: attempt.exam.title,
        course: attempt.exam.course.title || attempt.exam.course.code,
        score: attempt.score,
        total: attempt.totalQuestions,
        status: attempt.status === "EXPIRED" ? "expired" : passed ? "pass" : "fail",
        questions: questionsReview,
      },
    });
  } catch (error) {
    console.error("Get review error:", error);
    return NextResponse.json({ error: "Unable to load answer review." }, { status: 500 });
  }
}
