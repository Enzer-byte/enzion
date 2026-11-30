"use client";

import { CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

// 12. ENROLL CONFIRMATION SCREEN (modal)
export function EnrollConfirmModal({
  open,
  onClose,
  onConfirm,
  courseName,
  isLoading,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  courseName: string;
  isLoading?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Enroll in this course">
      <p className="text-body-md text-body-text mb-6">
        You&rsquo;re about to enroll in <span className="font-medium text-heading-text">{courseName}</span>.
        You&rsquo;ll get access to all mock exams and practice questions for this course.
      </p>
      <div className="flex gap-3">
        <Button variant="secondary" fullWidth onClick={onClose}>
          Cancel
        </Button>
        <Button fullWidth onClick={onConfirm} isLoading={isLoading}>
          <CheckCircle2 className="h-4 w-4" /> Confirm enrollment
        </Button>
      </div>
    </Modal>
  );
}
