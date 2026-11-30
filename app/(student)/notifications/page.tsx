"use client";

import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { notifications as initialNotifications } from "@/lib/constants/mock-data";
import { clsx } from "clsx";

// NOTIFICATION CENTER (shared system screen)
export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const unreadCount = notifications.filter((n) => n.unread).length;

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Notifications</h1>
          <p className="text-body-md text-muted-text mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </Button>
        )}
      </div>

      {notifications.length > 0 ? (
        <div className="flex flex-col gap-2">
          {notifications.map((n) => (
            <Card key={n.id} className={clsx("flex gap-3", n.unread && "bg-primary-light/40 border-primary-container/20")}>
              {n.unread && <span className="h-2 w-2 rounded-full bg-primary-container mt-2 shrink-0" />}
              <div className={!n.unread ? "pl-5" : ""}>
                <p className="text-label-md text-heading-text">{n.title}</p>
                <p className="text-body-sm text-body-text mt-0.5">{n.body}</p>
                <p className="text-body-sm text-muted-text mt-1.5">{n.time}</p>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={Bell} title="No notifications" description="You'll see updates about exams and results here." />
      )}
    </div>
  );
}
