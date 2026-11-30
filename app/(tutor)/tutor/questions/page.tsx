"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Plus, Upload, Pencil, Trash2, FileQuestion, Tag } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { useToast } from "@/components/ui/Toast";

interface CourseItem {
  id: string;
  code: string;
  title: string;
}

interface QuestionItem {
  id: string;
  courseId: string;
  authorId?: string;
  text: string;
  options: string[];
  correctIndex: number;
  category: string | null;
  difficulty: "Easy" | "Medium" | "Hard" | string | null;
  createdAt: string;
  course?: {
    id: string;
    code: string;
    title: string;
  };
}

const difficultyTone = {
  Easy: "success",
  Medium: "warning",
  Hard: "error",
} as const;

// T4. QUESTION BANK LIST SCREEN (with search, category, difficulty, and course filters)
export default function QuestionBankPage() {
  const router = useRouter();
  const { show } = useToast();

  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [query, setQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setIsLoading(true);
      try {
        const [questionsRes, coursesRes] = await Promise.all([
          fetch("/api/questions"),
          fetch("/api/courses"),
        ]);

        if (questionsRes.ok && coursesRes.ok) {
          const [qData, cData] = await Promise.all([
            questionsRes.json(),
            coursesRes.json(),
          ]);

          if (isMounted) {
            setQuestions(qData.questions || []);
            setCourses(cData.courses || []);
          }
        } else {
          if (!questionsRes.ok) {
            const errData = await questionsRes.json().catch(() => ({}));
            show(errData.error || "Failed to load questions", "error");
          }
          if (!coursesRes.ok) {
            const errData = await coursesRes.json().catch(() => ({}));
            show(errData.error || "Failed to load courses", "error");
          }
        }
      } catch (err) {
        console.error("Failed to fetch questions/courses:", err);
        show("Failed to load question bank data", "error");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [show]);

  // Derive unique categories from questions dynamically
  const categories = useMemo(() => {
    const set = new Set<string>();
    questions.forEach((q) => {
      if (q.category && q.category.trim()) {
        set.add(q.category.trim());
      }
    });
    return Array.from(set).sort();
  }, [questions]);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      const matchesQuery = q.text.toLowerCase().includes(query.toLowerCase());
      const matchesCourse =
        selectedCourse === "all" ||
        q.courseId === selectedCourse ||
        q.course?.id === selectedCourse;
      const matchesCategory = category === "all" || q.category === category;
      const matchesDifficulty =
        difficulty === "all" ||
        q.difficulty?.toLowerCase() === difficulty.toLowerCase();
      return matchesQuery && matchesCourse && matchesCategory && matchesDifficulty;
    });
  }, [questions, query, selectedCourse, category, difficulty]);

  async function handleDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this question?")) {
      return;
    }

    setIsDeletingId(id);
    try {
      const res = await fetch(`/api/questions/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        show(data.error || "Failed to delete question", "error");
        return;
      }

      setQuestions((prev) => prev.filter((q) => q.id !== id));
      show("Question deleted", "info");
    } catch (err) {
      console.error("Error deleting question:", err);
      show("Failed to delete question", "error");
    } finally {
      setIsDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Question bank</h1>
          <p className="text-body-md text-muted-text mt-1">
            {isLoading ? "Loading questions..." : `${questions.length} questions across all your courses.`}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/tutor/questions/categories">
            <Button variant="secondary"><Tag className="h-4 w-4" /> Categories</Button>
          </Link>
          <Link href="/tutor/questions/bulk-upload">
            <Button variant="secondary"><Upload className="h-4 w-4" /> Bulk upload</Button>
          </Link>
          <Link href="/tutor/questions/new">
            <Button><Plus className="h-4 w-4" /> New question</Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions..."
            className="w-full rounded-input border border-border-subtle pl-9 pr-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
          />
        </div>
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="rounded-input border border-border-subtle px-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40"
        >
          <option value="all">All courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-input border border-border-subtle px-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="rounded-input border border-border-subtle px-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40"
        >
          <option value="all">All difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
      </div>

      {isLoading ? (
        <div className="py-12 flex justify-center text-muted-text text-body-md">
          Loading questions...
        </div>
      ) : filtered.length > 0 ? (
        <Table>
          <THead>
            <TH>Question</TH>
            <TH>Course</TH>
            <TH>Category</TH>
            <TH>Difficulty</TH>
            <TH>Actions</TH>
          </THead>
          <tbody>
            {filtered.map((q) => {
              const diffKey = (q.difficulty ?? "Medium") as keyof typeof difficultyTone;
              const tone = difficultyTone[diffKey] ?? "neutral";
              return (
                <TR key={q.id}>
                  <TD className="max-w-xs truncate text-heading-text">{q.text}</TD>
                  <TD>{q.course?.code || "—"}</TD>
                  <TD>{q.category || "—"}</TD>
                  <TD>
                    {q.difficulty ? (
                      <Badge tone={tone}>{q.difficulty}</Badge>
                    ) : (
                      <span className="text-muted-text text-body-sm">—</span>
                    )}
                  </TD>
                  <TD>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/tutor/questions/${q.id}/edit`}
                        className="text-muted-text hover:text-primary"
                        aria-label="Edit question"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(q.id)}
                        disabled={isDeletingId === q.id}
                        className="text-muted-text hover:text-error disabled:opacity-50"
                        aria-label="Delete question"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </TD>
                </TR>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <EmptyState
          icon={FileQuestion}
          title="No questions found"
          description="Try a different filter, or add a new question to your bank."
          actionLabel="New question"
          onAction={() => router.push("/tutor/questions/new")}
        />
      )}
    </div>
  );
}
