import Link from "next/link";
import { ArrowLeft, TrendingUp, Target, Award } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ProgressLineChart } from "@/components/charts/ProgressLineChart";
import { progressHistory } from "@/lib/constants/mock-data";

// 22. PROGRESS-OVER-TIME SCREEN
export default function ResultsAnalyticsPage() {
  const latest = progressHistory[progressHistory.length - 1].score;
  const first = progressHistory[0].score;
  const change = latest - first;

  const weakTopics = [
    { topic: "Trigonometric Identities", accuracy: 42 },
    { topic: "Quadratic Equations", accuracy: 58 },
    { topic: "Comprehension Passages", accuracy: 65 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Link href="/results" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to results
      </Link>

      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Your progress</h1>
        <p className="text-body-md text-muted-text mt-1">How your scores have changed over time.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <TrendingUp className="h-5 w-5 text-primary mb-2" />
          <p className="text-headline-md text-heading-text">{change >= 0 ? "+" : ""}{change}%</p>
          <p className="text-body-sm text-muted-text">Change since your first test</p>
        </Card>
        <Card>
          <Target className="h-5 w-5 text-primary mb-2" />
          <p className="text-headline-md text-heading-text">{latest}%</p>
          <p className="text-body-sm text-muted-text">Most recent score</p>
        </Card>
        <Card>
          <Award className="h-5 w-5 text-primary mb-2" />
          <p className="text-headline-md text-heading-text">{progressHistory.length}</p>
          <p className="text-body-sm text-muted-text">Tests taken this month</p>
        </Card>
      </div>

      <Card>
        <h3 className="text-headline-sm text-heading-text mb-1">Score trend</h3>
        <p className="text-body-sm text-muted-text mb-4">Across your last {progressHistory.length} mock tests</p>
        <ProgressLineChart data={progressHistory} />
      </Card>

      <Card>
        <h3 className="text-headline-sm text-heading-text mb-4">Topics to focus on</h3>
        <div className="flex flex-col gap-4">
          {weakTopics.map((t) => (
            <div key={t.topic}>
              <div className="flex justify-between mb-1.5">
                <span className="text-body-sm text-body-text">{t.topic}</span>
                <span className="text-label-md text-heading-text">{t.accuracy}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-error/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-error/60"
                  style={{ width: `${t.accuracy}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
