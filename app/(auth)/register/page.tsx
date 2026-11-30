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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role: "STUDENT" }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to create account.");
      }

      router.push("/verify-email");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Join your fellowship's CBT practice program.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input label="Full name" placeholder="Grace Adeyemi" required value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Email address" type="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Password" type="password" placeholder="At least 8 characters" required value={password} onChange={(e) => setPassword(e.target.value)} hint="Use 8+ characters with a mix of letters and numbers." />
        {error && <p className="text-body-sm text-error">{error}</p>}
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
