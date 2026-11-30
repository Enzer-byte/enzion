# Enzion

A secure, modern Computer-Based Training (CBT) and assessment platform built with Next.js 14 (App Router), TypeScript, Prisma, and SQLite.

---

## Architecture Overview

```
Enzion Platform Architecture
├── Student Portal (/dashboard, /exam/*, /results/*)
│   ├── Safe Question Projections (strips answer keys before submit)
│   ├── Server-Authoritative Timer & Intermediate Answer Sync
│   └── Post-Submission Graded Review Breakdown
├── Tutor Portal (/tutor/*)
│   ├── Course Management & Question Bank Authoring
│   ├── 4-Step Exam Builder Wizard
│   └── Gradebook with Cross-Tutor FERPA Isolation
├── Admin Portal (/admin/*)
│   ├── User Directory & Role Promotions
│   ├── Platform-wide Course & Exam Oversight
│   └── System Audit Activity Feed
└── Core Security Boundary (lib/session.ts, lib/assessment.ts)
    ├── Role-Based Access Control (RBAC)
    └── Server-Authoritative Grading Engine
```

---

## Tech Stack

- **Framework:** Next.js 14 (App Router with React Server & Client Components)
- **Language:** TypeScript 5
- **Database & ORM:** SQLite via `@prisma/adapter-better-sqlite3` and Prisma Client
- **Styling:** Tailwind CSS & Lucide Icons
- **Password Security:** bcryptjs

---

## Quickstart

### 1. Prerequisites
- Node.js 18+ (tested on Node 20 / 24)
- npm

### 2. Installation
```bash
git clone https://github.com/Enzer-byte/enzion.git
cd enzion
npm install
```

### 3. Environment Configuration
```bash
cp .env.example .env
```

### 4. Database Setup & Seed Data
```bash
npx prisma generate
npm run seed
```

### 5. Launch Development Server
```bash
npm run dev
```

Navigate to `http://localhost:3000`.

---

## Default Seed Accounts

The seed script creates ready-to-test accounts across all roles (Password: `Password123!`):

| Role | Email | Starting URL |
|---|---|---|
| **Student** | `student.alex@enzion.com` | `/dashboard` |
| **Tutor** | `tutor.smith@enzion.com` | `/tutor/dashboard` |
| **Admin** | `admin@enzion.com` | `/admin/dashboard` |

---

## Verification & Build

```bash
# Typecheck
npx tsc --noEmit

# Production Build
npm run build
```
