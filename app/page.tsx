import Link from "next/link";
import { Logo } from "@/components/common/Logo";

// 1. SPLASH SCREEN
export default function SplashPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-margin-mobile">
      <div className="flex flex-col items-center gap-6 animate-in fade-in zoom-in-95 duration-500">
        <div className="h-20 w-20 rounded-2xl bg-primary-container flex items-center justify-center text-white text-display-lg font-bold shadow-level-2">
          E
        </div>
        <Logo size="lg" />
        <p className="text-body-md text-muted-text text-center max-w-xs">
          Practice. Assess. Improve.
        </p>
      </div>
      <Link
        href="/welcome"
        className="mt-12 text-label-md text-primary hover:underline"
      >
        Continue →
      </Link>
    </div>
  );
}
