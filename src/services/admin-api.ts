import type { CatalogData, PresignResponse } from "@/types/catalog";

interface ApiErrorPayload {
  error?: string;
}

export class AdminAuthError extends Error {
  constructor(message = "Sessione scaduta. Effettua nuovamente l'accesso.") {
    super(message);
    this.name = "AdminAuthError";
  }
}

export async function loginAdmin(password: string): Promise<void> {
  const response = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as ApiErrorPayload;
    throw new Error(payload.error || "Credenziali non valide.");
  }
}

export async function logoutAdmin(): Promise<void> {
  await fetch("/api/admin/logout", { method: "POST" });
}

export async function saveCatalog(catalog: CatalogData): Promise<CatalogData> {
  const response = await fetch("/api/admin/catalog", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(catalog),
  });

  if (response.status === 401) {
    throw new AdminAuthError();
  }

  const data = (await response.json().catch(() => ({}))) as {
    catalog?: CatalogData;
    error?: string;
  };

  if (!response.ok || !data.catalog) {
    throw new Error(data.error || "Errore salvataggio catalogo.");
  }

  return data.catalog;
}

export async function requestImagePresign(
  sizeBytes: number
): Promise<PresignResponse> {
  const response = await fetch("/api/admin/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contentType: "image/webp",
      sizeBytes,
    }),
  });

  if (response.status === 401) {
    throw new AdminAuthError();
  }

  const data = (await response.json().catch(() => ({}))) as
    | PresignResponse
    | ApiErrorPayload;

  if (!response.ok || !("uploadUrl" in data)) {
    throw new Error(
      ("error" in data && data.error) ||
        "Impossibile ottenere URL firmato per l'upload."
    );
  }

  return data;
}

export async function deleteWatchById(watchId: string): Promise<CatalogData> {
  const response = await fetch("/api/admin/delete", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ watchId }),
  });

  if (response.status === 401) {
    throw new AdminAuthError();
  }

  const data = (await response.json().catch(() => ({}))) as {
    catalog?: CatalogData;
    error?: string;
  };

  if (!response.ok || !data.catalog) {
    throw new Error(data.error || "Impossibile eliminare l'orologio.");
  }

  return data.catalog;
}

export async function deleteOrphanImage(key: string): Promise<void> {
  await fetch("/api/admin/delete", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key }),
  }).catch(() => undefined);
}
