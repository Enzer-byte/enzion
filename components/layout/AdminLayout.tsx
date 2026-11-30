import { AdminSidebar } from "@/components/navigation/AdminSidebar";
import { AdminTopBar } from "@/components/navigation/AdminTopBar";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <div className="flex-1 min-w-0">
        <AdminTopBar />
        <main className="max-w-[1280px] mx-auto px-margin-mobile lg:px-10 py-8">{children}</main>
      </div>
    </div>
  );
}
