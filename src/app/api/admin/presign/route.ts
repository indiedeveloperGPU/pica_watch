import { NextResponse, type NextRequest } from "next/server";
import { verifyRequestAdminSession } from "@/lib/auth";
import { createPresignedUpload } from "@/lib/storage";
import { presignRequestSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const isAuthed = await verifyRequestAdminSession(request);
  if (!isAuthed) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Richiesta JSON non valida." }, { status: 400 });
  }

  const parsed = presignRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Parametri upload non validi." },
      { status: 400 }
    );
  }

  try {
    const presign = await createPresignedUpload();
    return NextResponse.json(presign, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Errore generazione URL firmato R2.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
