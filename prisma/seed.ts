import bcrypt from 'bcryptjs';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../lib/generated/prisma/client';

const databaseUrl = process.env.DATABASE_URL ?? 'file:./prisma/dev.db';
const isPostgres = databaseUrl.startsWith('postgresql://') || databaseUrl.startsWith('postgres://');
const prisma = isPostgres
  ? new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) })
  : new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: databaseUrl }) });

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Clean existing records in correct foreign key order for idempotency
  console.log('🧹 Cleaning existing test data...');
  await prisma.examAttempt.deleteMany();
  await prisma.examQuestion.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.question.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  // 2. Hash default password
  const defaultPassword = 'Password123!';
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  // 3. Seed Users
  console.log('👤 Seeding users...');
  const admin = await prisma.user.create({
    data: {
      name: 'Admin System',
      email: 'admin@enzion.com',
      passwordHash,
      role: 'ADMIN',
    },
  });

  const tutorSmith = await prisma.user.create({
    data: {
      name: 'Dr. Arthur Smith',
      email: 'tutor.smith@enzion.com',
      passwordHash,
      role: 'TUTOR',
    },
  });

  const tutorJohnson = await prisma.user.create({
    data: {
      name: 'Prof. Elena Johnson',
      email: 'tutor.johnson@enzion.com',
      passwordHash,
      role: 'TUTOR',
    },
  });

  const studentAlex = await prisma.user.create({
    data: {
      name: 'Alex Rivera',
      email: 'student.alex@enzion.com',
      passwordHash,
      role: 'STUDENT',
    },
  });

  const studentMaria = await prisma.user.create({
    data: {
      name: 'Maria Santos',
      email: 'student.maria@enzion.com',
      passwordHash,
      role: 'STUDENT',
    },
  });

  console.log(`✓ Seeded 1 Admin, 2 Tutors, 2 Students`);

  // 4. Seed Courses
  console.log('📚 Seeding courses...');
  const courseBio = await prisma.course.create({
    data: {
      code: 'BIO-101',
      title: 'Cellular & Molecular Biology',
      description:
        'An in-depth introduction to the molecular basis of life, cellular structure and functions, genetics, and metabolic pathways.',
      tutorId: tutorSmith.id,
    },
  });

  const courseCs = await prisma.course.create({
    data: {
      code: 'CS-101',
      title: 'Introduction to Computer Science',
      description:
        'Foundational principles of computation, algorithmic problem solving, basic data structures, and computer architecture.',
      tutorId: tutorJohnson.id,
    },
  });

  const courseMth = await prisma.course.create({
    data: {
      code: 'MTH-201',
      title: 'Linear Algebra & Discrete Mathematics',
      description:
        'Vector spaces, matrix operations, eigenvalues, logic, sets, relations, and combinatorics for computational disciplines.',
      tutorId: tutorJohnson.id,
    },
  });

  console.log(`✓ Seeded 3 Courses: BIO-101, CS-101, MTH-201`);

  // 5. Seed Enrollments
  console.log('📝 Seeding enrollments...');
  await prisma.enrollment.createMany({
    data: [
      {
        studentId: studentAlex.id,
        courseId: courseBio.id,
        status: 'ACTIVE',
        progress: 85,
      },
      {
        studentId: studentAlex.id,
        courseId: courseCs.id,
        status: 'ACTIVE',
        progress: 100,
      },
      {
        studentId: studentAlex.id,
        courseId: courseMth.id,
        status: 'ACTIVE',
        progress: 60,
      },
      {
        studentId: studentMaria.id,
        courseId: courseBio.id,
        status: 'ACTIVE',
        progress: 70,
      },
      {
        studentId: studentMaria.id,
        courseId: courseCs.id,
        status: 'ACTIVE',
        progress: 90,
      },
      {
        studentId: studentMaria.id,
        courseId: courseMth.id,
        status: 'ACTIVE',
        progress: 50,
      },
    ],
  });
  console.log(`✓ Seeded enrollments for both students across all courses`);

  // 6. Seed Question Banks (5 questions per course)
  console.log('❓ Seeding question banks...');

  // BIO-101 Questions
  const bioQuestionsData = [
    {
      courseId: courseBio.id,
      authorId: tutorSmith.id,
      text: 'Which organelle is primarily responsible for the production of adenosine triphosphate (ATP) via oxidative phosphorylation?',
      options: ['Mitochondria', 'Golgi apparatus', 'Endoplasmic reticulum', 'Peroxisome'],
      correctIndex: 0,
      category: 'Cellular Metabolism',
      difficulty: 'Easy',
    },
    {
      courseId: courseBio.id,
      authorId: tutorSmith.id,
      text: 'What enzyme is responsible for unwinding the DNA double helix during replication initiation?',
      options: ['DNA Polymerase III', 'DNA Helicase', 'Topoisomerase', 'RNA Primase'],
      correctIndex: 1,
      category: 'Molecular Genetics',
      difficulty: 'Medium',
    },
    {
      courseId: courseBio.id,
      authorId: tutorSmith.id,
      text: 'During translation in eukaryotes, which codon typically serves as the primary initiation (start) codon?',
      options: ['UAA', 'UAG', 'AUG', 'UGA'],
      correctIndex: 2,
      category: 'Molecular Genetics',
      difficulty: 'Easy',
    },
    {
      courseId: courseBio.id,
      authorId: tutorSmith.id,
      text: 'Which phase of cellular respiration yields the greatest number of NADH molecules per molecule of glucose oxidized?',
      options: ['Glycolysis', 'Citric Acid (Krebs) Cycle', 'Pyruvate Oxidation', 'Electron Transport Chain'],
      correctIndex: 1,
      category: 'Cellular Metabolism',
      difficulty: 'Hard',
    },
    {
      courseId: courseBio.id,
      authorId: tutorSmith.id,
      text: 'What is the primary function of the lysosome within eukaryotic cells?',
      options: [
        'Protein folding and sorting',
        'Enzymatic hydrolysis and degradation of cellular waste',
        'Lipid biosynthesis and detoxification',
        'Ribosomal RNA synthesis',
      ],
      correctIndex: 1,
      category: 'Cell Structure',
      difficulty: 'Medium',
    },
  ];

  const bioQuestions = [];
  for (const q of bioQuestionsData) {
    bioQuestions.push(await prisma.question.create({ data: q }));
  }

  // CS-101 Questions
  const csQuestionsData = [
    {
      courseId: courseCs.id,
      authorId: tutorJohnson.id,
      text: 'What is the average-case time complexity of searching an element in a balanced binary search tree (BST) with n nodes?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 1,
      category: 'Algorithms & Data Structures',
      difficulty: 'Medium',
    },
    {
      courseId: courseCs.id,
      authorId: tutorJohnson.id,
      text: 'Which data structure operates on a Last-In, First-Out (LIFO) order?',
      options: ['Queue', 'Stack', 'Binary Heap', 'Linked List'],
      correctIndex: 1,
      category: 'Data Structures',
      difficulty: 'Easy',
    },
    {
      courseId: courseCs.id,
      authorId: tutorJohnson.id,
      text: 'In Von Neumann architecture, which CPU subsystem is directly responsible for performing arithmetic and bitwise logic operations?',
      options: ['Control Unit (CU)', 'Arithmetic Logic Unit (ALU)', 'Memory Management Unit (MMU)', 'Instruction Register (IR)'],
      correctIndex: 1,
      category: 'Computer Architecture',
      difficulty: 'Easy',
    },
    {
      courseId: courseCs.id,
      authorId: tutorJohnson.id,
      text: 'What sorting algorithm exhibits guaranteed O(n log n) worst-case time complexity by dividing arrays recursively and merging?',
      options: ['Quicksort', 'Bubble Sort', 'Merge Sort', 'Insertion Sort'],
      correctIndex: 2,
      category: 'Algorithms',
      difficulty: 'Medium',
    },
    {
      courseId: courseCs.id,
      authorId: tutorJohnson.id,
      text: 'Which hexadecimal value represents the decimal number 255?',
      options: ['0xFE', '0x100', '0xFF', '0xEF'],
      correctIndex: 2,
      category: 'Foundations of Computing',
      difficulty: 'Easy',
    },
  ];

  const csQuestions = [];
  for (const q of csQuestionsData) {
    csQuestions.push(await prisma.question.create({ data: q }));
  }

  // MTH-201 Questions
  const mthQuestionsData = [
    {
      courseId: courseMth.id,
      authorId: tutorJohnson.id,
      text: 'If the determinant of a square matrix A is equal to 0, which of the following statements is TRUE?',
      options: [
        'A is invertible',
        'The columns of A are linearly independent',
        'A does not have an inverse (singular matrix)',
        'A has an eigenvalue of 1',
      ],
      correctIndex: 2,
      category: 'Linear Algebra',
      difficulty: 'Medium',
    },
    {
      courseId: courseMth.id,
      authorId: tutorJohnson.id,
      text: 'Let A be an n × n matrix. If λ is an eigenvalue of A with corresponding eigenvector v, which equation holds true?',
      options: ['Av = λv', 'Aλ = v', 'vA = λI', 'Av = 0'],
      correctIndex: 0,
      category: 'Linear Algebra',
      difficulty: 'Easy',
    },
    {
      courseId: courseMth.id,
      authorId: tutorJohnson.id,
      text: 'How many distinct subsets does a finite set S contain if |S| = 5?',
      options: ['10', '25', '32', '64'],
      correctIndex: 2,
      category: 'Combinatorics & Sets',
      difficulty: 'Easy',
    },
    {
      courseId: courseMth.id,
      authorId: tutorJohnson.id,
      text: "In discrete mathematics, what is the contrapositive of the logical conditional statement 'If P, then Q' (P → Q)?",
      options: ['If Q, then P', 'If not P, then not Q', 'If not Q, then not P', 'P and not Q'],
      correctIndex: 2,
      category: 'Mathematical Logic',
      difficulty: 'Medium',
    },
    {
      courseId: courseMth.id,
      authorId: tutorJohnson.id,
      text: 'What is the rank of the 3 × 3 identity matrix I3?',
      options: ['1', '2', '3', '0'],
      correctIndex: 2,
      category: 'Linear Algebra',
      difficulty: 'Easy',
    },
  ];

  const mthQuestions = [];
  for (const q of mthQuestionsData) {
    mthQuestions.push(await prisma.question.create({ data: q }));
  }

  console.log(`✓ Seeded ${bioQuestions.length + csQuestions.length + mthQuestions.length} categorized questions`);

  // 7. Seed Exams
  console.log('📋 Seeding published exams...');
  const examBio = await prisma.exam.create({
    data: {
      courseId: courseBio.id,
      tutorId: tutorSmith.id,
      title: 'BIO-101 Midterm Examination',
      description: 'Comprehensive evaluation covering cell structure, enzymatic respiration, and molecular genetics.',
      durationMinutes: 60,
      passingScore: 60,
      status: 'PUBLISHED',
      examQuestions: {
        create: bioQuestions.map((q, idx) => ({
          questionId: q.id,
          sortOrder: idx + 1,
        })),
      },
    },
  });

  const examCs = await prisma.exam.create({
    data: {
      courseId: courseCs.id,
      tutorId: tutorJohnson.id,
      title: 'CS-101 Fundamentals Final Assessment',
      description: 'Assessment on core data structures, computational time complexity, and computer architecture.',
      durationMinutes: 45,
      passingScore: 60,
      status: 'PUBLISHED',
      examQuestions: {
        create: csQuestions.map((q, idx) => ({
          questionId: q.id,
          sortOrder: idx + 1,
        })),
      },
    },
  });

  const examMth = await prisma.exam.create({
    data: {
      courseId: courseMth.id,
      tutorId: tutorJohnson.id,
      title: 'MTH-201 Linear Algebra & Logic Proficiency Exam',
      description: 'Testing matrix operations, eigenvalues, logical implications, and set theory.',
      durationMinutes: 50,
      passingScore: 60,
      status: 'PUBLISHED',
      examQuestions: {
        create: mthQuestions.map((q, idx) => ({
          questionId: q.id,
          sortOrder: idx + 1,
        })),
      },
    },
  });

  console.log(`✓ Seeded 3 Published Exams with questions linked`);

  // 8. Seed Exam Attempts & Submissions
  console.log('📊 Seeding exam attempts and student submissions...');
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const hourMs = 60 * 60 * 1000;

  // Helper to build responses and score
  const makeSubmission = (
    questions: Array<{ id: string; correctIndex: number }>,
    studentSelections: number[]
  ) => {
    const responses = questions.map((q, i) => ({
      questionId: q.id,
      selectedIndex: studentSelections[i] ?? -1,
    }));
    let correctCount = 0;
    questions.forEach((q, i) => {
      if (studentSelections[i] === q.correctIndex) {
        correctCount++;
      }
    });
    const score = Math.round((correctCount / questions.length) * 100);
    return { responses, score };
  };

  // Attempt 1: Alex on CS-101 (100% Score - 5/5 correct)
  // CS answers: [1, 1, 1, 2, 2]
  const alexCs = makeSubmission(csQuestions, [1, 1, 1, 2, 2]);
  const alexCsStarted = new Date(now - 3 * dayMs);
  const alexCsDuration = 1540; // ~25.6 minutes
  await prisma.examAttempt.create({
    data: {
      examId: examCs.id,
      studentId: studentAlex.id,
      startedAt: alexCsStarted,
      submittedAt: new Date(alexCsStarted.getTime() + alexCsDuration * 1000),
      durationSeconds: alexCsDuration,
      totalQuestions: csQuestions.length,
      score: alexCs.score, // 100%
      status: 'SUBMITTED',
      responses: alexCs.responses,
    },
  });

  // Attempt 2: Alex on BIO-101 (80% Score - 4/5 correct: Q4 wrong)
  // BIO answers: [0, 1, 2, 1, 1] -> Alex: [0, 1, 2, 0, 1]
  const alexBio = makeSubmission(bioQuestions, [0, 1, 2, 0, 1]);
  const alexBioStarted = new Date(now - 2 * dayMs);
  const alexBioDuration = 2100; // 35 minutes
  await prisma.examAttempt.create({
    data: {
      examId: examBio.id,
      studentId: studentAlex.id,
      startedAt: alexBioStarted,
      submittedAt: new Date(alexBioStarted.getTime() + alexBioDuration * 1000),
      durationSeconds: alexBioDuration,
      totalQuestions: bioQuestions.length,
      score: alexBio.score, // 80%
      status: 'SUBMITTED',
      responses: alexBio.responses,
    },
  });

  // Attempt 3: Maria on BIO-101 (100% Score - 5/5 correct)
  // BIO answers: [0, 1, 2, 1, 1]
  const mariaBio = makeSubmission(bioQuestions, [0, 1, 2, 1, 1]);
  const mariaBioStarted = new Date(now - 1 * dayMs);
  const mariaBioDuration = 1980; // 33 minutes
  await prisma.examAttempt.create({
    data: {
      examId: examBio.id,
      studentId: studentMaria.id,
      startedAt: mariaBioStarted,
      submittedAt: new Date(mariaBioStarted.getTime() + mariaBioDuration * 1000),
      durationSeconds: mariaBioDuration,
      totalQuestions: bioQuestions.length,
      score: mariaBio.score, // 100%
      status: 'SUBMITTED',
      responses: mariaBio.responses,
    },
  });

  // Attempt 4: Maria on CS-101 (80% Score - 4/5 correct: Q3 wrong)
  // CS answers: [1, 1, 1, 2, 2] -> Maria: [1, 1, 0, 2, 2]
  const mariaCs = makeSubmission(csQuestions, [1, 1, 0, 2, 2]);
  const mariaCsStarted = new Date(now - 18 * hourMs);
  const mariaCsDuration = 1850; // ~30.8 minutes
  await prisma.examAttempt.create({
    data: {
      examId: examCs.id,
      studentId: studentMaria.id,
      startedAt: mariaCsStarted,
      submittedAt: new Date(mariaCsStarted.getTime() + mariaCsDuration * 1000),
      durationSeconds: mariaCsDuration,
      totalQuestions: csQuestions.length,
      score: mariaCs.score, // 80%
      status: 'SUBMITTED',
      responses: mariaCs.responses,
    },
  });

  // Attempt 5: Alex on MTH-201 (60% Score - 3/5 correct: Q3, Q4 wrong)
  // MTH answers: [2, 0, 2, 2, 2] -> Alex: [2, 0, 1, 0, 2]
  const alexMth = makeSubmission(mthQuestions, [2, 0, 1, 0, 2]);
  const alexMthStarted = new Date(now - 12 * hourMs);
  const alexMthDuration = 2400; // 40 minutes
  await prisma.examAttempt.create({
    data: {
      examId: examMth.id,
      studentId: studentAlex.id,
      startedAt: alexMthStarted,
      submittedAt: new Date(alexMthStarted.getTime() + alexMthDuration * 1000),
      durationSeconds: alexMthDuration,
      totalQuestions: mthQuestions.length,
      score: alexMth.score, // 60%
      status: 'SUBMITTED',
      responses: alexMth.responses,
    },
  });

  // Attempt 6: Maria on MTH-201 (80% Score - 4/5 correct: Q5 wrong)
  // MTH answers: [2, 0, 2, 2, 2] -> Maria: [2, 0, 2, 2, 1]
  const mariaMth = makeSubmission(mthQuestions, [2, 0, 2, 2, 1]);
  const mariaMthStarted = new Date(now - 6 * hourMs);
  const mariaMthDuration = 2200; // ~36.6 minutes
  await prisma.examAttempt.create({
    data: {
      examId: examMth.id,
      studentId: studentMaria.id,
      startedAt: mariaMthStarted,
      submittedAt: new Date(mariaMthStarted.getTime() + mariaMthDuration * 1000),
      durationSeconds: mariaMthDuration,
      totalQuestions: mthQuestions.length,
      score: mariaMth.score, // 80%
      status: 'SUBMITTED',
      responses: mariaMth.responses,
    },
  });

  console.log(`✓ Seeded 6 completed Exam Attempts with varied scores (100%, 80%, 60%)`);
  console.log('✨ Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during database seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
