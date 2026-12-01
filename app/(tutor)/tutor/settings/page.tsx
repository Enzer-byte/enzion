"use client";

import { useState, useEffect, useCallback } from "react";
import { User, Lock, Bell, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Checkbox } from "@/components/ui/Checkbox";
import { useToast } from "@/components/ui/Toast";

interface UserProfile {
  name: string;
  email: string;
  role: string;
}

export default function TutorSettingsPage() {
  const { show } = useToast();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("TUTOR");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        const profile = data.user || data;
        setUser(profile);
        setName(profile.name || "");
        setEmail(profile.email || "");
        setRole(profile.role || "TUTOR");
      } else {
        // Fallback to /api/auth/session
        const sessionRes = await fetch("/api/auth/session");
        if (sessionRes.ok) {
          const sessionData = await sessionRes.json();
          if (sessionData.user) {
            setUser(sessionData.user);
            setName(sessionData.user.name || "");
            setEmail(sessionData.user.email || "");
            setRole(sessionData.user.role || "TUTOR");
          }
        }
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
      show("Could not load account profile", "error");
    } finally {
      setIsLoading(false);
    }
  }, [show]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) {
        show(data.error || "Failed to save settings", "error");
        return;
      }
      if (data.user) {
        setUser(data.user);
        setName(data.user.name || "");
      }
      show("Settings saved successfully", "success");
    } catch {
      show("Unable to save settings", "error");
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePasswordUpdate(e: React.FormEvent) {
    e.preventDefault();
    setIsUpdatingPassword(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        show(data.error || "Failed to update password", "error");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      show("Password updated successfully", "success");
    } catch {
      show("Unable to update password", "error");
    } finally {
      setIsUpdatingPassword(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-body-md text-muted-text">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">
        Account settings
      </h1>

      <Card>
        <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
          <h2 className="text-headline-sm text-heading-text flex items-center gap-2">
            <User className="h-4.5 w-4.5 text-primary" /> Profile information
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-body-xs text-muted-text">Role:</span>
            <Badge tone="primary" className="uppercase text-label-xs font-semibold">
              {role}
            </Badge>
          </div>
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
            disabled
            placeholder="Your email address"
          />
          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" isLoading={isSaving}>
              Save changes
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="text-headline-sm text-heading-text flex items-center gap-2 mb-5">
          <Lock className="h-4.5 w-4.5 text-primary" /> Security
        </h2>
        <form className="flex flex-col gap-4" onSubmit={handlePasswordUpdate}>
          <Input
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
          />
          <Input
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 8 characters"
          />
          <Button type="submit" variant="secondary" className="self-start" isLoading={isUpdatingPassword}>
            Update password
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-headline-sm text-heading-text flex items-center gap-2 mb-5">
          <Bell className="h-4.5 w-4.5 text-primary" /> Notification preferences
        </h2>
        <div className="flex flex-col gap-4">
          <Checkbox label="Email me on new submissions" defaultChecked />
          <Checkbox label="Email me weekly performance summaries" defaultChecked />
          <Checkbox label="Alert me when students score below 50%" defaultChecked />
        </div>
      </Card>
    </div>
  );
}
