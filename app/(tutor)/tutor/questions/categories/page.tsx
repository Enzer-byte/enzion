"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Tag } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { questionCategories as initialCategories } from "@/lib/constants/tutor-mock-data";

// T6. QUESTION CATEGORIES SCREEN
export default function QuestionCategoriesPage() {
  const [categories, setCategories] = useState(initialCategories);
  const [showModal, setShowModal] = useState(false);
  const { show } = useToast();

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    if (!name) return;
    setCategories((prev) => [...prev, { id: `cat-${Date.now()}`, name, questionCount: 0 }]);
    setShowModal(false);
    show("Category added", "success");
  }

  function handleDelete(id: string) {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    show("Category removed", "info");
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link href="/tutor/questions" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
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

      <div className="flex flex-col gap-2">
        {categories.map((c) => (
          <Card key={c.id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-md bg-primary-light flex items-center justify-center">
                <Tag className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-label-md text-heading-text">{c.name}</p>
                <p className="text-body-sm text-muted-text">{c.questionCount} questions</p>
              </div>
            </div>
            <button onClick={() => handleDelete(c.id)} className="text-muted-text hover:text-error" aria-label="Delete category">
              <Trash2 className="h-4 w-4" />
            </button>
          </Card>
        ))}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New category">
        <form onSubmit={handleAdd} className="flex flex-col gap-4">
          <Input name="name" label="Category name" placeholder="e.g. Geometry" required />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" fullWidth onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" fullWidth>Add category</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
