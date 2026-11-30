"use client";

import { useCallback, useEffect, useState } from "react";

export interface ExamSessionState {
  answers: Record<number, number | null>; // questionIndex -> selectedOptionIndex
  flagged: number[];
  startedAt: number;
}

function storageKey(examId: string) {
  return `enzion:exam-session:${examId}`;
}

// Prototype-only persistence. Replace with real server-side exam session
// tracking once the backend is wired up.
export function useExamSession(examId: string, questionCount: number) {
  const [state, setState] = useState<ExamSessionState>(() => {
    if (typeof window === "undefined") {
      return { answers: {}, flagged: [], startedAt: Date.now() };
    }
    const raw = window.localStorage.getItem(storageKey(examId));
    if (raw) return JSON.parse(raw);
    return { answers: {}, flagged: [], startedAt: Date.now() };
  });

  useEffect(() => {
    window.localStorage.setItem(storageKey(examId), JSON.stringify(state));
  }, [examId, state]);

  const setAnswer = useCallback((questionIndex: number, optionIndex: number) => {
    setState((prev) => ({ ...prev, answers: { ...prev.answers, [questionIndex]: optionIndex } }));
  }, []);

  const toggleFlag = useCallback((questionIndex: number) => {
    setState((prev) => ({
      ...prev,
      flagged: prev.flagged.includes(questionIndex)
        ? prev.flagged.filter((i) => i !== questionIndex)
        : [...prev.flagged, questionIndex],
    }));
  }, []);

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(storageKey(examId));
  }, [examId]);

  const answeredCount = Object.keys(state.answers).length;

  return { state, setAnswer, toggleFlag, clearSession, answeredCount, totalQuestions: questionCount };
}
