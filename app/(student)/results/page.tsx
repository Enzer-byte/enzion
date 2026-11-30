import Link from "next/link";
import { TrendingUp, FileQuestion } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { recentResults } from "@/lib/constants/mock-data";

export default function ResultsListPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Results</h1>
          <p className="text-body-md text-muted-text mt-1">All your past exam attempts.</p>
        </div>
        <Link href="/results/analytics" className="text-label-md text-primary hover:underline flex items-center gap-1.5">
          <TrendingUp className="h-4 w-4" /> View progress over time
        </Link>
      </div>

      {recentResults.length > 0 ? (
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
      ) : (
        <EmptyState
          icon={FileQuestion}
          title="No results yet"
          description="Take your first practice exam to see your results here."
        />
      )}
    </div>
  );
}
