import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { verifyRequestAdminSession } from "@/lib/auth";
import { getStorageMode, readCatalog, writeCatalog } from "@/lib/storage";
import { catalogDataSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const isAuthed = await verifyRequestAdminSession(request);
  if (!isAuthed) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  const catalog = await readCatalog();
  return NextResponse.json(
    { catalog, storageMode: getStorageMode() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(request: NextRequest) {
  const isAuthed = await verifyRequestAdminSession(request);
  if (!isAuthed) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON non valido." }, { status: 400 });
  }

  const parsed = catalogDataSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue
          ? `${firstIssue.path.join(".")}: ${firstIssue.message}`
          : "Dati catalogo non validi.",
      },
      { status: 400 }
    );
  }

  try {
    const saved = await writeCatalog(parsed.data);
    revalidatePath("/");
    revalidatePath("/collezione");
    revalidatePath("/chi-siamo");
    revalidatePath("/admin");
    return NextResponse.json({ ok: true, catalog: saved });
  } catch (error) {
    console.error("[PICA] Errore salvataggio catalogo:", error);
    return NextResponse.json(
      { error: "Impossibile salvare il catalogo sullo storage." },
      { status: 500 }
    );
  }
}
