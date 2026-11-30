## Summary

<!-- Pick the smallest visual view: component tree, call tree, diff-sketch, or shallow file tree. Avoid narrative preamble. -->

```text
app/
├── (admin)/admin/              # Admin overview, user directories, courses/exams oversight
├── (auth)/                     # Boundary-disciplined registration & session auth
├── (student)/                  # Real exam session, server timer, and answer review
└── (tutor)/tutor/              # Live question bank, 4-step exam wizard, student gradebook
```

## Evidence

- **Before:**
  - UI screens relied on static fixtures.
  - Answer keys were accessible on client prior to submission.
  - Public registration accepted privileged roles.
- **After:**
  - 0 occurrences of mock data imports in active routes.
  - Next.js build compiled all 52 static and dynamic routes.
  - Server-authoritative timer and answer evaluation with safe question projections.
  - Automated browser testing passed across Student, Tutor, and Admin roles.

## Merge Danger

**Door:** Two-way door

Non-destructive schema migrations and fully isolated API handlers.

**Blast Radius:** Platform-wide CBT State & Boundaries

Touches authentication guards, student assessment flow, tutor exam builder, and admin user directories.
