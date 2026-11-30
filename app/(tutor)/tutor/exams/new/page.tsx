"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Shuffle, ListChecks, Settings2, Eye, Rocket } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Checkbox, Radio } from "@/components/ui/Checkbox";
import { useToast } from "@/components/ui/Toast";
import { tutorCourses, tutorQuestionBank } from "@/lib/constants/tutor-mock-data";
import { clsx } from "clsx";

type Step = "course" | "questions" | "settings" | "preview";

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

  // Step 1 — course
  const [courseId, setCourseId] = useState(tutorCourses[0].id);
  const course = tutorCourses.find((c) => c.id === courseId)!;

  // Step 2 — questions
  const [selectionMode, setSelectionMode] = useState<"random" | "manual">("random");
  const [randomCount, setRandomCount] = useState(20);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const courseQuestions = useMemo(
    () => tutorQuestionBank.filter((q) => q.course === course.code),
    [course.code]
  );

  function toggleQuestion(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  // Step 3 — settings
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(45);
  const [passingScore, setPassingScore] = useState(50);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [availableNow, setAvailableNow] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);

  const questionCount = selectionMode === "random" ? randomCount : selectedIds.size;

  const stepIndex = steps.findIndex((s) => s.key === step);

  function goNext() {
    const idx = steps.findIndex((s) => s.key === step);
    if (idx < steps.length - 1) setStep(steps[idx + 1].key);
  }
  function goBack() {
    const idx = steps.findIndex((s) => s.key === step);
    if (idx > 0) setStep(steps[idx - 1].key);
  }

  function handlePublish() {
    setIsPublishing(true);
    setTimeout(() => {
      setIsPublishing(false);
      show(`"${title || "Untitled exam"}" published`, "success");
      router.push("/tutor/exams");
    }, 1000);
  }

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
          <div className="flex flex-col gap-2">
            {tutorCourses.map((c) => (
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
                  <p className="text-body-sm text-muted-text">{c.code} &middot; {c.questionCount} questions available</p>
                </div>
              </label>
            ))}
          </div>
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

          {selectionMode === "random" ? (
            <div className="max-w-xs">
              <Input
                label="Number of random questions"
                type="number"
                min={1}
                max={courseQuestions.length}
                value={randomCount}
                onChange={(e) => setRandomCount(Number(e.target.value))}
                hint={`${courseQuestions.length} questions available in ${course.code}`}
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
                      <Badge tone="neutral">{q.category}</Badge>
                      <Badge tone="neutral">{q.difficulty}</Badge>
                    </div>
                  </div>
                </label>
              ))}
              <p className="text-body-sm text-muted-text mt-1">{selectedIds.size} question{selectedIds.size !== 1 ? "s" : ""} selected</p>
            </div>
          )}
        </Card>
      )}

      {/* Step 3: Settings */}
      {step === "settings" && (
        <Card className="flex flex-col gap-5">
          <h2 className="text-headline-sm text-heading-text">Exam settings</h2>
          <Input label="Exam title" placeholder="e.g. Algebra & Functions Mock Test" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Duration (minutes)" type="number" min={5} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
            <Input label="Passing score (%)" type="number" min={0} max={100} value={passingScore} onChange={(e) => setPassingScore(Number(e.target.value))} />
          </div>
          <Checkbox label="Shuffle question order per student" checked={shuffleQuestions} onChange={(e) => setShuffleQuestions(e.target.checked)} />
          <div>
            <p className="text-label-md text-heading-text mb-2">Availability</p>
            <div className="flex gap-1 bg-surface-container-low rounded-button p-1 w-fit">
              {[{ v: true, label: "Available now" }, { v: false, label: "Schedule later" }].map((o) => (
                <button
                  key={o.label}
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
            <div className="flex justify-between"><span className="text-muted-text">Title</span><span className="text-heading-text font-medium">{title || "Untitled exam"}</span></div>
            <div className="flex justify-between"><span className="text-muted-text">Course</span><span>{course.title}</span></div>
            <div className="flex justify-between"><span className="text-muted-text">Questions</span><span>{questionCount} ({selectionMode})</span></div>
            <div className="flex justify-between"><span className="text-muted-text">Duration</span><span>{duration} minutes</span></div>
            <div className="flex justify-between"><span className="text-muted-text">Passing score</span><span>{passingScore}%</span></div>
            <div className="flex justify-between"><span className="text-muted-text">Shuffle order</span><span>{shuffleQuestions ? "Yes" : "No"}</span></div>
            <div className="flex justify-between"><span className="text-muted-text">Availability</span><span>{availableNow ? "Available immediately" : "Scheduled"}</span></div>
          </div>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={goBack} disabled={stepIndex === 0}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        {step === "preview" ? (
          <Button onClick={handlePublish} isLoading={isPublishing}>
            <Rocket className="h-4 w-4" /> Publish exam
          </Button>
        ) : (
          <Button onClick={goNext}>
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
