import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { verifyRequestAdminSession } from "@/lib/auth";
import { deleteStoredImage, readCatalog, writeCatalog } from "@/lib/storage";
import { deleteImageSchema, deleteWatchSchema } from "@/lib/validation";

async function handleDelete(request: NextRequest) {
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

  // Caso 1: eliminazione di un singolo orologio + pulizia immagine obsoleta
  const watchParsed = deleteWatchSchema.safeParse(body);
  if (watchParsed.success) {
    try {
      const current = await readCatalog();
      const target = current.watches.find((w) => w.id === watchParsed.data.watchId);
      if (!target) {
        return NextResponse.json({ error: "Orologio non trovato." }, { status: 404 });
      }

      const remaining = current.watches.filter((w) => w.id !== target.id);
      const updated = await writeCatalog({
        ...current,
        watches: remaining,
      });

      // Elimina l'immagine solo se non condivisa con altri orologi
      if (target.imageKey) {
        const stillUsed = remaining.some((w) => w.imageKey === target.imageKey);
        if (!stillUsed) {
          await deleteStoredImage(target.imageKey).catch((err) => {
            console.error("[PICA] Errore eliminazione immagine obsoleta:", err);
          });
        }
      }

      revalidatePath("/");
      revalidatePath("/collezione");
      revalidatePath("/chi-siamo");
      revalidatePath("/admin");
      return NextResponse.json({ ok: true, catalog: updated });
    } catch (error) {
      console.error("[PICA] Errore eliminazione orologio:", error);
      return NextResponse.json(
        { error: "Impossibile eliminare l'orologio." },
        { status: 500 }
      );
    }
  }

  // Caso 2: eliminazione di un file immagine orfano / sostituito su R2
  const keyParsed = deleteImageSchema.safeParse(body);
  if (keyParsed.success) {
    try {
      await deleteStoredImage(keyParsed.data.key);
      return NextResponse.json({ ok: true });
    } catch (error) {
      console.error("[PICA] Errore rimozione file immagine:", error);
      return NextResponse.json(
        { error: "Impossibile rimuovere il file immagine." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json(
    { error: "Specifica watchId oppure key valida." },
    { status: 400 }
  );
}

export async function DELETE(request: NextRequest) {
  return handleDelete(request);
}

export async function POST(request: NextRequest) {
  return handleDelete(request);
}
