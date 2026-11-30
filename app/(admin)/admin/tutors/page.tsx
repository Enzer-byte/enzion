"use client";

import { useState } from "react";
import { Search, GraduationCap, Check, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { useToast } from "@/components/ui/Toast";
import { adminTutors as initialTutors } from "@/lib/constants/admin-mock-data";

const statusTone = { active: "success", pending: "warning", suspended: "error" } as const;

// A2. MANAGE TUTORS SCREEN
export default function AdminTutorsPage() {
  const [tutors, setTutors] = useState(initialTutors);
  const [query, setQuery] = useState("");
  const { show } = useToast();

  const filtered = tutors.filter((t) => t.name.toLowerCase().includes(query.toLowerCase()) || t.email.toLowerCase().includes(query.toLowerCase()));

  function approve(id: string) {
    setTutors((prev) => prev.map((t) => (t.id === id ? { ...t, status: "active" } : t)));
    show("Tutor approved", "success");
  }
  function suspend(id: string) {
    setTutors((prev) => prev.map((t) => (t.id === id ? { ...t, status: "suspended" } : t)));
    show("Tutor suspended", "info");
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Manage tutors</h1>
        <p className="text-body-md text-muted-text mt-1">{tutors.length} tutors on the platform.</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tutors..."
          className="w-full rounded-input border border-border-subtle pl-9 pr-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
        />
      </div>

      {filtered.length > 0 ? (
        <Table>
          <THead>
            <TH>Tutor</TH>
            <TH>Courses</TH>
            <TH>Students</TH>
            <TH>Joined</TH>
            <TH>Status</TH>
            <TH>Actions</TH>
          </THead>
          <tbody>
            {filtered.map((t) => (
              <TR key={t.id}>
                <TD>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={t.name} size="sm" />
                    <div>
                      <p className="text-heading-text font-medium">{t.name}</p>
                      <p className="text-body-sm text-muted-text">{t.email}</p>
                    </div>
                  </div>
                </TD>
                <TD>{t.courses}</TD>
                <TD>{t.students}</TD>
                <TD>{t.joined}</TD>
                <TD><Badge tone={statusTone[t.status]} className="capitalize">{t.status}</Badge></TD>
                <TD>
                  {t.status === "pending" ? (
                    <Button size="sm" onClick={() => approve(t.id)}>
                      <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                  ) : t.status === "active" ? (
                    <Button size="sm" variant="secondary" onClick={() => suspend(t.id)}>
                      <X className="h-3.5 w-3.5" /> Suspend
                    </Button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => approve(t.id)}>Reactivate</Button>
                  )}
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState icon={GraduationCap} title="No tutors found" description="Try a different search term." />
      )}
    </div>
  );
}
