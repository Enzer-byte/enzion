import { StudentTopNav } from "@/components/navigation/StudentTopNav";

export function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <StudentTopNav />
      <main className="container-max py-8">{children}</main>
    </div>
  );
}
