"use client";

import { useState } from "react";
import { User, Lock, Bell } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { useToast } from "@/components/ui/Toast";
import { tutorUser } from "@/lib/constants/tutor-mock-data";

export default function TutorSettingsPage() {
  const { show } = useToast();
  const [isSaving, setIsSaving] = useState(false);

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
      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Account settings</h1>

      <Card>
        <h2 className="text-headline-sm text-heading-text flex items-center gap-2 mb-5">
          <User className="h-4.5 w-4.5 text-primary" /> Profile information
        </h2>
        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          <Input label="Full name" defaultValue={tutorUser.name} />
          <Input label="Email address" type="email" defaultValue={tutorUser.email} />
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
          <Button type="submit" variant="secondary" className="self-start">Update password</Button>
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
