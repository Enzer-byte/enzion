import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/session";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);

  try {
    const isTutorOrAdmin = session?.user && (session.user.role === "TUTOR" || session.user.role === "ADMIN");

    const course = await prisma.course.findUnique({
      where: { id: params.id },
      include: {
        tutor: { select: { id: true, name: true, email: true } },
        enrollments: session?.user ? { where: { studentId: session.user.id } } : false,
        exams: {
          where: isTutorOrAdmin ? undefined : { status: "PUBLISHED" },
          select: {
            id: true,
            title: true,
            durationMinutes: true,
            passingScore: true,
            status: true,
            createdAt: true,
            examQuestions: { select: { id: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    const isEnrolled = session?.user
      ? Array.isArray(course.enrollments) && course.enrollments.length > 0 && course.enrollments[0].status === "ACTIVE"
      : false;

    const enrollmentProgress = session?.user && Array.isArray(course.enrollments) && course.enrollments.length > 0
      ? course.enrollments[0].progress
      : 0;

    const studentCount = await prisma.enrollment.count({
      where: { courseId: course.id },
    });

    // Count questions across exams for questionCount summary
    const questionCount = await prisma.question.count({
      where: { courseId: course.id },
    });

    // Formatted exams list
    const formattedExams = course.exams.map((e) => ({
      id: e.id,
      title: e.title,
      duration: e.durationMinutes,
      questions: e.examQuestions.length,
      questionCount: e.examQuestions.length,
      passingScore: e.passingScore,
      status: e.status.toLowerCase(),
    }));

    return NextResponse.json({
      course: {
        id: course.id,
        code: course.code,
        title: course.title,
        description: course.description,
        tutor: course.tutor.name,
        tutorId: course.tutor.id,
        enrolled: isEnrolled,
        progress: enrollmentProgress,
        studentCount,
        questionCount,
        duration: formattedExams[0]?.duration ?? 45,
        exams: formattedExams,
      },
    });
  } catch (error) {
    console.error("Get course error:", error);
    return NextResponse.json({ error: "Unable to load course." }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot edit courses." }, { status: 403 });
  }

  try {
    const course = await prisma.course.findUnique({ where: { id: params.id } });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    if (session.user.role === "TUTOR" && course.tutorId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const body = await request.json();
    const data: any = {};
    if (body.title !== undefined) data.title = String(body.title).trim();
    if (body.code !== undefined) data.code = String(body.code).trim();
    if (body.description !== undefined) data.description = String(body.description).trim() || null;

    const updated = await prisma.course.update({
      where: { id: params.id },
      data,
    });

    return NextResponse.json({ course: updated });
  } catch (error) {
    console.error("Update course error:", error);
    return NextResponse.json({ error: "Unable to update course." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot delete courses." }, { status: 403 });
  }

  try {
    const course = await prisma.course.findUnique({
      where: { id: params.id },
      include: { exams: { select: { id: true } } },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    if (session.user.role === "TUTOR" && course.tutorId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const examIds = course.exams.map((e) => e.id);

    if (examIds.length > 0) {
      await prisma.examQuestion.deleteMany({ where: { examId: { in: examIds } } });
      await prisma.examAttempt.deleteMany({ where: { examId: { in: examIds } } });
      await prisma.exam.deleteMany({ where: { id: { in: examIds } } });
    }

    await prisma.question.deleteMany({ where: { courseId: params.id } });
    await prisma.enrollment.deleteMany({ where: { courseId: params.id } });
    await prisma.course.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete course error:", error);
    return NextResponse.json({ error: "Unable to delete course." }, { status: 500 });
  }
}
