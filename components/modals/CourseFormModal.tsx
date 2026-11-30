"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export interface CourseFormValues {
  code: string;
  title: string;
  description?: string;
}

// T3. CREATE / EDIT COURSE SCREEN (modal)
export function CourseFormModal({
  open,
  onClose,
  onSave,
  initialValues,
  mode = "create",
}: {
  open: boolean;
  onClose: () => void;
  onSave: (values: CourseFormValues) => void;
  initialValues?: CourseFormValues;
  mode?: "create" | "edit";
}) {
  const [isSaving, setIsSaving] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      onSave({
        code: String(form.get("code") || ""),
        title: String(form.get("title") || ""),
        description: String(form.get("description") || ""),
      });
    }, 300);
  }

  return (
    <Modal open={open} onClose={onClose} title={mode === "create" ? "Create a new course" : "Edit course"}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input name="code" label="Course code" placeholder="e.g. MTH 101" defaultValue={initialValues?.code} required />
        <Input name="title" label="Course title" placeholder="e.g. Elementary Mathematics I" defaultValue={initialValues?.title} required />
        <Input name="description" label="Description (optional)" placeholder="e.g. Introductory calculus and algebra" defaultValue={initialValues?.description} />
        <div className="flex gap-3 mt-2">
          <Button type="button" variant="secondary" fullWidth onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" fullWidth isLoading={isSaving}>
            {mode === "create" ? "Create course" : "Save changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
