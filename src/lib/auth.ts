import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "pica_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 ore
const JWT_ISSUER = "pica-watch-admin";
const JWT_AUDIENCE = "pica-admin-panel";

// Rate limiter anti-bruteforce in-memory per IP
interface RateLimitEntry {
  failures: number;
  windowStart: number;
  lockedUntil: number;
}

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minuti
const MAX_FAILURES = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minuti

const rateLimitStore = new Map<string, RateLimitEntry>();

function isVercelProduction(): boolean {
  return process.env.VERCEL === "1";
}

function getConfiguredPassword(): string | null {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    return envPass;
  }
  // In produzione su Vercel: fail-closed rigoroso
  if (isVercelProduction()) {
    return null;
  }
  // Solo in sviluppo locale non configurato (mai esposto al client)
  return "pica-admin-2026";
}

function getJwtSecretBytes(): Uint8Array | null {
  const envSecret = process.env.JWT_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return new TextEncoder().encode(envSecret);
  }
  if (isVercelProduction()) {
    return null;
  }
  return new TextEncoder().encode("pica-local-dev-jwt-secret-change-in-production-2026");
}

export function isAuthConfigured(): boolean {
  return getConfiguredPassword() !== null && getJwtSecretBytes() !== null;
}

export function verifyPasswordTimingSafe(candidate: string): boolean {
  const expected = getConfiguredPassword();
  if (!expected) {
    return false;
  }
  const candidateDigest = crypto.createHash("sha256").update(candidate, "utf8").digest();
  const expectedDigest = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

export function checkLoginRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry) {
    return { allowed: true };
  }
  if (entry.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000),
    };
  }
  if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.delete(ip);
    return { allowed: true };
  }
  return { allowed: true };
}

export function recordFailedLogin(ip: string): number {
  const now = Date.now();
  const existing = rateLimitStore.get(ip);

  if (!existing || now - existing.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(ip, {
      failures: 1,
      windowStart: now,
      lockedUntil: 0,
    });
    return 1;
  }

  const nextFailures = existing.failures + 1;
  const lockedUntil = nextFailures >= MAX_FAILURES ? now + LOCKOUT_MS : 0;
  rateLimitStore.set(ip, {
    failures: nextFailures,
    windowStart: existing.windowStart,
    lockedUntil,
  });

  // Pulizia preventiva mappa se cresce molto
  if (rateLimitStore.size > 500) {
    for (const [key, value] of rateLimitStore.entries()) {
      if (now - value.windowStart > RATE_LIMIT_WINDOW_MS && value.lockedUntil < now) {
        rateLimitStore.delete(key);
      }
    }
  }

  return nextFailures;
}

export function clearLoginRateLimit(ip: string): void {
  rateLimitStore.delete(ip);
}

export async function signAdminToken(): Promise<string> {
  const secret = getJwtSecretBytes();
  if (!secret) {
    throw new Error("JWT_SECRET non configurato");
  }

  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secret);
}

export async function verifyAdminToken(token: string | undefined): Promise<boolean> {
  if (!token) {
    return false;
  }
  const secret = getJwtSecretBytes();
  if (!secret) {
    return false;
  }

  try {
    const { payload } = await jwtVerify(token, secret, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: ["HS256"],
    });
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function getAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export async function verifyRequestAdminSession(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export function isSecureRequest(request: NextRequest): boolean {
  if (isVercelProduction()) {
    return true;
  }
  const proto = request.headers.get("x-forwarded-proto");
  if (proto === "https") {
    return true;
  }
  return request.nextUrl.protocol === "https:";
}

export function attachAdminCookie(
  response: NextResponse,
  token: string,
  secure: boolean
): void {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminCookie(response: NextResponse, secure: boolean): void {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}
