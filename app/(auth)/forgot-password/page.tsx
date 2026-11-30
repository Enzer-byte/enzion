"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

// 5. FORGOT PASSWORD SCREEN
export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSent(true);
    }, 900);
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we'll send you a reset link."
    >
      {!sent ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input label="Email address" type="email" placeholder="you@example.com" required />
          <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
            Send reset link
          </Button>
        </form>
      ) : (
        <div className="flex flex-col items-center text-center gap-4 py-4">
          <div className="h-14 w-14 rounded-full bg-success/10 flex items-center justify-center">
            <MailCheck className="h-6 w-6 text-success" />
          </div>
          <p className="text-body-md text-body-text">
            If an account exists for that email, a reset link is on its way.
          </p>
        </div>
      )}
      <Link href="/login" className="flex items-center justify-center gap-1.5 text-label-md text-primary hover:underline mt-6">
        <ArrowLeft className="h-4 w-4" /> Back to log in
      </Link>
    </AuthLayout>
  );
}
