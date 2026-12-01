import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, sanitizeUser, verifyPassword } from "@/lib/auth";
import { requireAuth, SessionUser, setSessionCookie } from "@/lib/session";

type ProfileUpdateCommand = {
  name?: string;
  currentPassword?: string;
  newPassword?: string;
};

function parseProfileUpdateCommand(
  body: unknown
): { command: ProfileUpdateCommand; error: null } | { command: null; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { command: null, error: "Invalid request payload." };
  }

  const record = body as Record<string, unknown>;
  const command: ProfileUpdateCommand = {};

  if (record.name !== undefined) {
    if (typeof record.name !== "string") {
      return { command: null, error: "Name must be a string." };
    }
    const trimmedName = record.name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return { command: null, error: "Name must be between 2 and 100 characters." };
    }
    command.name = trimmedName;
  }

  if (record.newPassword !== undefined) {
    if (typeof record.newPassword !== "string" || record.newPassword.length < 8) {
      return { command: null, error: "New password must be at least 8 characters." };
    }
    if (typeof record.currentPassword !== "string" || record.currentPassword.length === 0) {
      return { command: null, error: "Current password is required." };
    }
    command.currentPassword = record.currentPassword;
    command.newPassword = record.newPassword;
  }

  if (command.name === undefined && command.newPassword === undefined) {
    return { command: null, error: "No profile or password updates provided." };
  }

  return { command, error: null };
}

export async function GET(request: Request) {
  const auth = requireAuth(request);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  return NextResponse.json({
    user: auth.session.user,
    id: auth.session.user.id,
    name: auth.session.user.name,
    email: auth.session.user.email,
    role: auth.session.user.role,
  });
}

export async function PATCH(request: Request) {
  const auth = requireAuth(request);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = parseProfileUpdateCommand(body);
  if (parsed.error !== null) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: auth.session.user.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const updateData: { name?: string; passwordHash?: string } = {};

    if (parsed.command.name !== undefined) {
      updateData.name = parsed.command.name;
    }

    if (parsed.command.newPassword !== undefined) {
      const isCurrentValid = await verifyPassword(
        parsed.command.currentPassword!,
        user.passwordHash
      );
      if (!isCurrentValid) {
        return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
      }
      updateData.passwordHash = await hashPassword(parsed.command.newPassword);
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
    });

    const sessionUser: SessionUser = sanitizeUser(updatedUser);
    const response = NextResponse.json({ user: sessionUser });
    return setSessionCookie(response, sessionUser);
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Unable to update profile." }, { status: 500 });
  }
}
