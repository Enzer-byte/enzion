"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Shuffle, ListChecks, Settings2, Eye, Rocket, Save } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Checkbox, Radio } from "@/components/ui/Checkbox";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { clsx } from "clsx";

type Step = "course" | "questions" | "settings" | "preview";

interface CourseOption {
  id: string;
  code: string;
  title: string;
  questionCount?: number;
}

interface QuestionItem {
  id: string;
  courseId: string;
  text: string;
  options: unknown;
  category?: string | null;
  difficulty?: string | null;
}

const steps: { key: Step; label: string; icon: typeof ListChecks }[] = [
  { key: "course", label: "Select course", icon: ListChecks },
  { key: "questions", label: "Choose questions", icon: Shuffle },
  { key: "settings", label: "Exam settings", icon: Settings2 },
  { key: "preview", label: "Preview & publish", icon: Eye },
];

// T9-T13. EXAM BUILDER WIZARD (select course -> choose questions -> settings -> preview -> publish)
export default function ExamBuilderPage() {
  const router = useRouter();
  const { show } = useToast();
  const [step, setStep] = useState<Step>("course");

  // Step 1 — courses
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [courseId, setCourseId] = useState("");

  // Step 2 — questions
  const [courseQuestions, setCourseQuestions] = useState<QuestionItem[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [selectionMode, setSelectionMode] = useState<"random" | "manual">("random");
  const [randomCount, setRandomCount] = useState(20);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Step 3 — settings
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(45);
  const [passingScore, setPassingScore] = useState(50);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [availableNow, setAvailableNow] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === courseId),
    [courses, courseId]
  );

  // Fetch tutor's courses
  useEffect(() => {
    let active = true;
    async function loadCourses() {
      try {
        setIsLoadingCourses(true);
        const res = await fetch("/api/courses");
        if (!res.ok) throw new Error("Failed to load courses");
        const data = await res.json();
        const courseList: CourseOption[] = data.courses || [];
        if (active) {
          setCourses(courseList);
          // Preselect from URL if available, otherwise first course
          const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
          const paramId = params.get("courseId");
          if (paramId && courseList.some((c) => c.id === paramId)) {
            setCourseId(paramId);
          } else if (courseList.length > 0) {
            setCourseId(courseList[0].id);
          }
        }
      } catch (err) {
        console.error("Load courses error:", err);
        if (active) show("Could not load your courses", "error");
      } finally {
        if (active) setIsLoadingCourses(false);
      }
    }
    loadCourses();
    return () => {
      active = false;
    };
  }, [show]);

  // Fetch questions for selected course
  useEffect(() => {
    if (!courseId) return;
    let active = true;
    async function loadQuestions() {
      try {
        setIsLoadingQuestions(true);
        const res = await fetch(`/api/questions?courseId=${courseId}`);
        if (!res.ok) throw new Error("Failed to load questions");
        const data = await res.json();
        if (active) {
          const qs: QuestionItem[] = data.questions || [];
          setCourseQuestions(qs);
          setSelectedIds(new Set());
          setRandomCount(Math.min(20, Math.max(1, qs.length)));
        }
      } catch (err) {
        console.error("Load questions error:", err);
        if (active) show("Could not load questions for this course", "error");
      } finally {
        if (active) setIsLoadingQuestions(false);
      }
    }
    loadQuestions();
    return () => {
      active = false;
    };
  }, [courseId, show]);

  function toggleQuestion(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  const questionCount =
    selectionMode === "random"
      ? Math.min(randomCount, courseQuestions.length)
      : selectedIds.size;

  const stepIndex = steps.findIndex((s) => s.key === step);

  function goNext() {
    const idx = steps.findIndex((s) => s.key === step);
    if (idx === 0 && !courseId) {
      show("Please select a course first", "error");
      return;
    }
    if (idx === 2 && !title.trim()) {
      show("Please enter an exam title", "error");
      return;
    }
    if (idx < steps.length - 1) {
      setStep(steps[idx + 1].key);
    }
  }

  function goBack() {
    const idx = steps.findIndex((s) => s.key === step);
    if (idx > 0) setStep(steps[idx - 1].key);
  }

  const handleSaveExam = useCallback(
    async (publish: boolean) => {
      if (!title.trim()) {
        show("Please enter an exam title", "error");
        setStep("settings");
        return;
      }
      if (!courseId) {
        show("Please select a course", "error");
        setStep("course");
        return;
      }

      let questionIds: string[] = [];
      if (selectionMode === "manual") {
        questionIds = Array.from(selectedIds);
      } else {
        const count = Math.min(Math.max(1, randomCount), courseQuestions.length);
        const shuffled = [...courseQuestions].sort(() => 0.5 - Math.random());
        questionIds = shuffled.slice(0, count).map((q) => q.id);
      }

      try {
        setIsSubmitting(true);
        const res = await fetch("/api/exams", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseId,
            title: title.trim(),
            description: description.trim() || null,
            durationMinutes: Number(duration),
            passPercentage: Number(passingScore),
            passingScore: Number(passingScore),
            questionIds,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          show(data.error || "Failed to create exam", "error");
          return;
        }

        const newExamId = data.exam.id;

        if (publish) {
          const pubRes = await fetch(`/api/exams/${newExamId}/publish`, {
            method: "POST",
          });
          if (!pubRes.ok) {
            const pubData = await pubRes.json();
            show(pubData.error || "Exam created as draft, but publish failed", "error");
            router.push("/tutor/exams");
            return;
          }
          show(`"${title}" published successfully`, "success");
        } else {
          show(`"${title}" saved as draft`, "success");
        }

        router.push("/tutor/exams");
      } catch (err) {
        console.error("Save exam error:", err);
        show("Network error while creating exam", "error");
      } finally {
        setIsSubmitting(false);
      }
    },
    [title, courseId, selectionMode, selectedIds, randomCount, courseQuestions, description, duration, passingScore, router, show]
  );

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <Link href="/tutor/exams" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to exams
      </Link>

      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Create a new exam</h1>

      {/* Stepper */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s.key} className="flex items-center gap-2 flex-1">
            <div
              className={clsx(
                "h-8 w-8 rounded-full flex items-center justify-center text-label-sm shrink-0 transition-colors",
                i < stepIndex ? "bg-primary-container text-white" : i === stepIndex ? "bg-primary-container text-white" : "bg-surface-container-low text-muted-text"
              )}
            >
              {i < stepIndex ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={clsx("text-body-sm hidden sm:block", i === stepIndex ? "text-heading-text font-medium" : "text-muted-text")}>
              {s.label}
            </span>
            {i < steps.length - 1 && <div className="flex-1 h-px bg-border-subtle" />}
          </div>
        ))}
      </div>

      {/* Step 1: Select course */}
      {step === "course" && (
        <Card>
          <h2 className="text-headline-sm text-heading-text mb-4">Which course is this exam for?</h2>
          {isLoadingCourses ? (
            <div className="flex flex-col gap-2">
              {[1, 2, 3].map((n) => (
                <div key={n} className="p-4 border border-border-subtle rounded-md flex justify-between items-center">
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-5 w-5 rounded-full" />
                </div>
              ))}
            </div>
          ) : courses.length > 0 ? (
            <div className="flex flex-col gap-2">
              {courses.map((c) => (
                <label
                  key={c.id}
                  className={clsx(
                    "flex items-center gap-3 rounded-md border p-4 cursor-pointer transition-colors",
                    courseId === c.id ? "border-primary-container bg-primary-light" : "border-border-subtle hover:bg-surface-container-low"
                  )}
                >
                  <Radio name="course" checked={courseId === c.id} onChange={() => setCourseId(c.id)} />
                  <div>
                    <p className="text-label-md text-heading-text">{c.title}</p>
                    <p className="text-body-sm text-muted-text">
                      {c.code} {c.questionCount !== undefined ? `· ${c.questionCount} questions available` : ""}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ListChecks}
              title="No courses found"
              description="You need to create a course before creating an exam."
              actionLabel="Create a course"
              onAction={() => router.push("/tutor/courses")}
            />
          )}
        </Card>
      )}

      {/* Step 2: Choose questions */}
      {step === "questions" && (
        <Card>
          <h2 className="text-headline-sm text-heading-text mb-4">Choose questions</h2>
          <div className="flex gap-1 bg-surface-container-low rounded-button p-1 w-fit mb-5">
            {(["random", "manual"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setSelectionMode(m)}
                className={clsx(
                  "px-4 py-1.5 rounded-button text-label-md capitalize transition-colors",
                  selectionMode === m ? "bg-white text-primary shadow-level-1" : "text-muted-text"
                )}
              >
                {m}
              </button>
            ))}
          </div>

          {isLoadingQuestions ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="p-3 border border-border-subtle rounded-md flex gap-3">
                  <Skeleton className="h-5 w-5 rounded" />
                  <div className="flex-1 flex flex-col gap-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : courseQuestions.length === 0 ? (
            <div className="p-4 rounded-md bg-surface-container-low border border-border-subtle text-center">
              <p className="text-body-md text-muted-text">
                No questions found in the question bank for {selectedCourse?.code || "this course"}.
              </p>
              <p className="text-body-sm text-muted-text mt-1">
                You can create questions later in Question Bank, or proceed to configure the exam structure now.
              </p>
            </div>
          ) : selectionMode === "random" ? (
            <div className="max-w-xs">
              <Input
                label="Number of random questions"
                type="number"
                min={1}
                max={courseQuestions.length}
                value={randomCount}
                onChange={(e) => setRandomCount(Number(e.target.value))}
                hint={`${courseQuestions.length} questions available in ${selectedCourse?.code || "course"}`}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {courseQuestions.map((q) => (
                <label key={q.id} className="flex items-start gap-3 rounded-md border border-border-subtle p-3.5 cursor-pointer hover:bg-surface-container-low">
                  <Checkbox checked={selectedIds.has(q.id)} onChange={() => toggleQuestion(q.id)} />
                  <div className="flex-1">
                    <p className="text-body-sm text-body-text">{q.text}</p>
                    <div className="flex gap-2 mt-1.5">
                      {q.category && <Badge tone="neutral">{q.category}</Badge>}
                      {q.difficulty && <Badge tone="neutral">{q.difficulty}</Badge>}
                    </div>
                  </div>
                </label>
              ))}
              <p className="text-body-sm text-muted-text mt-1">
                {selectedIds.size} question{selectedIds.size !== 1 ? "s" : ""} selected
              </p>
            </div>
          )}
        </Card>
      )}

      {/* Step 3: Settings */}
      {step === "settings" && (
        <Card className="flex flex-col gap-5">
          <h2 className="text-headline-sm text-heading-text">Exam settings</h2>
          <Input
            label="Exam title"
            placeholder="e.g. Algebra & Functions Mock Test"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            label="Description (optional)"
            placeholder="e.g. Mid-term assessment covering chapters 1 through 4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Duration (minutes)"
              type="number"
              min={5}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
            />
            <Input
              label="Passing score (%)"
              type="number"
              min={0}
              max={100}
              value={passingScore}
              onChange={(e) => setPassingScore(Number(e.target.value))}
            />
          </div>
          <Checkbox
            label="Shuffle question order per student"
            checked={shuffleQuestions}
            onChange={(e) => setShuffleQuestions(e.target.checked)}
          />
          <div>
            <p className="text-label-md text-heading-text mb-2">Availability</p>
            <div className="flex gap-1 bg-surface-container-low rounded-button p-1 w-fit">
              {[{ v: true, label: "Available now" }, { v: false, label: "Schedule later" }].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  onClick={() => setAvailableNow(o.v)}
                  className={clsx(
                    "px-3.5 py-1.5 rounded-button text-label-md transition-colors",
                    availableNow === o.v ? "bg-white text-primary shadow-level-1" : "text-muted-text"
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Step 4: Preview + publish */}
      {step === "preview" && (
        <Card>
          <h2 className="text-headline-sm text-heading-text mb-5">Preview</h2>
          <div className="flex flex-col gap-3 text-body-md text-body-text">
            <div className="flex justify-between">
              <span className="text-muted-text">Title</span>
              <span className="text-heading-text font-medium">{title || "Untitled exam"}</span>
            </div>
            {description && (
              <div className="flex justify-between">
                <span className="text-muted-text">Description</span>
                <span>{description}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-text">Course</span>
              <span>{selectedCourse?.title || "Not selected"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-text">Questions</span>
              <span>{questionCount} ({selectionMode})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-text">Duration</span>
              <span>{duration} minutes</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-text">Passing score</span>
              <span>{passingScore}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-text">Shuffle order</span>
              <span>{shuffleQuestions ? "Yes" : "No"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-text">Availability</span>
              <span>{availableNow ? "Available immediately" : "Scheduled"}</span>
            </div>
          </div>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Button variant="secondary" onClick={goBack} disabled={stepIndex === 0 || isSubmitting}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        {step === "preview" ? (
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={() => handleSaveExam(false)}
              disabled={isSubmitting}
            >
              <Save className="h-4 w-4" /> Save draft
            </Button>
            <Button
              onClick={() => handleSaveExam(true)}
              isLoading={isSubmitting}
            >
              <Rocket className="h-4 w-4" /> Publish exam
            </Button>
          </div>
        ) : (
          <Button onClick={goNext} disabled={step === "course" && courses.length === 0}>
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
