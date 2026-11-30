import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";

async function canManageQuestion(session: any, questionId: string) {
  const question = await prisma.question.findUnique({
    where: { id: questionId },
    include: { course: true },
  });

  if (!question) return { allowed: false, question: null };

  if (session.user.role === "ADMIN") {
    return { allowed: true, question };
  }

  if (session.user.role === "TUTOR" && question.course.tutorId === session.user.id) {
    return { allowed: true, question };
  }

  return { allowed: false, question };
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot read the question bank directly." }, { status: 403 });
  }

  const { allowed, question } = await canManageQuestion(session, params.id);
  if (!question) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }
  if (!allowed) {
    return NextResponse.json({ error: "You cannot access another tutor's question." }, { status: 403 });
  }

  return NextResponse.json({ question });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot update questions." }, { status: 403 });
  }

  const { allowed, question } = await canManageQuestion(session, params.id);
  if (!question) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }
  if (!allowed) {
    return NextResponse.json({ error: "You cannot modify another tutor's question." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const update: any = {};

    if (body?.courseId !== undefined) {
      const courseId = String(body.courseId).trim();
      const course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course) {
        return NextResponse.json({ error: "Course not found." }, { status: 404 });
      }
      if (session.user.role === "TUTOR" && course.tutorId !== session.user.id) {
        return NextResponse.json({ error: "You cannot move questions to another tutor's course." }, { status: 403 });
      }
      update.courseId = course.id;
    }

    if (body?.text !== undefined) update.text = String(body.text).trim();
    if (body?.category !== undefined) update.category = String(body.category).trim() || null;
    if (body?.difficulty !== undefined) update.difficulty = String(body.difficulty).trim() || null;

    if (body?.options !== undefined) {
      const options = Array.isArray(body.options) ? body.options.map((option: unknown) => String(option).trim()) : [];
      if (options.length < 2) {
        return NextResponse.json({ error: "Each question must have at least two options." }, { status: 400 });
      }
      update.options = options;
    }

    if (body?.correctIndex !== undefined) {
      const correctIndex = Number(body.correctIndex);
      const finalOptions = update.options ?? question.options;
      if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= finalOptions.length) {
        return NextResponse.json({ error: "The correctIndex must point to one of the provided options." }, { status: 400 });
      }
      update.correctIndex = correctIndex;
    }

    if (!Object.keys(update).length) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const updatedQuestion = await prisma.question.update({
      where: { id: params.id },
      data: update,
    });

    return NextResponse.json({ question: updatedQuestion });
  } catch (error) {
    console.error("Update question error:", error);
    return NextResponse.json({ error: "Unable to update question." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot delete questions." }, { status: 403 });
  }

  const { allowed, question } = await canManageQuestion(session, params.id);
  if (!question) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }
  if (!allowed) {
    return NextResponse.json({ error: "You cannot delete another tutor's question." }, { status: 403 });
  }

  await prisma.examQuestion.deleteMany({ where: { questionId: params.id } });
  await prisma.question.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
