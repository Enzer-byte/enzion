"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Bell, User } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Checkbox } from "@/components/ui/Checkbox";
import { useToast } from "@/components/ui/Toast";

// 24. ACCOUNT SETTINGS SCREEN (security, change password, preferences)
export default function AccountSettingsPage() {
  const { show } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [user, setUser] = useState<{ id?: string; name: string; email: string; role: string } | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            const userData = data.user || {
              id: data.id,
              name: data.name,
              email: data.email,
              role: data.role,
            };
            setUser(userData);
            setName(userData.name || "");
            setEmail(userData.email || "");
          }
        }
      } catch (err) {
        console.error("Failed to load user settings:", err);
      }
    }

    fetchUser();

    return () => {
      isMounted = false;
    };
  }, []);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      show("Settings saved", "success");
    }, 700);
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Link href="/profile" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to profile
      </Link>

      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Account settings</h1>

      <Card>
        <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
          <h2 className="text-headline-sm text-heading-text flex items-center gap-2">
            <User className="h-4.5 w-4.5 text-primary" /> Profile information
          </h2>
          {user?.role && (
            <Badge tone="primary">
              {user.role}
            </Badge>
          )}
        </div>
        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          <Input
            label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
          <Input
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
          />
          <Button type="submit" className="self-start" isLoading={isSaving}>Save changes</Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-headline-sm text-heading-text flex items-center gap-2 mb-5">
          <Lock className="h-4.5 w-4.5 text-primary" /> Security
        </h2>
        <form className="flex flex-col gap-4">
          <Input label="Current password" type="password" placeholder="Enter current password" />
          <Input label="New password" type="password" placeholder="At least 8 characters" />
          <Input label="Confirm new password" type="password" placeholder="Re-enter new password" />
          <Button type="submit" variant="secondary" className="self-start">Update password</Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-headline-sm text-heading-text flex items-center gap-2 mb-5">
          <Bell className="h-4.5 w-4.5 text-primary" /> Notification preferences
        </h2>
        <div className="flex flex-col gap-4">
          <Checkbox label="Email me when a new exam is available" defaultChecked />
          <Checkbox label="Email me when a result is published" defaultChecked />
          <Checkbox label="Remind me if I haven't practiced in 5+ days" defaultChecked />
        </div>
      </Card>
    </div>
  );
}
