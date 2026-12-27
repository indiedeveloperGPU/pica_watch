import { NextResponse, type NextRequest } from "next/server";
import { clearAdminCookie, isSecureRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ ok: true });
  clearAdminCookie(response, isSecureRequest(request));
  return response;
}
