// Mock data only — this prototype has no backend yet.
// Replace with real API/Prisma queries when wiring up the backend in VS Code.

export const currentUser = {
  name: "Ben",
  email: "prince.ben@enzion.app",
  role: "student" as const,
  fellowship: "Enzion-Cacyof Fellowship CBT Program",
};

export const courses = [
  {
    id: "mth101",
    code: "MTH 101",
    title: "Elementary Mathematics I",
    tutor: "Bro. Daniel Okafor",
    questionCount: 120,
    duration: 45,
    enrolled: true,
    progress: 68,
    color: "primary" as const,
  },
   {
    id: "mth101-copy",
    code: "MTH 101",
    title: "Test Copy Course",
    tutor: "Bro. Daniel Okafor",
    questionCount: 120,
    duration: 45,
    enrolled: true,
    progress: 99,
    color: "primary" as const,
  },
  {
    id: "gst102",
    code: "GST 102",
    title: "Use of English",
    tutor: "Sis. Blessing Nwachukwu",
    questionCount: 90,
    duration: 30,
    enrolled: true,
    progress: 40,
    color: "info" as const,
  },
  {
    id: "phy101",
    code: "PHY 101",
    title: "General Physics I",
    tutor: "Bro. Emmanuel Eze",
    questionCount: 100,
    duration: 40,
    enrolled: false,
    progress: 0,
    color: "success" as const,
  },
  {
    id: "chm101",
    code: "CHM 101",
    title: "General Chemistry I",
    tutor: "Sis. Faith Balogun",
    questionCount: 80,
    duration: 35,
    enrolled: false,
    progress: 0,
    color: "warning" as const,
  },
];

export const upcomingExams = [
  { id: "e1", course: "MTH 101", title: "Algebra & Functions Mock Test", date: "Jul 14, 2026", duration: 45, questions: 40 },
  { id: "e2", course: "GST 102", title: "Comprehension & Grammar Quiz", date: "Jul 16, 2026", duration: 30, questions: 30 },
];

export const recentResults = [
  { id: "r1", course: "MTH 101", title: "Mock Test 3", score: 34, total: 40, date: "Jul 8, 2026", status: "pass" as const },
  { id: "r2", course: "GST 102", title: "Mock Test 2", score: 21, total: 30, date: "Jul 5, 2026", status: "pass" as const },
  { id: "r3", course: "MTH 101", title: "Mock Test 2", score: 18, total: 40, date: "Jun 29, 2026", status: "fail" as const },
];

export const progressHistory = [
  { date: "Jun 10", score: 52 },
  { date: "Jun 17", score: 58 },
  { date: "Jun 24", score: 45 },
  { date: "Jul 1", score: 63 },
  { date: "Jul 8", score: 85 },
];

export const sampleQuestions = [
  {
    id: "q1",
    text: "If f(x) = 3x² − 5x + 2, what is f(2)?",
    options: ["4", "8", "12", "16"],
    correctIndex: 1,
  },
  {
    id: "q2",
    text: "Simplify: (2x³y²) × (3xy⁴)",
    options: ["6x⁴y⁶", "5x⁴y⁶", "6x³y⁸", "6x⁴y⁸"],
    correctIndex: 0,
  },
  {
    id: "q3",
    text: "What is the derivative of sin(x) with respect to x?",
    options: ["−cos(x)", "cos(x)", "−sin(x)", "tan(x)"],
    correctIndex: 1,
  },
  {
    id: "q4",
    text: "Solve for x: 2x + 7 = 19",
    options: ["5", "6", "7", "8"],
    correctIndex: 1,
  },
];

export const courseExams: Record<
  string,
  {
    available: { id: string; title: string; questions: number; duration: number }[];
    completed: { id: string; title: string; score: number; total: number; date: string }[];
  }
> = {
  mth101: {
    available: [
      { id: "e1", title: "Algebra & Functions Mock Test", questions: 40, duration: 45 },
      { id: "e4", title: "Trigonometry Practice Set", questions: 25, duration: 30 },
    ],
    completed: [
      { id: "r1", title: "Mock Test 3", score: 34, total: 40, date: "Jul 8, 2026" },
      { id: "r3", title: "Mock Test 2", score: 18, total: 40, date: "Jun 29, 2026" },
    ],
  },
  gst102: {
    available: [{ id: "e2", title: "Comprehension & Grammar Quiz", questions: 30, duration: 30 }],
    completed: [{ id: "r2", title: "Mock Test 2", score: 21, total: 30, date: "Jul 5, 2026" }],
  },
  phy101: {
    available: [{ id: "e3", title: "Mechanics Diagnostic", questions: 35, duration: 40 }],
    completed: [],
  },
  chm101: {
    available: [],
    completed: [],
  },
};

export const examsById: Record<
  string,
  { id: string; title: string; course: string; courseId: string; duration: number; questionCount: number; instructions: string[] }
> = {
  e1: {
    id: "e1",
    title: "Algebra & Functions Mock Test",
    course: "MTH 101",
    courseId: "mth101",
    duration: 45,
    questionCount: 4,
    instructions: [
      "This test contains 4 questions and is timed for 45 minutes.",
      "Once started, the timer cannot be paused.",
      "You can flag questions to revisit before submitting.",
      "The test auto-submits when time runs out.",
      "You will see your score immediately after submitting.",
    ],
  },
  e2: {
    id: "e2",
    title: "Comprehension & Grammar Quiz",
    course: "GST 102",
    courseId: "gst102",
    duration: 30,
    questionCount: 4,
    instructions: [
      "This test contains 4 questions and is timed for 30 minutes.",
      "Once started, the timer cannot be paused.",
      "You can flag questions to revisit before submitting.",
      "The test auto-submits when time runs out.",
      "You will see your score immediately after submitting.",
    ],
  },
  e3: {
    id: "e3",
    title: "Mechanics Diagnostic",
    course: "PHY 101",
    courseId: "phy101",
    duration: 40,
    questionCount: 4,
    instructions: [
      "This test contains 4 questions and is timed for 40 minutes.",
      "Once started, the timer cannot be paused.",
      "You can flag questions to revisit before submitting.",
      "The test auto-submits when time runs out.",
      "You will see your score immediately after submitting.",
    ],
  },
  e4: {
    id: "e4",
    title: "Trigonometry Practice Set",
    course: "MTH 101",
    courseId: "mth101",
    duration: 30,
    questionCount: 4,
    instructions: [
      "This test contains 4 questions and is timed for 30 minutes.",
      "Once started, the timer cannot be paused.",
      "You can flag questions to revisit before submitting.",
      "The test auto-submits when time runs out.",
      "You will see your score immediately after submitting.",
    ],
  },
};

export const resultsById: Record<
  string,
  {
    id: string;
    examTitle: string;
    course: string;
    score: number;
    total: number;
    timeTaken: string;
    date: string;
    status: "pass" | "fail";
    answers: { questionId: string; selectedIndex: number | null }[];
  }
> = {
  r1: {
    id: "r1",
    examTitle: "Mock Test 3",
    course: "MTH 101",
    score: 34,
    total: 40,
    timeTaken: "38 min",
    date: "Jul 8, 2026",
    status: "pass",
    answers: [
      { questionId: "q1", selectedIndex: 1 },
      { questionId: "q2", selectedIndex: 0 },
      { questionId: "q3", selectedIndex: 2 },
      { questionId: "q4", selectedIndex: 1 },
    ],
  },
  r2: {
    id: "r2",
    examTitle: "Mock Test 2",
    course: "GST 102",
    score: 21,
    total: 30,
    timeTaken: "27 min",
    date: "Jul 5, 2026",
    status: "pass",
    answers: [
      { questionId: "q1", selectedIndex: 1 },
      { questionId: "q2", selectedIndex: 0 },
      { questionId: "q3", selectedIndex: 1 },
      { questionId: "q4", selectedIndex: 1 },
    ],
  },
  r3: {
    id: "r3",
    examTitle: "Mock Test 2",
    course: "MTH 101",
    score: 18,
    total: 40,
    timeTaken: "44 min",
    date: "Jun 29, 2026",
    status: "fail",
    answers: [
      { questionId: "q1", selectedIndex: 3 },
      { questionId: "q2", selectedIndex: 2 },
      { questionId: "q3", selectedIndex: 2 },
      { questionId: "q4", selectedIndex: 0 },
    ],
  },
};


export const notifications = [
  { id: "n1", title: "New exam available", body: "MTH 101 — Algebra & Functions Mock Test is now open.", time: "2h ago", unread: true },
  { id: "n2", title: "Result published", body: "Your GST 102 Mock Test 2 result is ready.", time: "1d ago", unread: true },
  { id: "n3", title: "Reminder", body: "You haven't practiced PHY 101 in 5 days.", time: "2d ago", unread: false },
];

export const achievements = [
  { id: "a1", title: "First Test Completed", earned: true },
  { id: "a2", title: "5-Day Streak", earned: true },
  { id: "a3", title: "90%+ Scorer", earned: false },
  { id: "a4", title: "Course Completed", earned: false },
];
