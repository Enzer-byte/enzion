"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Settings, Award, TrendingUp, History, Mail, Calendar, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { clsx } from "clsx";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

interface AttemptResult {
  id: string;
  score: number;
  totalQuestions: number;
  status: string;
  submittedAt: string | null;
  startedAt: string;
  exam: {
    id: string;
    title: string;
    passingScore?: number;
    course?: {
      id: string;
      title: string;
      code: string;
    };
  };
}

// 23. PROFILE PAGE (info, achievements, stats, learning history)
export default function ProfilePage() {
  const [tab, setTab] = useState<"overview" | "achievements" | "history">("overview");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [results, setResults] = useState<AttemptResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        setIsLoading(true);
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
              createdAt: data.createdAt,
            });
          }
        }

        if (resultsRes.status === "fulfilled" && resultsRes.value.ok) {
          const resData = await resultsRes.value.json();
          if (isMounted && Array.isArray(resData.results)) {
            setResults(resData.results);
          }
        }
      } catch (err) {
        console.error("Failed to load profile data:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const completedAttempts = results.filter((r) => r.status === "SUBMITTED" || r.status === "EXPIRED");
  const avgScore = completedAttempts.length > 0
    ? Math.round(completedAttempts.reduce((a, b) => a + b.score, 0) / completedAttempts.length)
    : 0;

  const passedCount = completedAttempts.filter((r) => r.score >= (r.exam.passingScore ?? 50)).length;

  const achievementsList = [
    {
      id: "a1",
      title: "First Test Completed",
      earned: completedAttempts.length >= 1,
    },
    {
      id: "a2",
      title: "Passed Exam",
      earned: passedCount >= 1,
    },
    {
      id: "a3",
      title: "90%+ Scorer",
      earned: completedAttempts.some((r) => r.score >= 90),
    },
    {
      id: "a4",
      title: "Consistent Learner",
      earned: completedAttempts.length >= 3,
    },
  ];

  const tabs: { key: typeof tab; label: string; icon: typeof Award }[] = [
    { key: "overview", label: "Overview", icon: TrendingUp },
    { key: "achievements", label: "Achievements", icon: Award },
    { key: "history", label: "Learning history", icon: History },
  ];

  const joinDateStr = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "Member";

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name || "Student"} size="lg" />
          <div>
            <h1 className="text-headline-md text-heading-text">{user?.name || "Student"}</h1>
            <p className="text-body-sm text-muted-text flex items-center gap-1.5 mt-0.5">
              <Mail className="h-3.5 w-3.5" /> {user?.email || "student@enzion.app"}
            </p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <Badge tone="primary">
                {user?.role === "STUDENT" ? "Enzion Fellowship CBT Student" : user?.role || "Student"}
              </Badge>
              <span className="text-label-sm text-muted-text flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Joined {joinDateStr}
              </span>
            </div>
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

      {isLoading ? (
        <div className="min-h-[30vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
          <p className="text-body-md text-muted-text">Loading profile...</p>
        </div>
      ) : (
        <>
          {tab === "overview" && (
            <div className="grid sm:grid-cols-3 gap-4">
              <Card>
                <p className="text-headline-md text-heading-text">{avgScore}%</p>
                <p className="text-body-sm text-muted-text">Average score</p>
              </Card>
              <Card>
                <p className="text-headline-md text-heading-text">{completedAttempts.length}</p>
                <p className="text-body-sm text-muted-text">Tests completed</p>
              </Card>
              <Card>
                <p className="text-headline-md text-heading-text">
                  {achievementsList.filter((a) => a.earned).length}
                </p>
                <p className="text-body-sm text-muted-text">Achievements earned</p>
              </Card>
            </div>
          )}

          {tab === "achievements" && (
            <div className="grid sm:grid-cols-2 gap-4">
              {achievementsList.map((a) => (
                <Card key={a.id} className={clsx("flex items-center gap-4", !a.earned && "opacity-50")}>
                  <div
                    className={clsx(
                      "h-11 w-11 rounded-full flex items-center justify-center shrink-0",
                      a.earned ? "bg-primary-light" : "bg-surface-container-low"
                    )}
                  >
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
              {completedAttempts.length > 0 ? (
                completedAttempts.map((r) => {
                  const dateStr = r.submittedAt
                    ? new Date(r.submittedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : new Date(r.startedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                  const courseTitle = r.exam.course?.code || r.exam.course?.title || "Course";
                  const passed = r.score >= (r.exam.passingScore ?? 50);

                  return (
                    <Link key={r.id} href={`/results/${r.id}`}>
                      <Card hoverable className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                          <p className="text-label-md text-heading-text">{r.exam.title}</p>
                          <p className="text-body-sm text-muted-text mt-0.5">
                            {courseTitle} &middot; {dateStr}
                          </p>
                        </div>
                        <Badge tone={r.status === "EXPIRED" ? "error" : passed ? "success" : "error"}>
                          {r.status === "EXPIRED" ? "Expired" : `${r.score}%`}
                        </Badge>
                      </Card>
                    </Link>
                  );
                })
              ) : (
                <Card className="text-center py-8">
                  <p className="text-body-md text-muted-text">No completed exams yet.</p>
                  <Link href="/courses" className="text-label-md text-primary hover:underline mt-2 inline-block">
                    Browse courses to start practicing
                  </Link>
                </Card>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
