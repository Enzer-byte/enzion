export type AttemptStatus = "IN_PROGRESS" | "SUBMITTED" | "EXPIRED";

export interface QuestionRecord {
  id: string;
  courseId: string;
  authorId: string;
  text: string;
  options: unknown;
  correctIndex?: number;
  category?: string | null;
  difficulty?: string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export type StudentSafeQuestion = Omit<QuestionRecord, "correctIndex">;

export interface NormalizedResponse {
  questionId: string;
  selectedIndex: number;
}

/**
 * Calculates the exact deadline date for an attempt.
 */
export function calculateDeadline(startedAt: Date | string | number, durationMinutes: number): Date {
  const startedAtMs = new Date(startedAt).getTime();
  return new Date(startedAtMs + durationMinutes * 60 * 1000);
}

/**
 * Checks whether an attempt's timer has expired based on startedAt and durationMinutes.
 */
export function isAttemptExpired(
  startedAt: Date | string | number,
  durationMinutes: number,
  now: Date = new Date()
): boolean {
  const deadline = calculateDeadline(startedAt, durationMinutes);
  return now.getTime() > deadline.getTime();
}

/**
 * Determines authoritative state transition upon submission.
 * Enforces valid state machine: only IN_PROGRESS attempts can be submitted or expired.
 */
export function determineSubmissionStatus(
  currentStatus: AttemptStatus,
  startedAt: Date | string | number,
  durationMinutes: number,
  now: Date = new Date()
): { status: "SUBMITTED" | "EXPIRED"; expired: boolean; durationSeconds: number } {
  if (currentStatus !== "IN_PROGRESS") {
    throw new Error(`Cannot submit attempt with status ${currentStatus}`);
  }

  const startedAtMs = new Date(startedAt).getTime();
  const durationSeconds = Math.max(0, Math.ceil((now.getTime() - startedAtMs) / 1000));
  const expired = isAttemptExpired(startedAt, durationMinutes, now);

  return {
    status: expired ? "EXPIRED" : "SUBMITTED",
    expired,
    durationSeconds,
  };
}

/**
 * Projects a question object into a student-safe projection, stripping correctIndex.
 */
export function toStudentSafeQuestion<T extends Record<string, any>>(question: T): Omit<T, "correctIndex"> {
  const { correctIndex, ...safeQuestion } = question;
  return safeQuestion;
}

/**
 * Projects an exam and its nested examQuestions into a student-safe view if isStudent is true.
 */
export function toStudentSafeExam<T extends Record<string, any>>(exam: T, isStudent: boolean): T {
  if (!isStudent || !exam || !Array.isArray(exam.examQuestions)) {
    return exam;
  }

  return {
    ...exam,
    examQuestions: exam.examQuestions.map((eq: Record<string, any>) => ({
      ...eq,
      question: eq.question ? toStudentSafeQuestion(eq.question) : eq.question,
    })),
  };
}

/**
 * Projects an attempt object into a student-safe view if isStudent is true.
 */
export function toStudentSafeAttempt<T extends Record<string, any>>(attempt: T, isStudent: boolean): T {
  if (!isStudent || !attempt) {
    return attempt;
  }

  const safeAttempt: Record<string, any> = { ...attempt };
  if (safeAttempt.exam) {
    safeAttempt.exam = toStudentSafeExam(safeAttempt.exam, true);
  }

  return safeAttempt as T;
}

/**
 * Normalizes raw responses into a strongly-typed, sanitized list.
 */
export function normalizeResponses(rawResponses: unknown): NormalizedResponse[] {
  if (!Array.isArray(rawResponses)) {
    return [];
  }

  return rawResponses
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const response = entry as Record<string, unknown>;
      const questionId = String(response.questionId ?? "").trim();
      const selectedIndex = Number(response.selectedIndex ?? -1);

      if (!questionId || !Number.isInteger(selectedIndex) || selectedIndex < 0) {
        return null;
      }

      return { questionId, selectedIndex };
    })
    .filter((r): r is NormalizedResponse => r !== null);
}
