"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import {
  Download,
  TrendingDown,
  HelpCircle,
  Award,
  CheckCircle,
  FileQuestion,
  Loader2,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

interface ExamQuestionItem {
  id: string;
  sortOrder: number;
  question: {
    id: string;
    text: string;
    category: string | null;
    difficulty: string | null;
    correctIndex: number;
  };
}

interface ExamItem {
  id: string;
  title: string;
  course: string;
  passingScore: number;
  status: string;
  submissions: number;
  avgScore: number;
  examQuestions: ExamQuestionItem[];
}

interface AttemptItem {
  id: string;
  examId: string;
  studentId: string;
  score: number;
  totalQuestions: number;
  status: string;
  responses: unknown;
  submittedAt: string | null;
}

interface QuestionStat {
  id: string;
  text: string;
  category: string;
  timesAsked: number;
  correctCount: number;
  correctRate: number;
}

interface WeakTopic {
  topic: string;
  avgAccuracy: number;
  studentsStruggling: number;
}

// ANALYTICS SCREEN (question-level stats, weak-topic analysis, export results)
export default function TutorAnalyticsPage() {
  const { show } = useToast();
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [results, setResults] = useState<AttemptItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [examsRes, resultsRes] = await Promise.all([
        fetch("/api/exams"),
        fetch("/api/results"),
      ]);

      if (examsRes.ok) {
        const examsData = await examsRes.json();
        setExams(examsData.exams || []);
      } else {
        show("Failed to load exams for analytics", "error");
      }

      if (resultsRes.ok) {
        const resultsData = await resultsRes.json();
        setResults(resultsData.results || []);
      } else {
        show("Failed to load results for analytics", "error");
      }
    } catch (err) {
      console.error("Failed to load analytics data:", err);
      show("Failed to load analytics", "error");
    } finally {
      setIsLoading(false);
    }
  }, [show]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Compute question-level stats and topic breakdown
  const { questionStatsList, weakTopicsList, avgScore, passRate, totalSubmissions } =
    useMemo(() => {
      const qMap = new Map<
        string,
        {
          id: string;
          text: string;
          category: string;
          correctIndex: number;
          examIds: Set<string>;
        }
      >();

      exams.forEach((exam) => {
        if (Array.isArray(exam.examQuestions)) {
          exam.examQuestions.forEach((eq) => {
            const q = eq.question;
            if (!q) return;
            if (!qMap.has(q.id)) {
              qMap.set(q.id, {
                id: q.id,
                text: q.text,
                category: q.category?.trim() || "General",
                correctIndex: q.correctIndex,
                examIds: new Set([exam.id]),
              });
            } else {
              qMap.get(q.id)!.examIds.add(exam.id);
            }
          });
        }
      });

      const timesAskedMap = new Map<string, number>();
      const correctCountMap = new Map<string, number>();

      const submittedAttempts = results.filter(
        (r) => r.status === "SUBMITTED" || r.score != null
      );

      submittedAttempts.forEach((attempt) => {
        let parsedResponses: Array<{ questionId: string; selectedIndex: number }> = [];
        if (Array.isArray(attempt.responses)) {
          parsedResponses = attempt.responses as Array<{
            questionId: string;
            selectedIndex: number;
          }>;
        } else if (typeof attempt.responses === "string") {
          try {
            parsedResponses = JSON.parse(attempt.responses);
          } catch {
            parsedResponses = [];
          }
        }

        const studentAnswerMap = new Map<string, number>();
        parsedResponses.forEach((res) => {
          if (res && res.questionId) {
            studentAnswerMap.set(res.questionId, res.selectedIndex);
          }
        });

        // Tally for each question in this attempt's exam
        qMap.forEach((q) => {
          if (q.examIds.has(attempt.examId)) {
            timesAskedMap.set(q.id, (timesAskedMap.get(q.id) || 0) + 1);
            const given = studentAnswerMap.get(q.id);
            if (given !== undefined && given === q.correctIndex) {
              correctCountMap.set(q.id, (correctCountMap.get(q.id) || 0) + 1);
            }
          }
        });
      });

      const qStats: QuestionStat[] = [];
      qMap.forEach((q) => {
        const asked = timesAskedMap.get(q.id) || 0;
        const correct = correctCountMap.get(q.id) || 0;
        const correctRate = asked > 0 ? Math.round((correct / asked) * 100) : 0;
        qStats.push({
          id: q.id,
          text: q.text,
          category: q.category,
          timesAsked: asked,
          correctCount: correct,
          correctRate,
        });
      });

      // Sort question stats by timesAsked desc, then lowest correct rate
      qStats.sort((a, b) => {
        if (b.timesAsked !== a.timesAsked) {
          return b.timesAsked - a.timesAsked;
        }
        return a.correctRate - b.correctRate;
      });

      // Compute topic-level accuracy
      const topicAgg = new Map<
        string,
        { totalAsked: number; totalCorrect: number; strugglingCount: number }
      >();

      qStats.forEach((qs) => {
        const current = topicAgg.get(qs.category) || {
          totalAsked: 0,
          totalCorrect: 0,
          strugglingCount: 0,
        };
        current.totalAsked += qs.timesAsked;
        current.totalCorrect += qs.correctCount;
        if (qs.timesAsked > 0 && qs.correctRate < 50) {
          current.strugglingCount += qs.timesAsked - qs.correctCount;
        }
        topicAgg.set(qs.category, current);
      });

      const weakTopics: WeakTopic[] = [];
      topicAgg.forEach((val, topic) => {
        const avgAcc =
          val.totalAsked > 0
            ? Math.round((val.totalCorrect / val.totalAsked) * 100)
            : 0;
        weakTopics.push({
          topic,
          avgAccuracy: avgAcc,
          studentsStruggling: val.strugglingCount,
        });
      });

      // Sort weak topics ascending (lowest accuracy first)
      weakTopics.sort((a, b) => a.avgAccuracy - b.avgAccuracy);

      // High-level aggregates
      const computedAvg =
        submittedAttempts.length > 0
          ? Math.round(
              submittedAttempts.reduce((acc, r) => {
                const total = r.totalQuestions || 1;
                return acc + (r.score / total) * 100;
              }, 0) / submittedAttempts.length
            )
          : 0;

      const examPassingMap = new Map(exams.map((e) => [e.id, e.passingScore ?? 50]));
      const passedCount = submittedAttempts.filter((r) => {
        const passMark = examPassingMap.get(r.examId) ?? 50;
        return r.score >= passMark;
      }).length;

      const computedPassRate =
        submittedAttempts.length > 0
          ? Math.round((passedCount / submittedAttempts.length) * 100)
          : 0;

      return {
        questionStatsList: qStats,
        weakTopicsList: weakTopics,
        avgScore: computedAvg,
        passRate: computedPassRate,
        totalSubmissions: submittedAttempts.length,
      };
    }, [exams, results]);

  function handleExportReport() {
    if (questionStatsList.length === 0 && weakTopicsList.length === 0) {
      show("No analytics data to export", "info");
      return;
    }

    const sections: string[] = [];

    // Header summary
    sections.push("ANALYTICS SUMMARY REPORT");
    sections.push(`Exported At,${new Date().toISOString()}`);
    sections.push(`Total Submissions,${totalSubmissions}`);
    sections.push(`Average Score,${avgScore}%`);
    sections.push(`Pass Rate,${passRate}%`);
    sections.push("");

    // Topics Breakdown
    sections.push("TOPIC PERFORMANCE BREAKDOWN");
    sections.push("Topic,Average Accuracy (%),Struggling Responses Below 50%");
    weakTopicsList.forEach((t) => {
      sections.push(`"${t.topic}",${t.avgAccuracy}%,${t.studentsStruggling}`);
    });
    sections.push("");

    // Question Statistics
    sections.push("QUESTION LEVEL STATISTICS");
    sections.push("Question,Category,Times Asked,Correct Rate (%)");
    questionStatsList.forEach((q) => {
      sections.push(
        `"${q.text.replace(/"/g, '""')}","${q.category}",${q.timesAsked},${q.correctRate}%`
      );
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + encodeURIComponent(sections.join("\n"));
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute(
      "download",
      `analytics-report-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    show("Analytics report exported", "success");
  }

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <p className="text-body-md text-muted-text">Computing analytics metrics...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">
            Analytics
          </h1>
          <p className="text-body-md text-muted-text mt-1">
            See where your students are struggling.
          </p>
        </div>
        <Button variant="secondary" onClick={handleExportReport}>
          <Download className="h-4 w-4" /> Export report
        </Button>
      </div>

      {/* Aggregate Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center gap-2 mb-1 text-muted-text text-body-sm">
            <Award className="h-4 w-4 text-primary" />
            <span>Average Score</span>
          </div>
          <p className="text-headline-md text-heading-text">{avgScore}%</p>
          <p className="text-body-xs text-muted-text mt-0.5">Across all submissions</p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1 text-muted-text text-body-sm">
            <CheckCircle className="h-4 w-4 text-primary" />
            <span>Pass Rate</span>
          </div>
          <p className="text-headline-md text-heading-text">{passRate}%</p>
          <p className="text-body-xs text-muted-text mt-0.5">Passing benchmark met</p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1 text-muted-text text-body-sm">
            <Users className="h-4 w-4 text-primary" />
            <span>Submissions</span>
          </div>
          <p className="text-headline-md text-heading-text">{totalSubmissions}</p>
          <p className="text-body-xs text-muted-text mt-0.5">Total attempts graded</p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1 text-muted-text text-body-sm">
            <FileQuestion className="h-4 w-4 text-primary" />
            <span>Questions</span>
          </div>
          <p className="text-headline-md text-heading-text">{questionStatsList.length}</p>
          <p className="text-body-xs text-muted-text mt-0.5">In active exams</p>
        </Card>
      </div>

      {/* Weak Topics Analysis */}
      <Card>
        <h3 className="text-headline-sm text-heading-text flex items-center gap-2 mb-1">
          <TrendingDown className="h-4.5 w-4.5 text-error" /> Weak topic analysis
        </h3>
        <p className="text-body-sm text-muted-text mb-5">
          Topics where students are scoring lowest, across all your courses.
        </p>

        {weakTopicsList.length > 0 ? (
          <div className="flex flex-col gap-4">
            {weakTopicsList.map((t) => (
              <div key={t.topic}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-body-sm text-body-text">{t.topic}</span>
                  <span className="text-label-md text-heading-text">
                    {t.avgAccuracy}% avg. accuracy
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-error/10 overflow-hidden mb-1">
                  <div
                    className="h-full rounded-full bg-error/60"
                    style={{ width: `${Math.min(100, Math.max(0, t.avgAccuracy))}%` }}
                  />
                </div>
                <p className="text-body-sm text-muted-text">
                  {t.studentsStruggling} responses below 50% on this topic
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-body-sm text-muted-text py-4 text-center">
            No topic performance data available yet.
          </p>
        )}
      </Card>

      {/* Question-level statistics */}
      <Card padding="none">
        <div className="p-6 pb-0">
          <h3 className="text-headline-sm text-heading-text flex items-center gap-2">
            <HelpCircle className="h-4.5 w-4.5 text-primary" /> Question-level statistics
          </h3>
          <p className="text-body-sm text-muted-text mt-1 mb-4">
            How students perform on individual questions.
          </p>
        </div>
        <div className="p-6 pt-0">
          {questionStatsList.length > 0 ? (
            <Table>
              <THead>
                <TH>Question</TH>
                <TH>Topic</TH>
                <TH>Times asked</TH>
                <TH>Correct rate</TH>
              </THead>
              <tbody>
                {questionStatsList.map((q) => (
                  <TR key={q.id}>
                    <TD className="max-w-md truncate text-heading-text font-normal">
                      {q.text}
                    </TD>
                    <TD>{q.category}</TD>
                    <TD>{q.timesAsked}</TD>
                    <TD>
                      <span
                        className={
                          q.timesAsked === 0
                            ? "text-muted-text font-normal"
                            : q.correctRate < 50
                            ? "text-error font-medium"
                            : "text-success font-medium"
                        }
                      >
                        {q.timesAsked === 0 ? "—" : `${q.correctRate}%`}
                      </span>
                    </TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="py-8">
              <EmptyState
                icon={FileQuestion}
                title="No question statistics available"
                description="Once students submit exam attempts, question-level accuracy will appear here."
              />
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
