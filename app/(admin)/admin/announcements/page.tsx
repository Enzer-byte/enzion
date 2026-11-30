"use client";

import { useState } from "react";
import { Plus, Megaphone } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { announcements as initialAnnouncements } from "@/lib/constants/admin-mock-data";

// A9. ANNOUNCEMENTS SCREEN
export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [showModal, setShowModal] = useState(false);
  const { show } = useToast();

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setAnnouncements((prev) => [
      {
        id: `a-${Date.now()}`,
        title: String(form.get("title") || ""),
        body: String(form.get("body") || ""),
        audience: String(form.get("audience") || "All users"),
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        published: true,
      },
      ...prev,
    ]);
    setShowModal(false);
    show("Announcement published", "success");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Announcements</h1>
          <p className="text-body-md text-muted-text mt-1">Broadcast updates to your fellowship.</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" /> New announcement
        </Button>
      </div>

      {announcements.length > 0 ? (
        <div className="flex flex-col gap-3">
          {announcements.map((a) => (
            <Card key={a.id}>
              <div className="flex items-start justify-between flex-wrap gap-3 mb-2">
                <h3 className="text-headline-sm text-heading-text">{a.title}</h3>
                <div className="flex gap-2 shrink-0">
                  <Badge tone="neutral">{a.audience}</Badge>
                  <Badge tone={a.published ? "success" : "warning"}>{a.published ? "Published" : "Draft"}</Badge>
                </div>
              </div>
              <p className="text-body-md text-body-text mb-2">{a.body}</p>
              <p className="text-body-sm text-muted-text">{a.date}</p>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={Megaphone} title="No announcements yet" description="Post an update for your fellowship." actionLabel="New announcement" onAction={() => setShowModal(true)} />
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New announcement" maxWidth="max-w-lg">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input name="title" label="Title" placeholder="e.g. Platform maintenance this weekend" required />
          <div>
            <label className="text-label-md text-heading-text mb-1.5 block">Message</label>
            <textarea
              name="body"
              rows={4}
              required
              placeholder="Write your announcement..."
              className="w-full rounded-input border border-border-subtle px-4 py-3 text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
            />
          </div>
          <div>
            <label className="text-label-md text-heading-text mb-1.5 block">Audience</label>
            <select name="audience" className="w-full rounded-input border border-border-subtle px-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40">
              <option>All users</option>
              <option>Students</option>
              <option>Tutors</option>
            </select>
          </div>
          <div className="flex gap-3 mt-2">
            <Button type="button" variant="secondary" fullWidth onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" fullWidth>Publish</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
