"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

// 6. RESET PASSWORD SCREEN
export default function ResetPasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push("/verify-success");
    }, 900);
  }

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password you haven't used before.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input label="New password" type="password" placeholder="At least 8 characters" required />
        <Input label="Confirm new password" type="password" placeholder="Re-enter your password" required />
        <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
          Reset password
        </Button>
      </form>
    </AuthLayout>
  );
}
