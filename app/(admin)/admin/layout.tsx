import { AdminLayout } from "@/components/layout/AdminLayout";
import { ToastProvider } from "@/components/ui/Toast";

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AdminLayout>{children}</AdminLayout>
    </ToastProvider>
  );
}
