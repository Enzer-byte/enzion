import { TutorLayout } from "@/components/layout/TutorLayout";
import { ToastProvider } from "@/components/ui/Toast";

export default function TutorGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <TutorLayout>{children}</TutorLayout>
    </ToastProvider>
  );
}
