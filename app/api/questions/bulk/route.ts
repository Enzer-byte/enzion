import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/session";
import {
  parseBulkQuestionsCsv,
  validateQuestionRow,
  type ParsedQuestionRow,
  type RawQuestionRowInput,
} from "@/lib/bulk-questions";

export async function POST(request: Request) {
  const auth = requireAuth(request, ["TUTOR", "ADMIN"]);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }
  const { session } = auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const payload = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const courseId = typeof payload.courseId === "string" ? payload.courseId.trim() : "";

  if (!courseId) {
    return NextResponse.json({ error: "courseId is required." }, { status: 400 });
  }

  try {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    if (session.user.role === "TUTOR" && course.tutorId !== session.user.id) {
      return NextResponse.json({ error: "You cannot add questions to another tutor's course." }, { status: 403 });
    }

    let parsedRows: ParsedQuestionRow[];
    if (typeof payload.csvText === "string") {
      parsedRows = parseBulkQuestionsCsv(payload.csvText);
    } else if (Array.isArray(payload.rows)) {
      parsedRows = payload.rows.map((row, index) =>
        validateQuestionRow(
          (row && typeof row === "object" ? row : {}) as RawQuestionRowInput,
          index + 1
        )
      );
    } else {
      return NextResponse.json({ error: "Either rows or csvText is required." }, { status: 400 });
    }

    const invalidRows = parsedRows.filter(
      (row): row is Extract<ParsedQuestionRow, { status: "invalid" }> => row.status === "invalid"
    );
    const validRows = parsedRows.filter(
      (row): row is Extract<ParsedQuestionRow, { status: "valid" }> => row.status === "valid"
    );

    if (invalidRows.length > 0 || validRows.length === 0) {
      return NextResponse.json(
        {
          error:
            invalidRows.length > 0
              ? "One or more rows failed validation."
              : "No valid questions found to import.",
          errors: invalidRows.map((row) => ({
            rowNumber: row.rowNumber,
            errors: row.errors,
          })),
        },
        { status: 400 }
      );
    }

    const questions = await prisma.$transaction(
      validRows.map((row) =>
        prisma.question.create({
          data: {
            courseId: course.id,
            authorId: session.user.id,
            text: row.data.text,
            options: row.data.options,
            correctIndex: row.data.correctIndex,
            category: row.data.category ?? null,
            difficulty: row.data.difficulty ?? null,
          },
        })
      )
    );

    return NextResponse.json(
      {
        importedCount: questions.length,
        questions,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Bulk upload questions error:", error);
    return NextResponse.json({ error: "Unable to import questions." }, { status: 500 });
  }
}
