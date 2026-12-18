import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { readRuntimeEnv } from "./runtime-env";

export const SESSION_COOKIE = "mv_admin_session";
export const CSRF_COOKIE = "mv_csrf";
const SESSION_LIFETIME_SECONDS = 60 * 60 * 24;

export type AppIdentity = {
  openId: string;
  name: string;
  email: string;
};

function sessionSecret(): string | null {
  const secret = readRuntimeEnv("SESSION_SECRET");
  return secret && secret.length >= 32 ? secret : null;
}

function signSession(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function isHttpsBrowserContext(request: NextRequest): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim().toLowerCase();
  if (forwardedProto === "https") return true;
  if (forwardedProto === "http") return false;
  for (const value of [request.headers.get("origin"), request.headers.get("referer")]) {
    try { if (value) return new URL(value).protocol === "https:"; }
    catch { /* Try the next browser-facing header. */ }
  }
  return false;
}

export function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const originUrl = new URL(origin);
    const host = request.headers.get("host")?.toLowerCase() ?? request.nextUrl.host.toLowerCase();
    const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim().toLowerCase()
      ?? request.nextUrl.protocol.replace(/:$/, "").toLowerCase();
    return originUrl.host.toLowerCase() === host && originUrl.protocol === `${protocol}:`;
  } catch {
    return false;
  }
}

export function verifyCsrfToken(cookieValue: string | undefined, headerValue: string | null): boolean {
  if (!cookieValue || !headerValue || !/^[A-Za-z0-9_-]{43}$/.test(cookieValue) || cookieValue.length !== headerValue.length) return false;
  return timingSafeEqual(Buffer.from(cookieValue), Buffer.from(headerValue));
}

export function isAdminEmail(email: string): boolean {
  const configured = readRuntimeEnv("ADMIN_EMAIL")?.toLowerCase();
  if (!configured) return false;
  return email.trim().toLowerCase() === configured;
}

export function verifyAdminPassword(email: string, password: string): boolean {
  const expected = readRuntimeEnv("ADMIN_PASSWORD");
  return Boolean(expected && isAdminEmail(email) && safeEqual(password, expected));
}

export function createAdminSession(email: string): string {
  const secret = sessionSecret();
  if (!secret) throw new Error("SESSION_SECRET must contain at least 32 characters.");
  const payload = Buffer.from(JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SESSION_LIFETIME_SECONDS,
  })).toString("base64url");
  return `${payload}.${signSession(payload, secret)}`;
}

function parseAdminSession(token: string): AppIdentity | null {
  const secret = sessionSecret();
  if (!secret) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;

  try {
    if (!safeEqual(signSession(payload, secret), signature)) return null;
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email?: string; exp?: number };
    if (!claims.email || !Number.isFinite(claims.exp) || Number(claims.exp) <= Date.now() / 1000 || !isAdminEmail(claims.email)) return null;
    return {
      openId: claims.email,
      email: claims.email,
      name: claims.email.split("@")[0],
    };
  } catch {
    return null;
  }
}

export async function getAdminIdentity(): Promise<AppIdentity | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return token ? parseAdminSession(token) : null;
}

export const adminSessionMaxAge = SESSION_LIFETIME_SECONDS;
export const createCsrfToken = () => randomBytes(32).toString("base64url");
