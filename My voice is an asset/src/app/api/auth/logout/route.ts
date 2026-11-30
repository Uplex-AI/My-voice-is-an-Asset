import { NextRequest, NextResponse } from "next/server";
import { CSRF_COOKIE, isHttpsBrowserContext, SESSION_COOKIE, verifyCsrfToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  if (!verifyCsrfToken(request.cookies.get(CSRF_COOKIE)?.value, request.headers.get("x-csrf-token"))) {
    return NextResponse.json({ error: "Your security token expired. Refresh the dashboard and try again." }, { status: 403 });
  }
  const secure = isHttpsBrowserContext(request);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 0 });
  response.cookies.set(CSRF_COOKIE, "", { httpOnly: false, secure, sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
