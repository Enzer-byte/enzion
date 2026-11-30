import { TutorSidebar } from "@/components/navigation/TutorSidebar";
import { TutorTopBar } from "@/components/navigation/TutorTopBar";

export function TutorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex">
      <TutorSidebar />
      <div className="flex-1 min-w-0">
        <TutorTopBar />
        <main className="max-w-[1280px] mx-auto px-margin-mobile lg:px-10 py-8">{children}</main>
      </div>
    </div>
  );
}
