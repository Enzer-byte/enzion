"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { Logo } from "@/components/common/Logo";
import { Avatar } from "@/components/ui/Avatar";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/courses", label: "Courses" },
  { href: "/results", label: "Results" },
  { href: "/profile", label: "Profile" },
];

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
}

export function StudentTopNav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [meRes, resultsRes] = await Promise.allSettled([
          fetch("/api/auth/me"),
          fetch("/api/results"),
        ]);

        if (meRes.status === "fulfilled" && meRes.value.ok) {
          const data = await meRes.value.json();
          if (isMounted) {
            setUser(data.user || {
              id: data.id,
              name: data.name,
              email: data.email,
              role: data.role,
            });
          }
        }

        if (resultsRes.status === "fulfilled" && resultsRes.value.ok) {
          const resultsData = await resultsRes.value.json();
          if (isMounted && Array.isArray(resultsData.results)) {
            // Unread count based on recent submitted results
            const recentSubmissions = resultsData.results.filter((r: { status: string }) => r.status === "SUBMITTED");
            setUnreadCount(Math.min(recentSubmissions.length, 3));
          }
        }
      } catch (err) {
        console.error("Failed to load student nav data:", err);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-surface-bright/95 backdrop-blur border-b border-border-subtle">
      <div className="container-max flex items-center justify-between h-16">
        <div className="flex items-center gap-10">
          <Link href="/dashboard">
            <Logo size="sm" />
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={clsx(
                    "px-3 py-2 rounded-button text-label-md transition-colors",
                    active
                      ? "text-primary bg-primary-light"
                      : "text-body-text hover:bg-surface-container-low"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/notifications"
            className="relative h-10 w-10 flex items-center justify-center rounded-full hover:bg-surface-container-low"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5 text-body-text" strokeWidth={2} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-error" />
            )}
          </Link>
          <Link href="/profile" className="hidden sm:block" title={user?.name || "Profile"}>
            <Avatar name={user?.name || "Student"} size="sm" />
          </Link>
          <button
            className="md:hidden h-10 w-10 flex items-center justify-center rounded-full hover:bg-surface-container-low"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-border-subtle bg-white px-margin-mobile py-3 flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={clsx(
                "px-3 py-2.5 rounded-button text-body-md",
                pathname?.startsWith(link.href)
                  ? "text-primary bg-primary-light"
                  : "text-body-text hover:bg-surface-container-low"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
