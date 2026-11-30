"use client";

import { useState } from "react";
import Link from "next/link";
import { Settings, Award, TrendingUp, History, Mail } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { currentUser, achievements, recentResults, progressHistory } from "@/lib/constants/mock-data";
import { clsx } from "clsx";

// 23. PROFILE PAGE (info, achievements, stats, learning history)
export default function ProfilePage() {
  const [tab, setTab] = useState<"overview" | "achievements" | "history">("overview");
  const avgScore = Math.round(progressHistory.reduce((a, b) => a + b.score, 0) / progressHistory.length);

  const tabs: { key: typeof tab; label: string; icon: typeof Award }[] = [
    { key: "overview", label: "Overview", icon: TrendingUp },
    { key: "achievements", label: "Achievements", icon: Award },
    { key: "history", label: "Learning history", icon: History },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={currentUser.name} size="lg" />
          <div>
            <h1 className="text-headline-md text-heading-text">{currentUser.name}</h1>
            <p className="text-body-sm text-muted-text flex items-center gap-1.5 mt-0.5">
              <Mail className="h-3.5 w-3.5" /> {currentUser.email}
            </p>
            <Badge tone="primary" className="mt-2">{currentUser.fellowship}</Badge>
          </div>
        </div>
        <Link href="/profile/settings">
          <Button variant="secondary">
            <Settings className="h-4 w-4" /> Account settings
          </Button>
        </Link>
      </Card>

      <div className="flex gap-1 bg-surface-container-low rounded-button p-1 w-fit overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={clsx(
              "flex items-center gap-1.5 px-3.5 py-1.5 rounded-button text-label-md transition-colors whitespace-nowrap",
              tab === t.key ? "bg-white text-primary shadow-level-1" : "text-muted-text"
            )}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid sm:grid-cols-3 gap-4">
          <Card>
            <p className="text-headline-md text-heading-text">{avgScore}%</p>
            <p className="text-body-sm text-muted-text">Average score</p>
          </Card>
          <Card>
            <p className="text-headline-md text-heading-text">{recentResults.length}</p>
            <p className="text-body-sm text-muted-text">Tests completed</p>
          </Card>
          <Card>
            <p className="text-headline-md text-heading-text">{achievements.filter((a) => a.earned).length}</p>
            <p className="text-body-sm text-muted-text">Achievements earned</p>
          </Card>
        </div>
      )}

      {tab === "achievements" && (
        <div className="grid sm:grid-cols-2 gap-4">
          {achievements.map((a) => (
            <Card key={a.id} className={clsx("flex items-center gap-4", !a.earned && "opacity-50")}>
              <div className={clsx("h-11 w-11 rounded-full flex items-center justify-center shrink-0", a.earned ? "bg-primary-light" : "bg-surface-container-low")}>
                <Award className={clsx("h-5 w-5", a.earned ? "text-primary" : "text-muted-text")} />
              </div>
              <div>
                <p className="text-label-md text-heading-text">{a.title}</p>
                <p className="text-body-sm text-muted-text">{a.earned ? "Earned" : "Not yet earned"}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "history" && (
        <div className="flex flex-col gap-3">
          {recentResults.map((r) => (
            <Link key={r.id} href={`/results/${r.id}`}>
              <Card hoverable className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <p className="text-label-md text-heading-text">{r.title}</p>
                  <p className="text-body-sm text-muted-text mt-0.5">{r.course} &middot; {r.date}</p>
                </div>
                <Badge tone={r.status === "pass" ? "success" : "error"}>
                  {r.score}/{r.total}
                </Badge>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
