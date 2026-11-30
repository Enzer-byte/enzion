"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Plus, Upload, Pencil, Trash2, FileQuestion, Tag } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { useToast } from "@/components/ui/Toast";
import { tutorQuestionBank as initialQuestions, questionCategories } from "@/lib/constants/tutor-mock-data";

const difficultyTone = { Easy: "success", Medium: "warning", Hard: "error" } as const;

// T4. QUESTION BANK LIST SCREEN (with search, category, difficulty filters)
export default function QuestionBankPage() {
  const [questions, setQuestions] = useState(initialQuestions);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const { show } = useToast();

  const filtered = questions.filter((q) => {
    const matchesQuery = q.text.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "all" || q.category === category;
    const matchesDifficulty = difficulty === "all" || q.difficulty === difficulty;
    return matchesQuery && matchesCategory && matchesDifficulty;
  });

  function handleDelete(id: string) {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    show("Question deleted", "info");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Question bank</h1>
          <p className="text-body-md text-muted-text mt-1">{questions.length} questions across all your courses.</p>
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
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-input border border-border-subtle px-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40"
        >
          <option value="all">All categories</option>
          {questionCategories.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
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

      {filtered.length > 0 ? (
        <Table>
          <THead>
            <TH>Question</TH>
            <TH>Course</TH>
            <TH>Category</TH>
            <TH>Difficulty</TH>
            <TH>Actions</TH>
          </THead>
          <tbody>
            {filtered.map((q) => (
              <TR key={q.id}>
                <TD className="max-w-xs truncate text-heading-text">{q.text}</TD>
                <TD>{q.course}</TD>
                <TD>{q.category}</TD>
                <TD>
                  <Badge tone={difficultyTone[q.difficulty]}>{q.difficulty}</Badge>
                </TD>
                <TD>
                  <div className="flex items-center gap-3">
                    <Link href={`/tutor/questions/${q.id}/edit`} className="text-muted-text hover:text-primary" aria-label="Edit question">
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button onClick={() => handleDelete(q.id)} className="text-muted-text hover:text-error" aria-label="Delete question">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState icon={FileQuestion} title="No questions found" description="Try a different filter, or add a new question to your bank." actionLabel="New question" onAction={() => {}} />
      )}
    </div>
  );
}
