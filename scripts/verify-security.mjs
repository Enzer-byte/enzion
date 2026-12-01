import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import Database from "better-sqlite3";

const explicitBaseUrl = process.env.TEST_BASE_URL;
const skipServerStart = process.env.SKIP_SERVER_START === "1" || process.env.SKIP_SERVER_START === "true";
const port = Number(process.env.TEST_PORT || 3459);
const baseUrl = (explicitBaseUrl || `http://127.0.0.1:${port}`).replace(/\/+$/, "");

function resolveSqlitePath() {
  const raw = process.env.DATABASE_URL || "file:./prisma/dev.db";
  const stripped = raw.startsWith("file:") ? raw.slice("file:".length) : raw;
  return path.resolve(process.cwd(), stripped);
}

function extractSessionCookie(headers, existingCookie) {
  const setCookies =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : headers.get("set-cookie")
        ? [headers.get("set-cookie")]
        : [];

  let nextCookie = existingCookie;
  for (const rawCookie of setCookies) {
    const firstPart = rawCookie.split(";")[0]?.trim();
    if (firstPart && firstPart.startsWith("enzion_session=")) {
      nextCookie = firstPart;
    }
  }
  return nextCookie;
}

function createClient() {
  let cookie = "";

  async function request(pathname, options = {}) {
    const headers = new Headers(options.headers || {});
    if (cookie) {
      headers.set("cookie", cookie);
    }
    if (options.body !== undefined && !headers.has("content-type")) {
      headers.set("content-type", "application/json");
    }

    const response = await fetch(`${baseUrl}${pathname}`, {
      ...options,
      headers,
      body: options.body !== undefined && typeof options.body !== "string"
        ? JSON.stringify(options.body)
        : options.body,
    });

    cookie = extractSessionCookie(response.headers, cookie);

    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    return { status: response.status, data, headers: response.headers };
  }

  async function login(email, password) {
    const res = await request("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    assert.equal(res.status, 200, `login failed for ${email}: status ${res.status}`);
    return res;
  }

  return { request, login };
}

async function waitForServer(timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${baseUrl}/api/auth/me`);
      if (res.status === 401 || res.status === 200) {
        return;
      }
    } catch {
      // Server not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Timed out waiting for server at ${baseUrl}`);
}

function startNextServer() {
  const logs = [];
  const nextBin = path.resolve(process.cwd(), "node_modules/next/dist/bin/next");
  const child = spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    cwd: process.cwd(),
    env: { ...process.env },
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
  });

  child.stdout.on("data", (chunk) => logs.push(chunk.toString()));
  child.stderr.on("data", (chunk) => logs.push(chunk.toString()));

  return { child, logs };
}

async function stopServer(child) {
  if (!child) return;
  const pid = child.pid;
  const killGroup = (signal) => {
    try {
      if (pid) process.kill(-pid, signal);
    } catch {
      try {
        child.kill(signal);
      } catch {}
    }
  };

  if (child.exitCode === null) {
    killGroup("SIGTERM");
    await new Promise((resolve) => {
      const timer = setTimeout(() => {
        if (child.exitCode === null) {
          killGroup("SIGKILL");
        }
        resolve();
      }, 3000);
      child.once("exit", () => {
        clearTimeout(timer);
        resolve();
      });
    });
  }

  child.stdout?.destroy();
  child.stderr?.destroy();
  child.unref();
}

async function runSuite() {
  const createdAttemptIds = [];
  const createdUserEmails = [];
  let serverHandle = null;

  try {
    if (!explicitBaseUrl && !skipServerStart) {
      serverHandle = startNextServer();
      try {
        await waitForServer();
      } catch (err) {
        const output = serverHandle.logs.join("");
        throw new Error(`${err.message}\nServer logs:\n${output}`);
      }
    } else {
      await waitForServer(10000);
    }

    const anon = createClient();

    for (const privilegedRole of ["ADMIN", "TUTOR"]) {
      const res = await anon.request("/api/auth/register", {
        method: "POST",
        body: {
          name: "Privilege Escalation Test",
          email: `priv-${privilegedRole.toLowerCase()}-${Date.now()}@enzion.com`,
          password: "Password123!",
          role: privilegedRole,
        },
      });
      assert.equal(
        res.status,
        400,
        `public registration with role=${privilegedRole} must return 400, got ${res.status}`
      );
    }

    for (const protectedPath of ["/api/auth/me", "/api/admin/users", "/api/admin/stats"]) {
      const res = await anon.request(protectedPath);
      assert.equal(
        res.status,
        401,
        `unauthenticated GET ${protectedPath} must return 401, got ${res.status}`
      );
    }

    const admin = createClient();
    await admin.login("admin@enzion.com", "Password123!");

    const adminResultsRes = await admin.request("/api/results");
    assert.equal(adminResultsRes.status, 200, "admin GET /api/results must return 200");
    const allResults = adminResultsRes.data?.results || [];

    const mariaAttempt = allResults.find((r) => r.student?.email === "student.maria@enzion.com");
    assert.ok(mariaAttempt, "seeded attempt for student.maria@enzion.com must exist");

    const csAttempt = allResults.find((r) => r.exam?.course?.code === "CS-101");
    assert.ok(csAttempt, "seeded attempt for CS-101 must exist");

    const coursesRes = await admin.request("/api/courses");
    assert.equal(coursesRes.status, 200, "admin GET /api/courses must return 200");
    const csCourse = (coursesRes.data?.courses || []).find((c) => c.code === "CS-101");
    assert.ok(csCourse, "seeded course CS-101 must exist");

    const student = createClient();
    await student.login("student.alex@enzion.com", "Password123!");

    for (const forbiddenPath of ["/api/admin/users", "/api/admin/stats", "/api/questions"]) {
      const res = await student.request(forbiddenPath);
      assert.equal(
        res.status,
        403,
        `student GET ${forbiddenPath} must return 403, got ${res.status}`
      );
    }

    const studentBulkRes = await student.request("/api/questions/bulk", {
      method: "POST",
      body: { courseId: csCourse.id, rows: [] },
    });
    assert.equal(
      studentBulkRes.status,
      403,
      `student POST /api/questions/bulk must return 403, got ${studentBulkRes.status}`
    );

    const examsRes = await student.request("/api/exams");
    assert.equal(examsRes.status, 200, "student GET /api/exams must return 200");
    const publishedExam = (examsRes.data?.exams || []).find((e) => e.status === "published");
    assert.ok(publishedExam, "at least one published exam must exist for student");

    const examDetailRes = await student.request(`/api/exams/${publishedExam.id}`);
    assert.equal(examDetailRes.status, 200, "student GET /api/exams/[id] must return 200");
    const examQuestions = examDetailRes.data?.exam?.examQuestions || [];
    assert.ok(examQuestions.length > 0, "published exam must contain questions");
    for (const eq of examQuestions) {
      assert.equal(
        Object.prototype.hasOwnProperty.call(eq.question, "correctIndex"),
        false,
        `student GET /api/exams/[id] leaked correctIndex on question ${eq.question?.id}`
      );
    }

    const otherResultRes = await student.request(`/api/results/${mariaAttempt.id}`);
    assert.equal(
      otherResultRes.status,
      403,
      `student viewing another student's result must return 403, got ${otherResultRes.status}`
    );

    const otherReviewRes = await student.request(`/api/results/${mariaAttempt.id}/review`);
    assert.equal(
      otherReviewRes.status,
      403,
      `student viewing another student's review must return 403, got ${otherReviewRes.status}`
    );

    const startAttemptRes = await student.request(`/api/exams/${publishedExam.id}/attempts`, {
      method: "POST",
    });
    assert.ok(
      startAttemptRes.status === 201 || startAttemptRes.status === 200,
      `student starting attempt must return 201 or 200, got ${startAttemptRes.status}`
    );
    const inProgressAttempt = startAttemptRes.data?.attempt;
    assert.ok(inProgressAttempt?.id, "started attempt must return an attempt id");
    if (startAttemptRes.data?.resumed === false) {
      createdAttemptIds.push(inProgressAttempt.id);
    }

    const inProgressReviewRes = await student.request(`/api/results/${inProgressAttempt.id}/review`);
    assert.equal(
      inProgressReviewRes.status,
      400,
      `reviewing an IN_PROGRESS attempt must return 400, got ${inProgressReviewRes.status}`
    );

    const tutor = createClient();
    await tutor.login("tutor.smith@enzion.com", "Password123!");

    for (const adminPath of ["/api/admin/users", "/api/admin/stats"]) {
      const res = await tutor.request(adminPath);
      assert.equal(
        res.status,
        403,
        `tutor GET ${adminPath} must return 403, got ${res.status}`
      );
    }

    const tutorCrossBulkRes = await tutor.request("/api/questions/bulk", {
      method: "POST",
      body: {
        courseId: csCourse.id,
        rows: [
          {
            text: "Unauthorized cross-tutor question",
            options: ["A", "B", "C", "D"],
            correctIndex: 0,
          },
        ],
      },
    });
    assert.equal(
      tutorCrossBulkRes.status,
      403,
      `tutor bulk-uploading to another tutor's course must return 403, got ${tutorCrossBulkRes.status}`
    );

    const tutorCrossResultRes = await tutor.request(`/api/results/${csAttempt.id}`);
    assert.equal(
      tutorCrossResultRes.status,
      403,
      `tutor inspecting another tutor's attempt result must return 403, got ${tutorCrossResultRes.status}`
    );

    const tutorCrossReviewRes = await tutor.request(`/api/results/${csAttempt.id}/review`);
    assert.equal(
      tutorCrossReviewRes.status,
      403,
      `tutor inspecting another tutor's attempt review must return 403, got ${tutorCrossReviewRes.status}`
    );

    const tempUser = createClient();
    const tempEmail = `sec-profile-${Date.now()}@enzion.com`;
    const registerTempRes = await tempUser.request("/api/auth/register", {
      method: "POST",
      body: {
        name: "Temporary Security User",
        email: tempEmail,
        password: "Password123!",
      },
    });
    assert.equal(
      registerTempRes.status,
      201,
      `registering temporary test user must return 201, got ${registerTempRes.status}`
    );
    createdUserEmails.push(tempEmail);

    const wrongPwdRes = await tempUser.request("/api/auth/me", {
      method: "PATCH",
      body: {
        currentPassword: "WrongPassword123!",
        newPassword: "NewPassword123!",
      },
    });
    assert.equal(
      wrongPwdRes.status,
      400,
      `PATCH /api/auth/me with wrong currentPassword must return 400, got ${wrongPwdRes.status}`
    );

    const updatedName = "Updated Security User";
    const updateNameRes = await tempUser.request("/api/auth/me", {
      method: "PATCH",
      body: { name: updatedName },
    });
    assert.equal(
      updateNameRes.status,
      200,
      `PATCH /api/auth/me name update must return 200, got ${updateNameRes.status}`
    );
    assert.equal(
      updateNameRes.data?.user?.name,
      updatedName,
      "PATCH /api/auth/me response must return updated name"
    );

    const meAfterRes = await tempUser.request("/api/auth/me");
    assert.equal(meAfterRes.status, 200, "GET /api/auth/me after PATCH must return 200");
    assert.equal(
      meAfterRes.data?.user?.name,
      updatedName,
      "GET /api/auth/me must reflect updated name from refreshed session cookie"
    );

    console.log("All security and integration checks passed.");
  } finally {
    if (serverHandle) {
      await stopServer(serverHandle.child);
    }

    if (createdAttemptIds.length > 0 || createdUserEmails.length > 0) {
      const db = new Database(resolveSqlitePath());
      try {
        for (const attemptId of createdAttemptIds) {
          db.prepare("DELETE FROM ExamAttempt WHERE id = ?").run(attemptId);
        }
        for (const email of createdUserEmails) {
          db.prepare("DELETE FROM User WHERE email = ?").run(email);
        }
      } finally {
        db.close();
      }
    }
  }
}

runSuite().catch((err) => {
  console.error(err);
  process.exit(1);
});
