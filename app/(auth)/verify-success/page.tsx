import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/Button";

// 8. SUCCESS CONFIRMATION SCREEN
export default function VerifySuccessPage() {
  return (
    <AuthLayout title="You're all set" subtitle="Your account is verified and ready to go.">
      <div className="flex flex-col items-center text-center gap-5 py-4">
        <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8 text-success" />
        </div>
        <p className="text-body-md text-body-text">
          Welcome to Enzion. You can now browse courses and start practicing.
        </p>
        <Link href="/dashboard" className="w-full">
          <Button fullWidth size="lg">Go to dashboard</Button>
        </Link>
      </div>
    </AuthLayout>
  );
}
