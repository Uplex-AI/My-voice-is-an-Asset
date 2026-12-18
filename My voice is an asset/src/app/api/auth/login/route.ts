import { NextRequest, NextResponse } from "next/server";
import {
  adminSessionMaxAge,
  createAdminSession,
  createCsrfToken,
  isHttpsBrowserContext,
  isSameOriginRequest,
  SESSION_COOKIE,
  verifyAdminPassword,
} from "@/lib/auth";
import { readRuntimeEnv } from "@/lib/runtime-env";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Sign-in must start from this website." }, { status: 403 });
  }

  const adminEmail = readRuntimeEnv("ADMIN_EMAIL");
  const adminPassword = readRuntimeEnv("ADMIN_PASSWORD");
  const sessionSecret = readRuntimeEnv("SESSION_SECRET");
  if (!adminEmail || !adminPassword || !sessionSecret || sessionSecret.length < 32) {
    return NextResponse.json({ error: "Admin sign-in is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD, and a SESSION_SECRET of at least 32 characters." }, { status: 503 });
  }

  let input: { email?: unknown; password?: unknown };
  try {
    input = await request.json() as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json({ error: "Enter your admin email and password." }, { status: 400 });
  }

  const email = typeof input.email === "string" ? input.email.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!verifyAdminPassword(email, password)) {
    return NextResponse.json({ error: "The email or password is incorrect." }, { status: 401 });
  }

  const secure = isHttpsBrowserContext(request);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, createAdminSession(email), {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: adminSessionMaxAge,
  });
  response.cookies.set("mv_csrf", createCsrfToken(), {
    httpOnly: false,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: adminSessionMaxAge,
  });
  return response;
}
