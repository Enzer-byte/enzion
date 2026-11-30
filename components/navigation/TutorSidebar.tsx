"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  FileQuestion,
  ClipboardList,
  BarChart3,
  Bell,
  Settings,
} from "lucide-react";
import { clsx } from "clsx";
import { Logo } from "@/components/common/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { tutorUser } from "@/lib/constants/tutor-mock-data";

const navLinks = [
  { href: "/tutor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tutor/courses", label: "Courses", icon: BookOpen },
  { href: "/tutor/questions", label: "Question Bank", icon: FileQuestion },
  { href: "/tutor/exams", label: "Exams", icon: ClipboardList },
  { href: "/tutor/results", label: "Results", icon: BarChart3 },
  { href: "/tutor/analytics", label: "Analytics", icon: BarChart3 },
];

export function TutorSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-[260px] shrink-0 h-screen sticky top-0 border-r border-border-subtle bg-white">
      <div className="h-16 flex items-center px-6 border-b border-border-subtle">
        <Logo size="sm" />
      </div>

      <nav className="flex-1 flex flex-col gap-1 p-4">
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
        <Avatar name={tutorUser.name} size="sm" />
        <div className="min-w-0">
          <p className="text-label-md text-heading-text truncate">{tutorUser.name}</p>
          <p className="text-body-sm text-muted-text truncate">Tutor</p>
        </div>
        <Link href="/tutor/settings" className="ml-auto text-muted-text hover:text-body-text">
          <Settings className="h-4.5 w-4.5" />
        </Link>
      </div>
    </aside>
  );
}
