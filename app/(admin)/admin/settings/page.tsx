"use client";

import { useEffect, useState } from "react";
import { Settings, Shield, Mail, User, Lock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Checkbox } from "@/components/ui/Checkbox";
import { useToast } from "@/components/ui/Toast";

// A10. SYSTEM SETTINGS SCREEN
export default function AdminSettingsPage() {
  const { show } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchProfile() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          const profile = data.user || data;
          if (isMounted && profile) {
            setName(profile.name || "");
            setEmail(profile.email || "");
            setRole(profile.role || "");
          }
        }
      } catch (err) {
        console.error("Failed to load admin profile:", err);
      }
    }

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) {
        show(data.error || "Failed to save profile", "error");
        return;
      }
      if (data.user) {
        setName(data.user.name || "");
      }
      show("Profile saved", "success");
    } catch {
      show("Unable to save profile", "error");
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handlePasswordUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      show("New passwords do not match", "error");
      return;
    }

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
      setConfirmPassword("");
      show("Password updated", "success");
    } catch {
      show("Unable to update password", "error");
    } finally {
      setIsUpdatingPassword(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">System settings</h1>

      <Card>
        <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
          <h2 className="text-headline-sm text-heading-text flex items-center gap-2">
            <User className="h-4.5 w-4.5 text-primary" /> Profile information
          </h2>
          {role && <Badge tone="primary">{role}</Badge>}
        </div>
        <form className="flex flex-col gap-4" onSubmit={handleProfileSave}>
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
          <Button type="submit" className="self-start" isLoading={isSavingProfile}>Save changes</Button>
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
          <Input
            label="Confirm new password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
          />
          <Button type="submit" variant="secondary" className="self-start" isLoading={isUpdatingPassword}>
            Update password
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-headline-sm text-heading-text flex items-center gap-2 mb-5">
          <Settings className="h-4.5 w-4.5 text-primary" /> Platform information
        </h2>
        <div className="flex flex-col gap-4">
          <Input label="Platform name" defaultValue="Enzion" readOnly />
          <Input label="Fellowship name" defaultValue="Enzion Christian Fellowship CBT Program" readOnly />
        </div>
      </Card>

      <Card>
        <h2 className="text-headline-sm text-heading-text flex items-center gap-2 mb-5">
          <Shield className="h-4.5 w-4.5 text-primary" /> Access control
        </h2>
        <div className="flex flex-col gap-4">
          <Checkbox label="Require admin approval for new tutor accounts" defaultChecked />
          <Checkbox label="Allow students to self-register" defaultChecked />
          <Checkbox label="Require email verification before first login" defaultChecked />
        </div>
      </Card>

      <Card>
        <h2 className="text-headline-sm text-heading-text flex items-center gap-2 mb-5">
          <Mail className="h-4.5 w-4.5 text-primary" /> Email notifications
        </h2>
        <div className="flex flex-col gap-4">
          <Checkbox label="Notify admins of new tutor sign-ups" defaultChecked />
          <Checkbox label="Send weekly platform summary to admins" defaultChecked />
        </div>
      </Card>
    </div>
  );
}
