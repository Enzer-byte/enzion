"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";

// 4. REGISTER SCREEN
export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push("/verify-email");
    }, 900);
  }

  return (
    <AuthLayout title="Create your account" subtitle="Join your fellowship's CBT practice program.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input label="Full name" placeholder="Grace Adeyemi" required />
        <Input label="Email address" type="email" placeholder="you@example.com" required />
        <Input label="Password" type="password" placeholder="At least 8 characters" required hint="Use 8+ characters with a mix of letters and numbers." />
        <Checkbox label="I agree to the Terms and Privacy Policy" required />
        <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
          Create account
        </Button>
      </form>
      <p className="text-body-sm text-muted-text text-center mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
