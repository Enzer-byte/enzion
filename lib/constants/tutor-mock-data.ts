// Mock data for the Tutor role — prototype only, no backend yet.

export const tutorUser = {
  name: "Bro. Daniel Okafor",
  email: "daniel.okafor@enzion.app",
  role: "tutor" as const,
};

export const tutorCourses = [
  { id: "mth101", code: "MTH 101", title: "Elementary Mathematics I", studentCount: 42, examCount: 3, questionCount: 120, status: "active" as const },
  { id: "mth201", code: "MTH 201", title: "Elementary Mathematics II", studentCount: 18, examCount: 1, questionCount: 60, status: "draft" as const },
  { id: "gst102", code: "GST 102", title: "Use of English", studentCount: 55, examCount: 2, questionCount: 90, status: "active" as const },
];

export const questionCategories = [
  { id: "c1", name: "Algebra", questionCount: 45 },
  { id: "c2", name: "Trigonometry", questionCount: 28 },
  { id: "c3", name: "Calculus", questionCount: 22 },
  { id: "c4", name: "Statistics", questionCount: 15 },
  { id: "c5", name: "Comprehension", questionCount: 30 },
];

export const tutorQuestionBank = [
  { id: "tq1", text: "If f(x) = 3x² − 5x + 2, what is f(2)?", category: "Algebra", difficulty: "Medium" as const, course: "MTH 101", options: ["4", "8", "12", "16"], correctIndex: 1 },
  { id: "tq2", text: "Simplify: (2x³y²) × (3xy⁴)", category: "Algebra", difficulty: "Easy" as const, course: "MTH 101", options: ["6x⁴y⁶", "5x⁴y⁶", "6x³y⁸", "6x⁴y⁸"], correctIndex: 0 },
  { id: "tq3", text: "What is the derivative of sin(x) with respect to x?", category: "Calculus", difficulty: "Hard" as const, course: "MTH 101", options: ["−cos(x)", "cos(x)", "−sin(x)", "tan(x)"], correctIndex: 1 },
  { id: "tq4", text: "Solve for x: 2x + 7 = 19", category: "Algebra", difficulty: "Easy" as const, course: "MTH 101", options: ["5", "6", "7", "8"], correctIndex: 1 },
  { id: "tq5", text: "What is sin(30°)?", category: "Trigonometry", difficulty: "Easy" as const, course: "MTH 101", options: ["0.5", "0.87", "1", "0"], correctIndex: 0 },
  { id: "tq6", text: "Find the mean of: 4, 8, 6, 5, 3", category: "Statistics", difficulty: "Medium" as const, course: "MTH 101", options: ["5.2", "5.0", "4.8", "6.0"], correctIndex: 0 },
];

export const tutorExams = [
  { id: "ex1", title: "Algebra & Functions Mock Test", course: "MTH 101", questionCount: 40, duration: 45, status: "published" as const, submissions: 34, avgScore: 68 },
  { id: "ex2", title: "Trigonometry Practice Set", course: "MTH 101", questionCount: 25, duration: 30, status: "published" as const, submissions: 21, avgScore: 54 },
  { id: "ex3", title: "Calculus Diagnostic", course: "MTH 101", questionCount: 20, duration: 25, status: "draft" as const, submissions: 0, avgScore: 0 },
];

export const studentSubmissions = [
  { id: "s1", studentName: "Grace Adeyemi", exam: "Algebra & Functions Mock Test", score: 34, total: 40, date: "Jul 8, 2026", status: "pass" as const },
  { id: "s2", studentName: "Michael Ibe", exam: "Algebra & Functions Mock Test", score: 22, total: 40, date: "Jul 8, 2026", status: "fail" as const },
  { id: "s3", studentName: "Ruth Nnamdi", exam: "Trigonometry Practice Set", score: 19, total: 25, date: "Jul 7, 2026", status: "pass" as const },
  { id: "s4", studentName: "Samuel Ojo", exam: "Algebra & Functions Mock Test", score: 30, total: 40, date: "Jul 6, 2026", status: "pass" as const },
  { id: "s5", studentName: "Blessing Eze", exam: "Trigonometry Practice Set", score: 11, total: 25, date: "Jul 6, 2026", status: "fail" as const },
];

export const studentPerformanceDetail = {
  "s1": {
    studentName: "Grace Adeyemi",
    email: "grace.adeyemi@enzion.app",
    testsTaken: 6,
    avgScore: 78,
    history: [
      { date: "Jun 10", score: 52 },
      { date: "Jun 17", score: 58 },
      { date: "Jun 24", score: 45 },
      { date: "Jul 1", score: 63 },
      { date: "Jul 8", score: 85 },
    ],
    recentSubmissions: [
      { exam: "Algebra & Functions Mock Test", score: 34, total: 40, date: "Jul 8, 2026" },
      { exam: "Trigonometry Practice Set", score: 19, total: 25, date: "Jun 29, 2026" },
    ],
  },
};

export const questionStats = [
  { id: "tq1", text: "If f(x) = 3x² − 5x + 2, what is f(2)?", timesAsked: 42, correctRate: 71 },
  { id: "tq3", text: "What is the derivative of sin(x) with respect to x?", timesAsked: 38, correctRate: 34 },
  { id: "tq5", text: "What is sin(30°)?", timesAsked: 40, correctRate: 45 },
  { id: "tq2", text: "Simplify: (2x³y²) × (3xy⁴)", timesAsked: 36, correctRate: 82 },
];

export const weakTopicsOverview = [
  { topic: "Calculus — Derivatives", avgAccuracy: 34, studentsStruggling: 26 },
  { topic: "Trigonometry — Special Angles", avgAccuracy: 45, studentsStruggling: 19 },
  { topic: "Algebra — Quadratics", avgAccuracy: 58, studentsStruggling: 14 },
];
