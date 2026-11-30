"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload, FileSpreadsheet, CheckCircle2, XCircle, Download } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";

// Mock parsed rows shown once a file is "uploaded" — simulates what a real
// CSV/Excel parser would return, including row-level validation.
const mockParsedRows = [
  { row: 1, text: "What is the value of π (pi) to 2 decimal places?", category: "Algebra", difficulty: "Easy", valid: true },
  { row: 2, text: "Simplify: (4x²) ÷ (2x)", category: "Algebra", difficulty: "Easy", valid: true },
  { row: 3, text: "Find the area of a circle with radius 7cm", category: "Geometry", difficulty: "Medium", valid: true },
  { row: 4, text: "", category: "Statistics", difficulty: "Medium", valid: false },
  { row: 5, text: "What is the standard deviation formula?", category: "Statistics", difficulty: "Hard", valid: true },
];

// T7. BULK QUESTION UPLOAD INTERFACE + T8. IMPORT PREVIEW SCREEN
export default function BulkUploadPage() {
  const router = useRouter();
  const { show } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"upload" | "preview">("upload");
  const [fileName, setFileName] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  function handleFileSelected(file: File) {
    setFileName(file.name);
    setIsParsing(true);
    setTimeout(() => {
      setIsParsing(false);
      setStep("preview");
    }, 900);
  }

  const validCount = mockParsedRows.filter((r) => r.valid).length;
  const errorCount = mockParsedRows.length - validCount;

  function handleImport() {
    setIsImporting(true);
    setTimeout(() => {
      setIsImporting(false);
      show(`${validCount} questions imported`, "success");
      router.push("/tutor/questions");
    }, 1000);
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <Link href="/tutor/questions" className="flex items-center gap-1.5 text-label-md text-muted-text hover:text-body-text w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to question bank
      </Link>

      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Bulk upload questions</h1>

      {step === "upload" ? (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <p className="text-body-md text-body-text">Upload a CSV or Excel file with your questions.</p>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="text-label-md text-primary hover:underline flex items-center gap-1.5 shrink-0"
            >
              <Download className="h-4 w-4" /> Download template
            </a>
          </div>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-outline-variant rounded-md flex flex-col items-center justify-center py-16 cursor-pointer hover:border-primary-container hover:bg-primary-light/30 transition-colors"
          >
            <div className="h-14 w-14 rounded-full bg-primary-light flex items-center justify-center mb-4">
              <Upload className="h-6 w-6 text-primary" />
            </div>
            <p className="text-label-md text-heading-text mb-1">
              {isParsing ? "Parsing file..." : "Click to upload, or drag and drop"}
            </p>
            <p className="text-body-sm text-muted-text">CSV or XLSX, up to 10MB</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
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
                <p className="text-body-sm text-muted-text">{mockParsedRows.length} rows found</p>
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
              {mockParsedRows.map((r) => (
                <TR key={r.row}>
                  <TD>{r.row}</TD>
                  <TD className="max-w-xs truncate">
                    {r.text || <span className="text-error italic">Missing question text</span>}
                  </TD>
                  <TD>{r.category}</TD>
                  <TD>{r.difficulty}</TD>
                  <TD>
                    {r.valid ? (
                      <span className="flex items-center gap-1.5 text-success text-label-sm"><CheckCircle2 className="h-4 w-4" /> Valid</span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-error text-label-sm"><XCircle className="h-4 w-4" /> Error</span>
                    )}
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>

          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setStep("upload")}>Choose a different file</Button>
            <Button onClick={handleImport} isLoading={isImporting}>
              Import {validCount} valid question{validCount !== 1 ? "s" : ""}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
