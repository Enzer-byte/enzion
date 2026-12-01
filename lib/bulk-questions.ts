export interface QuestionInput {
  text: string;
  options: string[];
  correctIndex: number;
  category?: string | null;
  difficulty?: string | null;
}

export type ParsedQuestionRow =
  | { status: "valid"; rowNumber: number; data: QuestionInput }
  | { status: "invalid"; rowNumber: number; rawText: string; errors: string[] };

export interface RawQuestionRowInput {
  text?: unknown;
  options?: unknown;
  correctIndex?: unknown;
  category?: unknown;
  difficulty?: unknown;
}

const EXPECTED_HEADERS = [
  "text",
  "option1",
  "option2",
  "option3",
  "option4",
  "correctindex",
  "category",
  "difficulty",
] as const;

function normalizeOptionalString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function validateQuestionRow(
  input: RawQuestionRowInput,
  rowNumber: number,
  rawText = ""
): ParsedQuestionRow {
  const errors: string[] = [];
  const text = typeof input.text === "string" ? input.text.trim() : String(input.text ?? "").trim();

  if (!text) {
    errors.push("Question text is required.");
  }

  const options = Array.isArray(input.options)
    ? input.options.map((opt) => String(opt ?? "").trim()).filter((opt) => opt.length > 0)
    : [];

  if (options.length < 2) {
    errors.push("At least 2 non-empty options are required.");
  }

  const rawIndex = input.correctIndex;
  const parsedIndex =
    typeof rawIndex === "number"
      ? rawIndex
      : typeof rawIndex === "string" && rawIndex.trim() !== ""
        ? Number(rawIndex.trim())
        : NaN;

  if (!Number.isInteger(parsedIndex) || parsedIndex < 0 || parsedIndex >= options.length) {
    if (options.length >= 2) {
      errors.push(`correctIndex must be an integer between 0 and ${options.length - 1}.`);
    } else {
      errors.push("correctIndex must be a valid non-negative integer.");
    }
  }

  if (errors.length > 0) {
    return {
      status: "invalid",
      rowNumber,
      rawText: rawText || text,
      errors,
    };
  }

  return {
    status: "valid",
    rowNumber,
    data: {
      text,
      options,
      correctIndex: parsedIndex,
      category: normalizeOptionalString(input.category),
      difficulty: normalizeOptionalString(input.difficulty),
    },
  };
}

function parseCsvRecords(csvText: string): string[][] {
  const content = csvText.replace(/^\uFEFF/, "");
  const records: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < content.length; i += 1) {
    const char = content[i];

    if (inQuotes) {
      if (char === '"') {
        if (content[i + 1] === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      currentRow.push(currentField);
      currentField = "";
    } else if (char === "\r" || char === "\n") {
      if (char === "\r" && content[i + 1] === "\n") {
        i += 1;
      }
      currentRow.push(currentField);
      if (currentRow.some((cell) => cell.trim().length > 0)) {
        records.push(currentRow);
      }
      currentRow = [];
      currentField = "";
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.some((cell) => cell.trim().length > 0)) {
      records.push(currentRow);
    }
  }

  return records;
}

function buildColumnIndexMap(firstRow: string[]): { hasHeader: boolean; indexMap: Record<string, number> } {
  const normalized = firstRow.map((cell) => cell.trim().toLowerCase());
  const hasHeader =
    normalized.includes("text") &&
    (normalized.includes("option1") || normalized.includes("correctindex"));

  if (!hasHeader) {
    const positionalMap: Record<string, number> = {};
    EXPECTED_HEADERS.forEach((header, idx) => {
      positionalMap[header] = idx;
    });
    return { hasHeader: false, indexMap: positionalMap };
  }

  const indexMap: Record<string, number> = {};
  normalized.forEach((header, idx) => {
    if (header) {
      indexMap[header] = idx;
    }
  });
  return { hasHeader: true, indexMap };
}

export function parseBulkQuestionsCsv(csvText: string): ParsedQuestionRow[] {
  const records = parseCsvRecords(csvText);
  if (records.length === 0) {
    return [];
  }

  const { hasHeader, indexMap } = buildColumnIndexMap(records[0]);
  const dataRows = hasHeader ? records.slice(1) : records;

  const getCell = (row: string[], key: (typeof EXPECTED_HEADERS)[number]): string => {
    const idx = indexMap[key];
    return idx !== undefined && idx < row.length ? row[idx].trim() : "";
  };

  return dataRows.map((row, idx) => {
    const text = getCell(row, "text");
    const options = [
      getCell(row, "option1"),
      getCell(row, "option2"),
      getCell(row, "option3"),
      getCell(row, "option4"),
    ];
    const correctIndex = getCell(row, "correctindex");
    const category = getCell(row, "category");
    const difficulty = getCell(row, "difficulty");

    return validateQuestionRow(
      { text, options, correctIndex, category, difficulty },
      idx + 1,
      text || row.map((cell) => cell.trim()).filter(Boolean).join(", ")
    );
  });
}

export function getBulkQuestionCsvTemplate(): string {
  return [
    "text,option1,option2,option3,option4,correctIndex,category,difficulty",
    '"What is the value of pi to 2 decimal places?","3.12","3.14","3.16","3.18",1,Mathematics,Easy',
    '"Which data structure operates on a LIFO (Last-In, First-Out) principle?","Queue","Stack","Linked List","Binary Tree",1,Computer Science,Medium',
    '"True or False: Water boils at 100 degrees Celsius at standard atmospheric pressure.","True","False",,,0,Science,Easy',
  ].join("\n");
}
