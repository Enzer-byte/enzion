"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  BookOpen,
  ClipboardList,
  BarChart3,
  ShieldCheck,
  History,
  Settings,
  Megaphone,
} from "lucide-react";
import { clsx } from "clsx";
import { Logo } from "@/components/common/Logo";
import { Avatar } from "@/components/ui/Avatar";

const navLinks = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/tutors", label: "Tutors", icon: GraduationCap },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/exams", label: "Exams", icon: ClipboardList },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/roles", label: "Roles & Permissions", icon: ShieldCheck },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: History },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [adminProfile, setAdminProfile] = useState<{ name: string; email: string; role: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setAdminProfile(data.user);
        } else if (data?.name) {
          setAdminProfile(data);
        }
      })
      .catch(() => {});
  }, []);

  const adminName = adminProfile?.name || "Administrator";
  const adminRole = adminProfile?.role === "ADMIN" ? "Administrator" : adminProfile?.role || "Administrator";

  return (
    <aside className="hidden lg:flex flex-col w-[260px] shrink-0 h-screen sticky top-0 border-r border-border-subtle bg-white">
      <div className="h-16 flex items-center px-6 border-b border-border-subtle">
        <Logo size="sm" />
      </div>

      <nav className="flex-1 flex flex-col gap-1 p-4 overflow-y-auto">
        {navLinks.map((link) => {
          const active = pathname?.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-button text-body-md relative transition-colors",
                active
                  ? "text-primary bg-primary-light font-medium"
                  : "text-body-text hover:bg-surface-container-low"
              )}
            >
              {active && <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-full bg-primary-container" />}
              <link.icon className="h-4.5 w-4.5" strokeWidth={2} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border-subtle flex items-center gap-3">
        <Avatar name={adminName} size="sm" />
        <div className="min-w-0">
          <p className="text-label-md text-heading-text truncate">{adminName}</p>
          <p className="text-body-sm text-muted-text truncate">{adminRole}</p>
        </div>
        <Link href="/admin/settings" className="ml-auto text-muted-text hover:text-body-text">
          <Settings className="h-4.5 w-4.5" />
        </Link>
      </div>
    </aside>
  );
}
