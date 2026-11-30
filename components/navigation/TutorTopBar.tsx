"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X, LayoutDashboard, BookOpen, FileQuestion, ClipboardList, BarChart3 } from "lucide-react";
import { clsx } from "clsx";
import { Logo } from "@/components/common/Logo";

const navLinks = [
  { href: "/tutor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tutor/courses", label: "Courses", icon: BookOpen },
  { href: "/tutor/questions", label: "Question Bank", icon: FileQuestion },
  { href: "/tutor/exams", label: "Exams", icon: ClipboardList },
  { href: "/tutor/results", label: "Results", icon: BarChart3 },
  { href: "/tutor/analytics", label: "Analytics", icon: BarChart3 },
];

export function TutorTopBar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="lg:hidden sticky top-0 z-40 bg-surface-bright/95 backdrop-blur border-b border-border-subtle">
      <div className="flex items-center justify-between h-16 px-margin-mobile">
        <Logo size="sm" />
        <div className="flex items-center gap-2">
          <Link href="/tutor/notifications" className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-surface-container-low" aria-label="Notifications">
            <Bell className="h-5 w-5" />
          </Link>
          <button
            className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-surface-container-low"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav className="border-t border-border-subtle bg-white px-margin-mobile py-3 flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-button text-body-md",
                pathname?.startsWith(link.href) ? "text-primary bg-primary-light" : "text-body-text hover:bg-surface-container-low"
              )}
            >
              <link.icon className="h-4.5 w-4.5" /> {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
