import { StudentLayout } from "@/components/layout/StudentLayout";
import { ToastProvider } from "@/components/ui/Toast";

export default function StudentGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <StudentLayout>{children}</StudentLayout>
    </ToastProvider>
  );
}
