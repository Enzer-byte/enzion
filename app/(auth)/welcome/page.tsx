import Link from "next/link";
import { GraduationCap, ClipboardCheck, TrendingUp } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/Button";

// 2. WELCOME SCREEN
export default function WelcomePage() {
  const points = [
    { icon: GraduationCap, text: "Practice with real course-based CBT questions" },
    { icon: ClipboardCheck, text: "Take timed mock exams that feel like the real thing" },
    { icon: TrendingUp, text: "Track your progress and see exactly where to improve" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background px-margin-mobile">
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full py-12">
        <Logo className="mb-10" />
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text mb-3">
          Welcome to Enzion
        </h1>
        <p className="text-body-lg text-muted-text mb-10">
          Your fellowship&rsquo;s practice platform for computer-based tests.
        </p>

        <div className="flex flex-col gap-5 mb-12">
          {points.map((p) => (
            <div key={p.text} className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-md bg-primary-light flex items-center justify-center shrink-0">
                <p.icon className="h-4.5 w-4.5 text-primary" strokeWidth={2} />
              </div>
              <p className="text-body-md text-body-text pt-1.5">{p.text}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <Link href="/register">
            <Button fullWidth size="lg">Create an account</Button>
          </Link>
          <Link href="/login">
            <Button fullWidth size="lg" variant="secondary">I already have an account</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
