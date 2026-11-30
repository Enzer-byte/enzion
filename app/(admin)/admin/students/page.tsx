"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Users, Ban, RotateCcw, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { useToast } from "@/components/ui/Toast";

type Student = {
  id: string;
  name: string;
  email: string;
  role: string;
  coursesEnrolled: number;
  testsTaken: number;
  avgScore: number;
  status: "active" | "suspended";
  joined: string;
};

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState("");
  const { show } = useToast();

  const fetchStudents = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users?role=STUDENT");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.users)) {
          setStudents(data.users);
        }
      }
    } catch (err) {
      console.error("Failed to fetch students:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.email.toLowerCase().includes(query.toLowerCase())
  );

  function toggleSuspend(id: string) {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: s.status === "active" ? "suspended" : "active" } : s))
    );
    show("Student status updated", "info");
  }

  async function promoteToTutor(id: string) {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, role: "TUTOR" }),
      });
      if (!res.ok) {
        const err = await res.json();
        show(err.error || "Failed to promote student", "error");
        return;
      }
      show("Student successfully promoted to Tutor", "success");
      fetchStudents();
    } catch {
      show("Network error while updating role", "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Manage students</h1>
        <p className="text-body-md text-muted-text mt-1">
          {isLoading ? "Loading students..." : `${students.length} students on the platform.`}
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search students..."
          className="w-full rounded-input border border-border-subtle pl-9 pr-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
        />
      </div>

      {filtered.length > 0 ? (
        <Table>
          <THead>
            <TH>Student</TH>
            <TH>Courses</TH>
            <TH>Tests taken</TH>
            <TH>Avg. score</TH>
            <TH>Status</TH>
            <TH>Actions</TH>
          </THead>
          <tbody>
            {filtered.map((s) => (
              <TR key={s.id}>
                <TD>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={s.name} size="sm" />
                    <div>
                      <p className="text-heading-text font-medium">{s.name}</p>
                      <p className="text-body-sm text-muted-text">{s.email}</p>
                    </div>
                  </div>
                </TD>
                <TD>{s.coursesEnrolled}</TD>
                <TD>{s.testsTaken}</TD>
                <TD>{s.avgScore}%</TD>
                <TD>
                  <Badge tone={s.status === "active" ? "success" : "error"} className="capitalize">
                    {s.status}
                  </Badge>
                </TD>
                <TD>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button size="sm" variant="secondary" onClick={() => toggleSuspend(s.id)}>
                      {s.status === "active" ? (
                        <>
                          <Ban className="h-3.5 w-3.5" /> Suspend
                        </>
                      ) : (
                        <>
                          <RotateCcw className="h-3.5 w-3.5" /> Reactivate
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => promoteToTutor(s.id)}
                      title="Promote to Tutor"
                    >
                      <GraduationCap className="h-3.5 w-3.5" /> Make Tutor
                    </Button>
                  </div>
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState
          icon={Users}
          title={isLoading ? "Loading students..." : "No students found"}
          description={isLoading ? "Please wait while we fetch students." : "Try a different search term."}
        />
      )}
    </div>
  );
}
