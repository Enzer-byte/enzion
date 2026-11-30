"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Tag, FolderOpen } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

interface CategoryItem {
  id: string;
  name: string;
  questionCount: number;
}

// T6. QUESTION CATEGORIES SCREEN
export default function QuestionCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { show } = useToast();

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/questions");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data?.questions) {
            const counts: Record<string, number> = {};
            data.questions.forEach((q: any) => {
              const name = (q.category || "").trim();
              if (name) {
                counts[name] = (counts[name] || 0) + 1;
              }
            });

            const derived: CategoryItem[] = Object.entries(counts)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([name, count]) => ({
                id: name,
                name,
                questionCount: count,
              }));

            setCategories(derived);
          }
        } else {
          const err = await res.json().catch(() => ({}));
          show(err.error || "Failed to load categories", "error");
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
        show("Failed to load categories", "error");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, [show]);

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    if (!name) return;

    if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      show("A category with this name already exists", "info");
      setShowModal(false);
      return;
    }

    setCategories((prev) => [
      ...prev,
      { id: name, name, questionCount: 0 },
    ]);
    setShowModal(false);
    show("Category added", "success");
  }

  function handleDelete(id: string) {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    show("Category removed", "info");
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link
        href="/tutor/questions"
        className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit"
      >
        <ArrowLeft className="h-4 w-4" /> Back to question bank
      </Link>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Question categories</h1>
          <p className="text-body-md text-muted-text mt-1">Organize your question bank by topic.</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" /> New category
        </Button>
      </div>

      {isLoading ? (
        <div className="py-12 flex justify-center text-muted-text text-body-md">
          Loading categories...
        </div>
      ) : categories.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-12 text-center">
          <div className="h-12 w-12 rounded-full bg-primary-light flex items-center justify-center mb-3">
            <FolderOpen className="h-6 w-6 text-primary" />
          </div>
          <p className="text-headline-sm text-heading-text mb-1">No categories yet</p>
          <p className="text-body-sm text-muted-text mb-4 max-w-sm">
            Categories will appear here as you create questions, or you can add new categories now.
          </p>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="h-4 w-4" /> New category
          </Button>
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          {categories.map((c) => (
            <Card key={c.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-md bg-primary-light flex items-center justify-center">
                  <Tag className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-label-md text-heading-text">{c.name}</p>
                  <p className="text-body-sm text-muted-text">{c.questionCount} question{c.questionCount === 1 ? "" : "s"}</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(c.id)}
                className="text-muted-text hover:text-error"
                aria-label="Delete category"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New category">
        <form onSubmit={handleAdd} className="flex flex-col gap-4">
          <Input name="name" label="Category name" placeholder="e.g. Geometry" required />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" fullWidth onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" fullWidth>
              Add category
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
