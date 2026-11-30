import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "enzion_session";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "TUTOR" | "ADMIN";
  createdAt: string | Date;
  updatedAt: string | Date;
};

type SessionPayload = {
  user: SessionUser;
  exp: number;
};

function getSessionSecret() {
  return process.env.SESSION_SECRET || "dev-enzion-session-secret-change-me";
}

function encode(value: string) {
  return Buffer.from(value).toString("base64url");
}

function decode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function signPayload(data: string) {
  return createHmac("sha256", getSessionSecret()).update(data).digest("base64url");
}

export function createSignedSession(data: SessionPayload) {
  const encoded = encode(JSON.stringify(data));
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySignedSession(value: string | null | undefined) {
  if (!value) return null;
  const [encoded, signature] = value.split(".");
  if (!encoded || !signature) return null;

  const expectedSignature = signPayload(encoded);
  if (!timingSafeEqual(signature, expectedSignature)) {
    return null;
  }

  try {
    const parsed = JSON.parse(decode(encoded)) as SessionPayload;
    if (!parsed.user || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function timingSafeEqual(left: string, right: string) {
  const bufferA = Buffer.from(left);
  const bufferB = Buffer.from(right);
  const length = Math.max(bufferA.length, bufferB.length);
  let diff = 0;
  for (let i = 0; i < length; i += 1) {
    diff |= (bufferA[i] || 0) ^ (bufferB[i] || 0);
  }
  return diff === 0;
}

export function getSessionFromRequest(request: Request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`));

  if (!cookie) return null;
  const rawValue = cookie.slice(SESSION_COOKIE_NAME.length + 1);
  return verifySignedSession(rawValue);
}

export function setSessionCookie(response: NextResponse, user: SessionUser) {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload: SessionPayload = { user, exp: expiresAt };
  const value = createSignedSession(payload);
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    path: "/",
    expires: new Date(0),
  });
  return response;
}

export function requireAuth(
  request: Request,
  allowedRoles?: Array<SessionUser["role"]>
): { session: SessionPayload; errorResponse: null } | { session: null; errorResponse: NextResponse } {
  const session = getSessionFromRequest(request);
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json({ error: "Unauthorized." }, { status: 401 }),
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return {
      session: null,
      errorResponse: NextResponse.json({ error: "Forbidden." }, { status: 403 }),
    };
  }

  return { session, errorResponse: null };
}

