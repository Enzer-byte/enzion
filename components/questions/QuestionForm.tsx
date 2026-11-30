"use client";

import { useState, useEffect } from "react";
import { Trash2, Plus, CheckCircle2, Circle } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { clsx } from "clsx";

export interface CourseOption {
  id: string;
  code: string;
  title?: string;
}

export interface QuestionFormData {
  text: string;
  options: string[];
  correctIndex: number;
  category: string;
  difficulty: "Easy" | "Medium" | "Hard";
  courseId: string;
}

export interface QuestionFormProps {
  courses?: CourseOption[];
  categories?: string[];
  initialValues?: {
    text?: string;
    options?: string[];
    correctIndex?: number;
    category?: string | null;
    difficulty?: "Easy" | "Medium" | "Hard" | string | null;
    courseId?: string;
    course?: string | { id: string; code: string; title?: string };
  };
  onSubmit: (values: QuestionFormData) => Promise<void> | void;
  submitLabel: string;
  isLoading?: boolean;
}

const DEFAULT_CATEGORIES = [
  "General",
  "Algebra",
  "Calculus",
  "Geometry",
  "Trigonometry",
  "Statistics",
  "Comprehension",
];

// T5. CREATE / EDIT QUESTION SCREEN (shared form)
export function QuestionForm({
  courses: coursesProp,
  categories: categoriesProp,
  initialValues,
  onSubmit,
  submitLabel,
  isLoading = false,
}: QuestionFormProps) {
  const [courseList, setCourseList] = useState<CourseOption[]>(coursesProp || []);
  const [categoryList, setCategoryList] = useState<string[]>(() => {
    const base = categoriesProp && categoriesProp.length > 0 ? categoriesProp : DEFAULT_CATEGORIES;
    if (initialValues?.category && !base.includes(initialValues.category)) {
      return [...base, initialValues.category];
    }
    return base;
  });

  const [text, setText] = useState(initialValues?.text ?? "");
  const [options, setOptions] = useState<string[]>(
    initialValues?.options && initialValues.options.length >= 2
      ? initialValues.options
      : ["", "", "", ""]
  );
  const [correctIndex, setCorrectIndex] = useState(
    typeof initialValues?.correctIndex === "number" ? initialValues.correctIndex : 0
  );
  const [category, setCategory] = useState(initialValues?.category ?? "General");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">(() => {
    const diff = initialValues?.difficulty;
    if (diff === "Easy" || diff === "Medium" || diff === "Hard") return diff;
    return "Medium";
  });
  const [courseId, setCourseId] = useState<string>(() => {
    if (initialValues?.courseId) return initialValues.courseId;
    if (typeof initialValues?.course === "object" && initialValues.course?.id) {
      return initialValues.course.id;
    }
    return "";
  });
  const [isSaving, setIsSaving] = useState(false);

  // Fetch courses dynamically if not provided as a prop
  useEffect(() => {
    if (coursesProp && coursesProp.length > 0) {
      setCourseList(coursesProp);
    } else {
      let isMounted = true;
      fetch("/api/courses")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (isMounted && data?.courses) {
            setCourseList(
              data.courses.map((c: any) => ({
                id: c.id,
                code: c.code,
                title: c.title,
              }))
            );
          }
        })
        .catch((err) => console.error("Failed to load courses:", err));
      return () => {
        isMounted = false;
      };
    }
  }, [coursesProp]);

  // Fetch categories if not passed as prop
  useEffect(() => {
    if (!categoriesProp || categoriesProp.length === 0) {
      let isMounted = true;
      fetch("/api/questions")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (isMounted && data?.questions) {
            const extracted = Array.from(
              new Set(
                data.questions
                  .map((q: any) => q.category)
                  .filter((cat: any): cat is string => typeof cat === "string" && cat.trim().length > 0)
              )
            ) as string[];

            if (extracted.length > 0) {
              setCategoryList((prev) => {
                const combined = Array.from(new Set([...prev, ...extracted]));
                return combined;
              });
            }
          }
        })
        .catch(() => {});
      return () => {
        isMounted = false;
      };
    }
  }, [categoriesProp]);

  // Keep state synced with initialValues if they arrive asynchronously
  useEffect(() => {
    if (initialValues) {
      if (initialValues.text !== undefined) setText(initialValues.text);
      if (initialValues.options && initialValues.options.length >= 2) {
        setOptions(initialValues.options);
      }
      if (typeof initialValues.correctIndex === "number") {
        setCorrectIndex(initialValues.correctIndex);
      }
      if (initialValues.category) {
        setCategory(initialValues.category);
        setCategoryList((prev) =>
          prev.includes(initialValues.category!) ? prev : [...prev, initialValues.category!]
        );
      }
      if (
        initialValues.difficulty === "Easy" ||
        initialValues.difficulty === "Medium" ||
        initialValues.difficulty === "Hard"
      ) {
        setDifficulty(initialValues.difficulty);
      }
      if (initialValues.courseId) {
        setCourseId(initialValues.courseId);
      } else if (typeof initialValues.course === "object" && initialValues.course?.id) {
        setCourseId(initialValues.course.id);
      }
    }
  }, [initialValues]);

  // Ensure default courseId is selected once courseList is populated
  useEffect(() => {
    if (!courseId && courseList.length > 0) {
      if (typeof initialValues?.course === "string") {
        const matching = courseList.find(
          (c) => c.code === initialValues.course || c.id === initialValues.course
        );
        if (matching) {
          setCourseId(matching.id);
          return;
        }
      }
      setCourseId(courseList[0].id);
    }
  }, [courseList, courseId, initialValues?.course]);

  function updateOption(i: number, value: string) {
    setOptions((prev) => prev.map((o, idx) => (idx === i ? value : o)));
  }

  function addOption() {
    if (options.length < 6) setOptions((prev) => [...prev, ""]);
  }

  function removeOption(i: number) {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, idx) => idx !== i));
    if (correctIndex === i) {
      setCorrectIndex(0);
    } else if (correctIndex > i) {
      setCorrectIndex((prev) => prev - 1);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!courseId) return;

    const validCorrectIndex = Math.max(0, Math.min(correctIndex, options.length - 1));
    setIsSaving(true);
    try {
      await onSubmit({
        text: text.trim(),
        options: options.map((opt) => opt.trim()),
        correctIndex: validCorrectIndex,
        category: category.trim() || "General",
        difficulty,
        courseId,
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card>
        <Input
          label="Question text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type the question here..."
          required
        />
      </Card>

      <Card>
        <p className="text-label-md text-heading-text mb-3">Answer options</p>
        <p className="text-body-sm text-muted-text mb-4">Click the circle to mark the correct answer.</p>
        <div className="flex flex-col gap-3">
          {options.map((opt, i) => (
            <div key={i} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCorrectIndex(i)}
                aria-label={`Mark option ${i + 1} correct`}
              >
                {correctIndex === i ? (
                  <CheckCircle2 className="h-5 w-5 text-success" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-text" />
                )}
              </button>
              <input
                value={opt}
                onChange={(e) => updateOption(i, e.target.value)}
                placeholder={`Option ${i + 1}`}
                className="flex-1 rounded-input border border-border-subtle px-4 py-2.5 text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
                required
              />
              {options.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeOption(i)}
                  className="text-muted-text hover:text-error"
                  aria-label="Remove option"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        {options.length < 6 && (
          <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={addOption}>
            <Plus className="h-4 w-4" /> Add option
          </Button>
        )}
      </Card>

      <Card>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="text-label-md text-heading-text mb-1.5 block">Course</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full rounded-input border border-border-subtle px-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40"
              required
            >
              {courseList.length === 0 ? (
                <option value="" disabled>Loading courses...</option>
              ) : (
                courseList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}{c.title ? ` – ${c.title}` : ""}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="text-label-md text-heading-text mb-1.5 block">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-input border border-border-subtle px-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40"
            >
              {categoryList.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-label-md text-heading-text mb-1.5 block">Difficulty</label>
            <div className="flex gap-1 bg-surface-container-low rounded-button p-1">
              {(["Easy", "Medium", "Hard"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={clsx(
                    "flex-1 px-2 py-1.5 rounded-button text-label-sm transition-colors",
                    difficulty === d ? "bg-white text-primary shadow-level-1" : "text-muted-text"
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <Button
        type="submit"
        size="lg"
        className="self-start"
        isLoading={isSaving || isLoading}
        disabled={courseList.length === 0}
      >
        {submitLabel}
      </Button>
    </form>
  );
}
