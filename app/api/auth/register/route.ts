import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, sanitizeUser } from "@/lib/auth";
import { setSessionCookie } from "@/lib/session";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const rate = checkRateLimit("auth:register", getClientIp(request), 20, 60_000);
    if (!rate.allowed) {
      return rateLimitResponse(rate.retryAfterSeconds);
    }

    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    const role = String(body?.role ?? "STUDENT").toUpperCase();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required." }, { status: 400 });
    }

    if (body?.role !== undefined && String(body.role).trim().toUpperCase() !== "STUDENT") {
      return NextResponse.json({ error: "Only student registration is allowed." }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "User already exists." }, { status: 409 });
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await hashPassword(password),
        role: "STUDENT",
      },
    });

    const safeUser = sanitizeUser(user);
    const response = NextResponse.json({ user: safeUser }, { status: 201 });
    return setSessionCookie(response, safeUser);
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Unable to create user." }, { status: 500 });
  }
}
