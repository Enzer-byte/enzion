import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, getSessionFromRequest } from "@/lib/session";

export async function GET(request: Request) {
  try {
    const session = getSessionFromRequest(request);

    const where: any = {};
    if (session?.user && session.user.role === "TUTOR") {
      where.tutorId = session.user.id;
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        tutor: { select: { id: true, name: true, email: true, role: true } },
        enrollments: session?.user ? { where: { studentId: session.user.id } } : { select: { id: true } },
        _count: { select: { enrollments: true, questions: true, exams: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      courses: courses.map((course) => {
        const userEnrollment = session?.user && Array.isArray(course.enrollments) ? (course.enrollments[0] as any) : null;
        const isEnrolled = Boolean(userEnrollment && userEnrollment.status === "ACTIVE");
        const progress = userEnrollment ? Number(userEnrollment.progress ?? 0) : 0;

        return {
          id: course.id,
          code: course.code,
          title: course.title,
          description: course.description,
          tutor: course.tutor.name,
          tutorEmail: course.tutor.email,
          enrolled: isEnrolled,
          progress,
          studentCount: course._count?.enrollments ?? 0,
          enrollmentCount: course._count?.enrollments ?? 0,
          examCount: course._count?.exams ?? 0,
          questionCount: course._count?.questions ?? 0,
          status: "active",
          duration: 45,
          createdAt: course.createdAt,
        };
      }),
    });
  } catch (error) {
    console.error("List courses error:", error);
    return NextResponse.json({ error: "Unable to load courses." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = requireAuth(request);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }
  const { session } = auth;

  if (session.user.role === "STUDENT") {
    return NextResponse.json({ error: "Students cannot create courses." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const title = String(body?.title ?? "").trim();
    const code = String(body?.code ?? "").trim();
    const description = String(body?.description ?? "").trim();

    if (!title || !code) {
      return NextResponse.json({ error: "Title and code are required." }, { status: 400 });
    }

    let tutorId = session.user.id;
    if (session.user.role === "ADMIN" && body?.tutorId) {
      const targetTutorId = String(body.tutorId).trim();
      const tutorExists = await prisma.user.findFirst({
        where: { id: targetTutorId, role: { in: ["TUTOR", "ADMIN"] } },
      });
      if (tutorExists) {
        tutorId = targetTutorId;
      }
    }

    const course = await prisma.course.create({
      data: {
        title,
        code,
        description: description || null,
        tutorId,
      },
    });

    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    console.error("Create course error:", error);
    return NextResponse.json({ error: "Unable to create course." }, { status: 500 });
  }
}

