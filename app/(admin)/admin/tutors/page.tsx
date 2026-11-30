"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, GraduationCap, Check, X, Shield, ArrowDownCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { useToast } from "@/components/ui/Toast";

type Tutor = {
  id: string;
  name: string;
  email: string;
  role: string;
  courses: number;
  students: number;
  status: "active" | "pending" | "suspended";
  joined: string;
};

const statusTone = { active: "success", pending: "warning", suspended: "error" } as const;

export default function AdminTutorsPage() {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState("");
  const { show } = useToast();

  const fetchTutors = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users?role=TUTOR");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.users)) {
          setTutors(data.users);
        }
      }
    } catch (err) {
      console.error("Failed to fetch tutors:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTutors();
  }, [fetchTutors]);

  const filtered = tutors.filter(
    (t) =>
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.email.toLowerCase().includes(query.toLowerCase())
  );

  function approve(id: string) {
    setTutors((prev) => prev.map((t) => (t.id === id ? { ...t, status: "active" } : t)));
    show("Tutor approved", "success");
  }

  function suspend(id: string) {
    setTutors((prev) => prev.map((t) => (t.id === id ? { ...t, status: "suspended" } : t)));
    show("Tutor suspended", "info");
  }

  async function handleRoleChange(id: string, newRole: "STUDENT" | "ADMIN") {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, role: newRole }),
      });
      if (!res.ok) {
        const err = await res.json();
        show(err.error || "Failed to update role", "error");
        return;
      }
      show(`Tutor role updated to ${newRole}`, "success");
      fetchTutors();
    } catch {
      show("Network error while updating role", "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Manage tutors</h1>
        <p className="text-body-md text-muted-text mt-1">
          {isLoading ? "Loading tutors..." : `${tutors.length} tutors on the platform.`}
        </p>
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
                <TD>
                  <Badge tone={statusTone[t.status] || "neutral"} className="capitalize">
                    {t.status}
                  </Badge>
                </TD>
                <TD>
                  <div className="flex items-center gap-2 flex-wrap">
                    {t.status === "pending" ? (
                      <Button size="sm" onClick={() => approve(t.id)}>
                        <Check className="h-3.5 w-3.5" /> Approve
                      </Button>
                    ) : t.status === "active" ? (
                      <Button size="sm" variant="secondary" onClick={() => suspend(t.id)}>
                        <X className="h-3.5 w-3.5" /> Suspend
                      </Button>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => approve(t.id)}>
                        Reactivate
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleRoleChange(t.id, "STUDENT")}
                      title="Demote to Student"
                    >
                      <ArrowDownCircle className="h-3.5 w-3.5" /> Demote
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleRoleChange(t.id, "ADMIN")}
                      title="Promote to Admin"
                    >
                      <Shield className="h-3.5 w-3.5" /> Make Admin
                    </Button>
                  </div>
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState
          icon={GraduationCap}
          title={isLoading ? "Loading tutors..." : "No tutors found"}
          description={isLoading ? "Please wait while we fetch tutors." : "Try a different search term."}
        />
      )}
    </div>
  );
}
