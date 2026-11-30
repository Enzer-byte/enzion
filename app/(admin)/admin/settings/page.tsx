"use client";

import { useState } from "react";
import { Settings, Shield, Mail } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { useToast } from "@/components/ui/Toast";

// A10. SYSTEM SETTINGS SCREEN
export default function AdminSettingsPage() {
  const { show } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      show("System settings saved", "success");
    }, 700);
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">System settings</h1>

      <Card>
        <h2 className="text-headline-sm text-heading-text flex items-center gap-2 mb-5">
          <Settings className="h-4.5 w-4.5 text-primary" /> Platform information
        </h2>
        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          <Input label="Platform name" defaultValue="Enzion" />
          <Input label="Fellowship name" defaultValue="Enzion Christian Fellowship CBT Program" />
          <Button type="submit" className="self-start" isLoading={isSaving}>Save changes</Button>
        </form>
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
