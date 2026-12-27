import { NextResponse, type NextRequest } from "next/server";
import {
  attachAdminCookie,
  checkLoginRateLimit,
  clearLoginRateLimit,
  getClientIp,
  isAuthConfigured,
  isSecureRequest,
  recordFailedLogin,
  signAdminToken,
  verifyPasswordTimingSafe,
} from "@/lib/auth";
import { loginRequestSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          "Autenticazione non configurata sul server. Imposta ADMIN_PASSWORD e JWT_SECRET.",
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  const rateLimit = checkLoginRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Troppi tentativi falliti. Riprova tra ${Math.ceil(
          (rateLimit.retryAfterSeconds ?? 60) / 60
        )} minuti.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds ?? 900),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Richiesta JSON non valida." }, { status: 400 });
  }

  const parsed = loginRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Password non valida." },
      { status: 400 }
    );
  }

  const isValid = verifyPasswordTimingSafe(parsed.data.password);
  if (!isValid) {
    const failures = recordFailedLogin(ip);
    const delayMs = Math.min(350 * failures, 2000);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return NextResponse.json(
      { error: "Password non corretta." },
      { status: 401 }
    );
  }

  clearLoginRateLimit(ip);
  const token = await signAdminToken();
  const response = NextResponse.json({ ok: true });
  attachAdminCookie(response, token, isSecureRequest(request));
  return response;
}
