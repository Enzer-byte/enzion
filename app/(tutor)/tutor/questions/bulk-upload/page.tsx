"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload, FileSpreadsheet, CheckCircle2, XCircle, Download } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import {
  getBulkQuestionCsvTemplate,
  parseBulkQuestionsCsv,
  type ParsedQuestionRow,
} from "@/lib/bulk-questions";

interface CourseOption {
  id: string;
  code: string;
  title: string;
}

export default function BulkUploadPage() {
  const router = useRouter();
  const { show } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"upload" | "preview">("upload");
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [courseId, setCourseId] = useState<string>("");
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedQuestionRow[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadCourses() {
      try {
        const res = await fetch("/api/courses");
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          if (isMounted) {
            show(err.error || "Failed to load courses", "error");
          }
          return;
        }

        const data = await res.json();
        if (isMounted && Array.isArray(data?.courses)) {
          const loaded: CourseOption[] = data.courses.map((c: { id: string; code: string; title: string }) => ({
            id: c.id,
            code: c.code,
            title: c.title,
          }));
          setCourses(loaded);
          if (loaded.length > 0) {
            setCourseId((prev) => prev || loaded[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to fetch courses:", err);
        if (isMounted) {
          show("Failed to load courses", "error");
        }
      } finally {
        if (isMounted) {
          setIsLoadingCourses(false);
        }
      }
    }

    loadCourses();
    return () => {
      isMounted = false;
    };
  }, [show]);

  function handleDownloadTemplate() {
    const csv = getBulkQuestionCsvTemplate();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "enzion-questions-template.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function handleFileSelected(file: File) {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      show("Please select a .csv file.", "error");
      return;
    }

    setFileName(file.name);
    setIsParsing(true);
    try {
      const csvText = await file.text();
      const rows = parseBulkQuestionsCsv(csvText);
      if (rows.length === 0) {
        show("The CSV file contains no question rows.", "error");
        return;
      }
      setParsedRows(rows);
      setStep("preview");
    } catch (err) {
      console.error("Failed to parse CSV file:", err);
      show("Unable to read the selected CSV file.", "error");
    } finally {
      setIsParsing(false);
    }
  }

  const validRows = parsedRows.filter(
    (r): r is Extract<ParsedQuestionRow, { status: "valid" }> => r.status === "valid"
  );
  const validCount = validRows.length;
  const errorCount = parsedRows.length - validCount;

  async function handleImport() {
    if (!courseId) {
      show("Please select a course before importing.", "error");
      return;
    }
    if (validRows.length === 0) {
      show("There are no valid questions to import.", "error");
      return;
    }

    setIsImporting(true);
    try {
      const res = await fetch("/api/questions/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          rows: validRows.map((r) => r.data),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        show(data.error || "Failed to import questions.", "error");
        return;
      }

      const importedCount = typeof data.importedCount === "number" ? data.importedCount : validCount;
      show(`${importedCount} question${importedCount !== 1 ? "s" : ""} imported`, "success");
      router.push("/tutor/questions");
    } catch (err) {
      console.error("Bulk import error:", err);
      show("Failed to import questions.", "error");
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <Link href="/tutor/questions" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to question bank
      </Link>

      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Bulk upload questions</h1>

      <Card>
        <div className="flex flex-col gap-2">
          <label htmlFor="bulk-course-select" className="text-label-md text-heading-text">
            Target course
          </label>
          <select
            id="bulk-course-select"
            value={courseId}
            disabled={isLoadingCourses || courses.length === 0}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full h-11 px-3 rounded-sm border border-outline-variant bg-surface text-body-md text-heading-text focus:outline-none focus:border-primary"
          >
            {isLoadingCourses ? (
              <option value="">Loading courses...</option>
            ) : courses.length === 0 ? (
              <option value="">No courses available</option>
            ) : (
              courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} — {course.title}
                </option>
              ))
            )}
          </select>
        </div>
      </Card>

      {step === "upload" ? (
        <Card>
          <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
            <p className="text-body-md text-body-text">Upload a CSV file with your questions.</p>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="text-label-md text-primary hover:underline flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4" /> Download template
            </button>
          </div>

          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file) {
                void handleFileSelected(file);
              }
            }}
            className="border-2 border-dashed border-outline-variant rounded-md flex flex-col items-center justify-center py-16 cursor-pointer hover:border-primary-container hover:bg-primary-light/30 transition-colors"
          >
            <div className="h-14 w-14 rounded-full bg-primary-light flex items-center justify-center mb-4">
              <Upload className="h-6 w-6 text-primary" />
            </div>
            <p className="text-label-md text-heading-text mb-1">
              {isParsing ? "Parsing file..." : "Click to upload, or drag and drop"}
            </p>
            <p className="text-body-sm text-muted-text">CSV up to 10MB</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) {
                  void handleFileSelected(file);
                }
              }}
            />
          </div>
        </Card>
      ) : (
        <>
          <Card className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              <div>
                <p className="text-label-md text-heading-text">{fileName}</p>
                <p className="text-body-sm text-muted-text">{parsedRows.length} rows found</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Badge tone="success">{validCount} valid</Badge>
              {errorCount > 0 && <Badge tone="error">{errorCount} error{errorCount > 1 ? "s" : ""}</Badge>}
            </div>
          </Card>

          <Table>
            <THead>
              <TH>Row</TH>
              <TH>Question</TH>
              <TH>Category</TH>
              <TH>Difficulty</TH>
              <TH>Status</TH>
            </THead>
            <tbody>
              {parsedRows.map((row) => (
                <TR key={row.rowNumber}>
                  <TD>{row.rowNumber}</TD>
                  <TD className="max-w-xs truncate">
                    {row.status === "valid" ? (
                      row.data.text
                    ) : (
                      row.rawText || <span className="text-error italic">Missing question text</span>
                    )}
                  </TD>
                  <TD>{row.status === "valid" ? row.data.category || "—" : "—"}</TD>
                  <TD>{row.status === "valid" ? row.data.difficulty || "—" : "—"}</TD>
                  <TD>
                    {row.status === "valid" ? (
                      <span className="flex items-center gap-1.5 text-success text-label-sm">
                        <CheckCircle2 className="h-4 w-4 shrink-0" /> Valid
                      </span>
                    ) : (
                      <div className="flex flex-col gap-0.5 text-error text-label-sm">
                        <span className="flex items-center gap-1.5">
                          <XCircle className="h-4 w-4 shrink-0" /> Invalid
                        </span>
                        <span className="text-body-sm text-error">{row.errors.join(" ")}</span>
                      </div>
                    )}
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>

          <div className="flex gap-3 justify-end">
            <Button
              variant="secondary"
              onClick={() => {
                setStep("upload");
                setParsedRows([]);
                setFileName(null);
              }}
            >
              Choose a different file
            </Button>
            <Button
              onClick={handleImport}
              isLoading={isImporting}
              disabled={validCount === 0 || !courseId || isImporting}
            >
              Import {validCount} valid question{validCount !== 1 ? "s" : ""}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
