"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

type RoleConfig = {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCountKey: "admin" | "tutor" | "student";
};

const ROLE_DEFINITIONS: RoleConfig[] = [
  {
    id: "r-admin",
    name: "Administrator",
    description: "Full platform access — manage tutors, students, courses, and system settings.",
    permissions: ["Manage users", "Manage courses", "Manage exams", "View analytics", "System settings", "Audit logs"],
    userCountKey: "admin",
  },
  {
    id: "r-tutor",
    name: "Tutor",
    description: "Can create courses, build exams, and view performance for their own students.",
    permissions: ["Manage own courses", "Manage own exams", "View own student results", "View own analytics"],
    userCountKey: "tutor",
  },
  {
    id: "r-student",
    name: "Student",
    description: "Can enroll in courses, take exams, and view their own results.",
    permissions: ["Enroll in courses", "Take exams", "View own results"],
    userCountKey: "student",
  },
];

export default function AdminRolesPage() {
  const [counts, setCounts] = useState({ admin: 1, tutor: 0, student: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch("/api/admin/stats");
        if (res.ok) {
          const data = await res.json();
          const totalUsers = data.totalUsers ?? 0;
          const totalTutors = data.totalTutors ?? 0;
          const totalStudents = data.totalStudents ?? 0;
          const adminCount = Math.max(1, totalUsers - totalTutors - totalStudents);
          setCounts({ admin: adminCount, tutor: totalTutors, student: totalStudents });
        }
      } catch (err) {
        console.error("Failed to load roles counts:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadStats();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Roles & permissions</h1>
        <p className="text-body-md text-muted-text mt-1">What each role can do on Enzion.</p>
      </div>

      <div className="flex flex-col gap-4">
        {ROLE_DEFINITIONS.map((r) => {
          const userCount = counts[r.userCountKey];
          return (
            <Card key={r.id}>
              <div className="flex items-start justify-between flex-wrap gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-md bg-primary-light flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-headline-sm text-heading-text">{r.name}</h3>
                    <p className="text-body-sm text-muted-text">
                      {isLoading ? "—" : `${userCount} user${userCount !== 1 ? "s" : ""}`}
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-body-md text-body-text mb-4">{r.description}</p>
              <div className="flex flex-wrap gap-2">
                {r.permissions.map((p) => (
                  <Badge key={p} tone="neutral">
                    {p}
                  </Badge>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
