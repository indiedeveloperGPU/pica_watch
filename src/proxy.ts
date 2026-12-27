import { NextResponse, type NextRequest } from "next/server";
import { verifyRequestAdminSession } from "@/lib/auth";

const PUBLIC_ADMIN_ENDPOINTS = new Set([
  "/api/admin/login",
  "/api/admin/logout",
]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/admin/") && !PUBLIC_ADMIN_ENDPOINTS.has(pathname)) {
    const isAuthed = await verifyRequestAdminSession(request);
    if (!isAuthed) {
      return NextResponse.json(
        { error: "Autenticazione richiesta." },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/admin/:path*"],
};
