"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/Button";

// 7. EMAIL VERIFICATION SCREEN
export default function VerifyEmailPage() {
  const router = useRouter();
  const [isResending, setIsResending] = useState(false);

  function handleResend() {
    setIsResending(true);
    setTimeout(() => setIsResending(false), 1200);
  }

  function handleContinue() {
    router.push("/verify-success");
  }

  return (
    <AuthLayout title="Check your email" subtitle="We sent a verification link to your inbox.">
      <div className="flex flex-col items-center text-center gap-5 py-4">
        <div className="h-16 w-16 rounded-full bg-primary-light flex items-center justify-center">
          <Mail className="h-7 w-7 text-primary" />
        </div>
        <p className="text-body-md text-body-text">
          Click the link in the email to verify your account. Didn&rsquo;t get it? Check spam, or resend below.
        </p>
        <Button variant="secondary" fullWidth onClick={handleResend} isLoading={isResending}>
          Resend email
        </Button>
        {/* Prototype-only shortcut so the flow can be clicked through end-to-end */}
        <Button variant="ghost" fullWidth onClick={handleContinue}>
          I&rsquo;ve verified — continue
        </Button>
      </div>
    </AuthLayout>
  );
}
