// Mock data for the Administrator role — prototype only, no backend yet.

export const adminUser = {
  name: "Pastor Samuel Adewale",
  email: "samuel.adewale@enzion.app",
  role: "admin" as const,
};

export const platformStats = {
  totalStudents: 231,
  totalTutors: 8,
  totalCourses: 12,
  totalExams: 34,
  activeThisWeek: 156,
};

export const adminTutors: {
  id: string;
  name: string;
  email: string;
  courses: number;
  students: number;
  status: "active" | "pending" | "suspended";
  joined: string;
}[] = [
  { id: "t1", name: "Bro. Daniel Okafor", email: "daniel.okafor@enzion.app", courses: 3, students: 42, status: "active", joined: "Mar 2026" },
  { id: "t2", name: "Sis. Blessing Nwachukwu", email: "blessing.n@enzion.app", courses: 2, students: 55, status: "active", joined: "Feb 2026" },
  { id: "t3", name: "Bro. Emmanuel Eze", email: "emmanuel.eze@enzion.app", courses: 1, students: 20, status: "active", joined: "May 2026" },
  { id: "t4", name: "Sis. Faith Balogun", email: "faith.balogun@enzion.app", courses: 1, students: 0, status: "pending", joined: "Jul 2026" },
];

export const adminStudents: {
  id: string;
  name: string;
  email: string;
  coursesEnrolled: number;
  testsTaken: number;
  avgScore: number;
  status: "active" | "suspended";
  joined: string;
}[] = [
  { id: "st1", name: "Grace Adeyemi", email: "grace.adeyemi@enzion.app", coursesEnrolled: 2, testsTaken: 6, avgScore: 78, status: "active", joined: "Apr 2026" },
  { id: "st2", name: "Michael Ibe", email: "michael.ibe@enzion.app", coursesEnrolled: 1, testsTaken: 3, avgScore: 55, status: "active", joined: "May 2026" },
  { id: "st3", name: "Ruth Nnamdi", email: "ruth.nnamdi@enzion.app", coursesEnrolled: 1, testsTaken: 4, avgScore: 76, status: "active", joined: "Apr 2026" },
  { id: "st4", name: "Samuel Ojo", email: "samuel.ojo@enzion.app", coursesEnrolled: 2, testsTaken: 5, avgScore: 75, status: "active", joined: "Jun 2026" },
  { id: "st5", name: "Blessing Eze", email: "blessing.eze@enzion.app", coursesEnrolled: 1, testsTaken: 2, avgScore: 44, status: "suspended", joined: "Jun 2026" },
];

export const adminCourses = [
  { id: "mth101", code: "MTH 101", title: "Elementary Mathematics I", tutor: "Bro. Daniel Okafor", students: 42, exams: 3, status: "active" as const },
  { id: "gst102", code: "GST 102", title: "Use of English", tutor: "Sis. Blessing Nwachukwu", students: 55, exams: 2, status: "active" as const },
  { id: "phy101", code: "PHY 101", title: "General Physics I", tutor: "Bro. Emmanuel Eze", students: 20, exams: 1, status: "active" as const },
  { id: "chm101", code: "CHM 101", title: "General Chemistry I", tutor: "Sis. Faith Balogun", students: 0, exams: 0, status: "draft" as const },
];

export const adminExams = [
  { id: "ex1", title: "Algebra & Functions Mock Test", course: "MTH 101", tutor: "Bro. Daniel Okafor", submissions: 34, avgScore: 68, status: "published" as const },
  { id: "ex2", title: "Trigonometry Practice Set", course: "MTH 101", tutor: "Bro. Daniel Okafor", submissions: 21, avgScore: 54, status: "published" as const },
  { id: "ex3", title: "Comprehension & Grammar Quiz", course: "GST 102", tutor: "Sis. Blessing Nwachukwu", submissions: 40, avgScore: 71, status: "published" as const },
  { id: "ex4", title: "Calculus Diagnostic", course: "MTH 101", tutor: "Bro. Daniel Okafor", submissions: 0, avgScore: 0, status: "draft" as const },
];

export const platformGrowth = [
  { date: "Feb", students: 40 },
  { date: "Mar", students: 78 },
  { date: "Apr", students: 130 },
  { date: "May", students: 168 },
  { date: "Jun", students: 205 },
  { date: "Jul", students: 231 },
];

export const roles = [
  {
    id: "r-admin",
    name: "Administrator",
    description: "Full platform access — manage tutors, students, courses, and system settings.",
    permissions: ["Manage users", "Manage courses", "Manage exams", "View analytics", "System settings", "Audit logs"],
    userCount: 1,
  },
  {
    id: "r-tutor",
    name: "Tutor",
    description: "Can create courses, build exams, and view performance for their own students.",
    permissions: ["Manage own courses", "Manage own exams", "View own student results", "View own analytics"],
    userCount: 8,
  },
  {
    id: "r-student",
    name: "Student",
    description: "Can enroll in courses, take exams, and view their own results.",
    permissions: ["Enroll in courses", "Take exams", "View own results"],
    userCount: 231,
  },
];

export const auditLogs = [
  { id: "l1", actor: "Pastor Samuel Adewale", action: "Suspended student account", target: "Blessing Eze", time: "Jul 11, 2026 · 3:42 PM" },
  { id: "l2", actor: "Bro. Daniel Okafor", action: "Published exam", target: "Algebra & Functions Mock Test", time: "Jul 10, 2026 · 11:05 AM" },
  { id: "l3", actor: "Sis. Blessing Nwachukwu", action: "Created course", target: "GST 102 — Use of English", time: "Jul 9, 2026 · 9:20 AM" },
  { id: "l4", actor: "Pastor Samuel Adewale", action: "Approved tutor account", target: "Sis. Faith Balogun", time: "Jul 8, 2026 · 2:15 PM" },
  { id: "l5", actor: "System", action: "Auto-submitted expired exam", target: "Ruth Nnamdi — Trigonometry Practice Set", time: "Jul 7, 2026 · 6:00 PM" },
];

export const announcements = [
  { id: "a1", title: "Platform maintenance this weekend", body: "Enzion will be briefly unavailable Saturday 11 PM–12 AM for scheduled maintenance.", audience: "All users", date: "Jul 10, 2026", published: true },
  { id: "a2", title: "New CHM 101 course launching soon", body: "General Chemistry I practice questions are being added — available by end of month.", audience: "Students", date: "Jul 8, 2026", published: true },
  { id: "a3", title: "Tutor onboarding call — July 20", body: "New tutors, join the onboarding walkthrough on Zoom.", audience: "Tutors", date: "Jul 12, 2026", published: false },
];
