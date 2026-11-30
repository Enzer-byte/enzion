"use client";

import { useState } from "react";
import { Search, BookOpen } from "lucide-react";
import { CourseCard } from "@/components/cards/CourseCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { courses } from "@/lib/constants/mock-data";
import { clsx } from "clsx";

// 10. COURSE LIST / CATALOG SCREEN
export default function CoursesPage() {
  const [filter, setFilter] = useState<"all" | "enrolled" | "available">("all");
  const [query, setQuery] = useState("");

  const filtered = courses.filter((c) => {
    const matchesFilter =
      filter === "all" ? true : filter === "enrolled" ? c.enrolled : !c.enrolled;
    const matchesQuery =
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.code.toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  const tabs: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All courses" },
    { key: "enrolled", label: "Enrolled" },
    { key: "available", label: "Available" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Courses</h1>
        <p className="text-body-md text-muted-text mt-1">
          Browse courses available for your fellowship&rsquo;s CBT practice.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-1 bg-surface-container-low rounded-button p-1 w-fit">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setFilter(t.key)}
              className={clsx(
                "px-3.5 py-1.5 rounded-button text-label-md transition-colors",
                filter === t.key ? "bg-white text-primary shadow-level-1" : "text-muted-text"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses..."
            className="w-full rounded-input border border-border-subtle pl-9 pr-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          description="Try a different search term, or check back later — your tutors add new courses regularly."
        />
      )}
    </div>
  );
}
