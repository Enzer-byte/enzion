"use client";

import { Download, TrendingDown, HelpCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { useToast } from "@/components/ui/Toast";
import { questionStats, weakTopicsOverview } from "@/lib/constants/tutor-mock-data";

// ANALYTICS SCREEN (question-level stats, weak-topic analysis, export results)
export default function TutorAnalyticsPage() {
  const { show } = useToast();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Analytics</h1>
          <p className="text-body-md text-muted-text mt-1">See where your students are struggling.</p>
        </div>
        <Button variant="secondary" onClick={() => show("Analytics report exported", "success")}>
          <Download className="h-4 w-4" /> Export report
        </Button>
      </div>

      <Card>
        <h3 className="text-headline-sm text-heading-text flex items-center gap-2 mb-1">
          <TrendingDown className="h-4.5 w-4.5 text-error" /> Weak topic analysis
        </h3>
        <p className="text-body-sm text-muted-text mb-5">Topics where students are scoring lowest, across all your courses.</p>
        <div className="flex flex-col gap-4">
          {weakTopicsOverview.map((t) => (
            <div key={t.topic}>
              <div className="flex justify-between mb-1.5">
                <span className="text-body-sm text-body-text">{t.topic}</span>
                <span className="text-label-md text-heading-text">{t.avgAccuracy}% avg. accuracy</span>
              </div>
              <div className="h-2 w-full rounded-full bg-error/10 overflow-hidden mb-1">
                <div className="h-full rounded-full bg-error/60" style={{ width: `${t.avgAccuracy}%` }} />
              </div>
              <p className="text-body-sm text-muted-text">{t.studentsStruggling} students below 50% on this topic</p>
            </div>
          ))}
        </div>
      </Card>

      <Card padding="none">
        <div className="p-6 pb-0">
          <h3 className="text-headline-sm text-heading-text flex items-center gap-2">
            <HelpCircle className="h-4.5 w-4.5 text-primary" /> Question-level statistics
          </h3>
          <p className="text-body-sm text-muted-text mt-1 mb-4">How students perform on individual questions.</p>
        </div>
        <div className="p-6 pt-0">
          <Table>
            <THead>
              <TH>Question</TH>
              <TH>Times asked</TH>
              <TH>Correct rate</TH>
            </THead>
            <tbody>
              {questionStats.map((q) => (
                <TR key={q.id}>
                  <TD className="max-w-md truncate text-heading-text">{q.text}</TD>
                  <TD>{q.timesAsked}</TD>
                  <TD>
                    <span className={q.correctRate < 50 ? "text-error font-medium" : "text-success font-medium"}>
                      {q.correctRate}%
                    </span>
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
