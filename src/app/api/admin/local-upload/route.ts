import { NextResponse, type NextRequest } from "next/server";
import { verifyRequestAdminSession } from "@/lib/auth";
import { isR2Configured, saveLocalUpload } from "@/lib/storage";
import { isValidImageKey } from "@/lib/validation";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export async function PUT(request: NextRequest) {
  // In produzione con R2 o su Vercel questo endpoint è disabilitato:
  // nessun byte di immagine transita mai attraverso Vercel Serverless Functions.
  if (isR2Configured() || process.env.VERCEL === "1") {
    return NextResponse.json(
      { error: "Upload diretto tramite Cloudflare R2 obbligatorio." },
      { status: 403 }
    );
  }

  const isAuthed = await verifyRequestAdminSession(request);
  if (!isAuthed) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  const key = request.nextUrl.searchParams.get("key") ?? "";
  if (!isValidImageKey(key)) {
    return NextResponse.json({ error: "Chiave file non valida." }, { status: 400 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/webp")) {
    return NextResponse.json(
      { error: "Sono accettate esclusivamente immagini image/webp." },
      { status: 415 }
    );
  }

  const arrayBuffer = await request.arrayBuffer();
  if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Dimensione file non valida (max 5 MB)." },
      { status: 413 }
    );
  }

  await saveLocalUpload(key, Buffer.from(arrayBuffer));
  return NextResponse.json({ ok: true, key });
}
