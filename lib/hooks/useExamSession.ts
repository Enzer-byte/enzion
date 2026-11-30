"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface ExamSessionState {
  answers: Record<number, number | null>; // questionIndex -> selectedOptionIndex
  flagged: number[];
  startedAt: number;
}

export interface QuestionSummary {
  id: string;
}

export interface ExamSessionConfig {
  attemptId?: string | null;
  questions?: QuestionSummary[];
  initialResponses?: Array<{ questionId: string; selectedIndex: number }>;
}

export function useExamSession(
  examId: string,
  questionCountOrConfig?: number | ExamSessionConfig,
  optionalConfig?: ExamSessionConfig
) {
  const config: ExamSessionConfig =
    typeof questionCountOrConfig === "object"
      ? questionCountOrConfig
      : optionalConfig || {};

  const questionCount =
    typeof questionCountOrConfig === "number"
      ? questionCountOrConfig
      : config.questions?.length ?? 0;

  const { attemptId, questions, initialResponses } = config;

  const [state, setState] = useState<ExamSessionState>(() => {
    const initialAnswers: Record<number, number | null> = {};
    if (initialResponses && questions) {
      initialResponses.forEach((resp) => {
        const index = questions.findIndex((q) => q.id === resp.questionId);
        if (index !== -1) {
          initialAnswers[index] = resp.selectedIndex;
        }
      });
    }
    return {
      answers: initialAnswers,
      flagged: [],
      startedAt: Date.now(),
    };
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync initial responses if they load asynchronously after mount
  const hasHydratedResponses = useRef(false);
  useEffect(() => {
    if (
      !hasHydratedResponses.current &&
      initialResponses &&
      initialResponses.length > 0 &&
      questions &&
      questions.length > 0
    ) {
      hasHydratedResponses.current = true;
      setState((prev) => {
        const updated = { ...prev.answers };
        initialResponses.forEach((resp) => {
          const index = questions.findIndex((q) => q.id === resp.questionId);
          if (index !== -1 && updated[index] === undefined) {
            updated[index] = resp.selectedIndex;
          }
        });
        return { ...prev, answers: updated };
      });
    }
  }, [initialResponses, questions]);

  // Convert current answers state into NormalizedResponse array
  const buildResponsesPayload = useCallback(
    (currentAnswers: Record<number, number | null>) => {
      if (!questions) return [];
      return Object.entries(currentAnswers)
        .filter(([_, optIdx]) => optIdx !== null && optIdx !== undefined)
        .map(([qIdx, optIdx]) => {
          const question = questions[Number(qIdx)];
          return question
            ? { questionId: question.id, selectedIndex: Number(optIdx) }
            : null;
        })
        .filter((entry): entry is { questionId: string; selectedIndex: number } => entry !== null);
    },
    [questions]
  );

  // Persist intermediate answers to backend PATCH endpoint
  const saveAnswersToServer = useCallback(
    async (currentAnswers: Record<number, number | null>) => {
      if (!attemptId || !questions || questions.length === 0) return;

      try {
        setIsSaving(true);
        const responses = buildResponsesPayload(currentAnswers);
        const res = await fetch(`/api/exams/${examId}/attempts/${attemptId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ responses }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => null);
          console.warn("Failed to persist intermediate answers:", data?.error);
        }
      } catch (err) {
        console.warn("Error saving intermediate answers to server:", err);
      } finally {
        setIsSaving(false);
      }
    },
    [attemptId, buildResponsesPayload, examId, questions]
  );

  const setAnswer = useCallback(
    (questionIndex: number, optionIndex: number) => {
      setState((prev) => {
        const nextAnswers = { ...prev.answers, [questionIndex]: optionIndex };
        // Sync intermediate answer to the server
        saveAnswersToServer(nextAnswers);
        return { ...prev, answers: nextAnswers };
      });
    },
    [saveAnswersToServer]
  );

  const toggleFlag = useCallback((questionIndex: number) => {
    setState((prev) => ({
      ...prev,
      flagged: prev.flagged.includes(questionIndex)
        ? prev.flagged.filter((i) => i !== questionIndex)
        : [...prev.flagged, questionIndex],
    }));
  }, []);

  const submitAttempt = useCallback(
    async (finalAnswers?: Record<number, number | null>) => {
      if (!attemptId) {
        throw new Error("No active exam attempt identifier available.");
      }

      setIsSubmitting(true);
      setError(null);

      try {
        const answersToSubmit = finalAnswers || state.answers;
        const responses = buildResponsesPayload(answersToSubmit);

        const response = await fetch(`/api/exams/${examId}/attempts/${attemptId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ responses }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Unable to submit exam attempt.");
        }

        return data.attempt as { id: string; [key: string]: any };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unable to submit exam attempt.";
        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [attemptId, buildResponsesPayload, examId, state.answers]
  );

  const clearSession = useCallback(() => {
    setState({ answers: {}, flagged: [], startedAt: Date.now() });
  }, []);

  const answeredCount = Object.keys(state.answers).filter(
    (k) => state.answers[Number(k)] !== null && state.answers[Number(k)] !== undefined
  ).length;

  return {
    state,
    setAnswer,
    toggleFlag,
    submitAttempt,
    clearSession,
    isSaving,
    isSubmitting,
    error,
    answeredCount,
    totalQuestions: questionCount,
  };
}
