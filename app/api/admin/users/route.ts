import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { Role } from "@/lib/generated/prisma/client";

export async function GET(request: Request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { searchParams } = new URL(request.url);
    const roleParam = searchParams.get("role")?.toUpperCase();

    const where: { role?: Role } = {};
    if (roleParam && (roleParam === "TUTOR" || roleParam === "STUDENT" || roleParam === "ADMIN")) {
      where.role = roleParam as Role;
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            courses: true,
            enrollments: true,
            attempts: true,
          },
        },
        courses: {
          select: {
            _count: {
              select: {
                enrollments: true,
              },
            },
          },
        },
        attempts: {
          where: { status: "SUBMITTED" },
          select: {
            score: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedUsers = users.map((user) => {
      const totalStudents = user.courses.reduce((sum, c) => sum + (c._count?.enrollments ?? 0), 0);
      const testsTaken = user.attempts.length;
      const avgScore = testsTaken > 0
        ? Math.round(user.attempts.reduce((sum, a) => sum + a.score, 0) / testsTaken)
        : 0;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        _count: user._count,
        courses: user._count.courses,
        coursesEnrolled: user._count.enrollments,
        testsTaken: user._count.attempts,
        students: totalStudents,
        avgScore,
        status: "active" as const,
        joined: new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      };
    });

    return NextResponse.json({ users: formattedUsers });
  } catch (error) {
    console.error("Admin list users error:", error);
    return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const body = await request.json();
    const id = String(body?.id || body?.userId || "").trim();
    const rawRole = String(body?.role ?? "").toUpperCase();

    if (!id) {
      return NextResponse.json({ error: "User ID is required." }, { status: 400 });
    }

    if (!rawRole || !["STUDENT", "TUTOR", "ADMIN"].includes(rawRole)) {
      return NextResponse.json({ error: "Valid role (STUDENT, TUTOR, ADMIN) is required." }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role: rawRole as Role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            courses: true,
            enrollments: true,
            attempts: true,
          },
        },
      },
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error("Admin update user error:", error);
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}
