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

export type ProctoringEventType = "TAB_HIDDEN" | "WINDOW_BLUR" | "COPY_ATTEMPT";

export interface ProctoringEvent {
  type: ProctoringEventType;
  timestamp: string;
}

const ALLOWED_PROCTORING_EVENT_TYPES = new Set<ProctoringEventType>([
  "TAB_HIDDEN",
  "WINDOW_BLUR",
  "COPY_ATTEMPT",
]);

const MAX_PROCTORING_EVENTS = 200;

/**
 * Normalizes raw proctoring events, keeping only valid event types and ISO timestamps, capped at 200.
 */
export function normalizeProctoringEvents(raw: unknown): ProctoringEvent[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const normalized: ProctoringEvent[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const type = typeof record.type === "string" ? record.type : "";
    if (!ALLOWED_PROCTORING_EVENT_TYPES.has(type as ProctoringEventType)) {
      continue;
    }

    const rawTimestamp = typeof record.timestamp === "string" ? record.timestamp.trim() : "";
    if (!rawTimestamp) continue;

    const parsedMs = Date.parse(rawTimestamp);
    if (!Number.isFinite(parsedMs)) continue;

    normalized.push({
      type: type as ProctoringEventType,
      timestamp: new Date(parsedMs).toISOString(),
    });

    if (normalized.length >= MAX_PROCTORING_EVENTS) {
      break;
    }
  }

  return normalized;
}

/**
 * Builds the question order for an attempt, using Fisher-Yates shuffle when shuffle is true.
 */
export function buildAttemptQuestionOrder(questionIds: string[], shuffle: boolean): string[] {
  const copy = [...questionIds];
  if (!shuffle) {
    return copy;
  }

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

/**
 * Reorders examQuestions according to a stored questionOrder array, appending any missing IDs at the end.
 */
export function orderExamQuestionsByAttemptOrder<T extends { questionId: string }>(
  examQuestions: T[],
  questionOrder: unknown
): T[] {
  if (!Array.isArray(questionOrder) || questionOrder.length === 0) {
    return examQuestions;
  }

  const byId = new Map<string, T>();
  for (const eq of examQuestions) {
    byId.set(eq.questionId, eq);
  }

  const ordered: T[] = [];
  const seen = new Set<string>();

  for (const rawId of questionOrder) {
    if (typeof rawId !== "string") continue;
    if (seen.has(rawId)) continue;
    const match = byId.get(rawId);
    if (match) {
      ordered.push(match);
      seen.add(rawId);
    }
  }

  for (const eq of examQuestions) {
    if (!seen.has(eq.questionId)) {
      ordered.push(eq);
    }
  }

  return ordered;
}
