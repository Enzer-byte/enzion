import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";

export async function GET(request: Request) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot access the question bank." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get("courseId") || undefined;

  const where: any = {};
  if (courseId) where.courseId = courseId;
  if (session.user.role === "TUTOR") {
    where.course = { tutorId: session.user.id };
  }

  const questions = await prisma.question.findMany({
    where,
    include: {
      course: { select: { id: true, code: true, title: true } },
      author: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ questions });
}

export async function POST(request: Request) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot create questions." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const courseId = String(body?.courseId ?? "").trim();
    const text = String(body?.text ?? "").trim();
    const options = Array.isArray(body?.options) ? body.options.map((option: unknown) => String(option).trim()) : [];
    const correctIndex = Number(body?.correctIndex ?? -1);
    const category = String(body?.category ?? "").trim() || null;
    const difficulty = String(body?.difficulty ?? "").trim() || null;

    if (!courseId || !text || options.length < 2) {
      return NextResponse.json({ error: "Course, question text, and at least two options are required." }, { status: 400 });
    }

    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
      return NextResponse.json({ error: "The correctIndex must point to one of the provided options." }, { status: 400 });
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    if (session.user.role === "TUTOR" && course.tutorId !== session.user.id) {
      return NextResponse.json({ error: "You cannot add questions to another tutor's course." }, { status: 403 });
    }

    const question = await prisma.question.create({
      data: {
        courseId: course.id,
        authorId: session.user.id,
        text,
        options,
        correctIndex,
        category,
        difficulty,
      },
    });

    return NextResponse.json({ question }, { status: 201 });
  } catch (error) {
    console.error("Create question error:", error);
    return NextResponse.json({ error: "Unable to create question." }, { status: 500 });
  }
}
