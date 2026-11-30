"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";

// 3. LOGIN SCREEN
export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    // Mock auth — replace with real sign-in call once backend is wired up.
    setTimeout(() => {
      setIsLoading(false);
      router.push("/dashboard");
    }, 900);
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue your practice.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input label="Email address" type="email" placeholder="you@example.com" required />
        <Input label="Password" type="password" placeholder="Enter your password" required />
        <div className="flex items-center justify-between">
          <Checkbox label="Remember me" />
          <Link href="/forgot-password" className="text-label-md text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
          Log in
        </Button>
      </form>
      <p className="text-body-sm text-muted-text text-center mt-6">
        Don&rsquo;t have an account?{" "}
        <Link href="/register" className="text-primary hover:underline">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
}
