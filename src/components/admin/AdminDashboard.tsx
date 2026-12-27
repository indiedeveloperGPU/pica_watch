"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Cloud,
  ExternalLink,
  HardDrive,
  Loader2,
  LogOut,
  Plus,
  Settings,
  Watch,
} from "lucide-react";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";
import { AdminWatchList } from "@/components/admin/AdminWatchList";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import { WatchEditorModal } from "@/components/admin/WatchEditorModal";
import { PicaLogo } from "@/components/brand/PicaLogo";
import {
  AdminAuthError,
  deleteOrphanImage,
  deleteWatchById,
  logoutAdmin,
  saveCatalog,
} from "@/services/admin-api";
import type {
  CatalogData,
  SiteSettings,
  StorageMode,
  WatchItem,
} from "@/types/catalog";

interface AdminDashboardProps {
  initialCatalog: CatalogData;
  storageMode: StorageMode;
}

type ActiveTab = "watches" | "settings";

export function AdminDashboard({
  initialCatalog,
  storageMode,
}: AdminDashboardProps) {
  const router = useRouter();
  const [catalog, setCatalog] = useState<CatalogData>(initialCatalog);
  const [activeTab, setActiveTab] = useState<ActiveTab>("watches");
  const [editorWatch, setEditorWatch] = useState<WatchItem | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<WatchItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 4200);
  };

  const persistCatalog = async (nextCatalog: CatalogData): Promise<CatalogData> => {
    try {
      const saved = await saveCatalog(nextCatalog);
      setCatalog(saved);
      return saved;
    } catch (err) {
      if (err instanceof AdminAuthError) {
        router.refresh();
      }
      throw err;
    }
  };

  const handleSaveWatch = async (
    savedWatch: WatchItem,
    obsoleteImageKey?: string
  ) => {
    const exists = catalog.watches.some((w) => w.id === savedWatch.id);
    const updatedWatches = exists
      ? catalog.watches.map((w) => (w.id === savedWatch.id ? savedWatch : w))
      : [...catalog.watches, savedWatch];

    await persistCatalog({
      ...catalog,
      watches: updatedWatches.map((w, idx) => ({ ...w, order: idx })),
    });

    if (obsoleteImageKey) {
      await deleteOrphanImage(obsoleteImageKey);
    }

    setIsEditorOpen(false);
    setEditorWatch(null);
    showToast(
      "success",
      exists
        ? `Modifiche salvate per "${savedWatch.modelName}". Vetrina aggiornata.`
        : `"${savedWatch.modelName}" pubblicato in vetrina.`
    );
  };

  const handleMoveWatch = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= catalog.watches.length) return;

    const currentWatch = catalog.watches[index];
    if (!currentWatch) return;

    setBusyOrderId(currentWatch.id);
    const reordered = [...catalog.watches];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    try {
      await persistCatalog({
        ...catalog,
        watches: reordered.map((w, idx) => ({ ...w, order: idx })),
      });
      showToast("success", "Ordine del catalogo aggiornato.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Errore durante il riordino."
      );
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);

    try {
      const updated = await deleteWatchById(deleteTarget.id);
      setCatalog(updated);
      showToast(
        "success",
        `"${deleteTarget.modelName}" rimosso dal catalogo e dallo storage.`
      );
      setDeleteTarget(null);
    } catch (err) {
      if (err instanceof AdminAuthError) router.refresh();
      showToast(
        "error",
        err instanceof Error ? err.message : "Errore eliminazione orologio."
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveSettings = async (nextSettings: SiteSettings) => {
    try {
      await persistCatalog({
        ...catalog,
        settings: nextSettings,
      });
      showToast("success", "Impostazioni vetrina salvate e pubblicate.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error
          ? err.message
          : "Impossibile salvare le impostazioni."
      );
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutAdmin();
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="marble-fallback-bg min-h-screen px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="liquid-glass flex flex-col gap-4 rounded-[28px] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <div className="flex items-center gap-3.5">
            <PicaLogo size={32} variant="gold" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-serif text-xl font-medium uppercase tracking-[0.28em] text-[#F5F6F8]">
                  PICA Admin
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${
                    storageMode === "r2"
                      ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                      : "border-[#D4AF6A]/35 bg-[#D4AF6A]/12 text-[#F5DFA0]"
                  }`}
                >
                  {storageMode === "r2" ? (
                    <>
                      <Cloud className="h-3 w-3" />
                      Cloudflare R2
                    </>
                  ) : (
                    <>
                      <HardDrive className="h-3 w-3" />
                      Modalità Locale Dev
                    </>
                  )}
                </span>
              </div>
              <p className="text-xs text-[#9198A6]">
                Gestione catalogo, immagini WebP e impostazioni concierge
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.04] px-4 py-2 text-xs font-medium tracking-[0.12em] text-[#D8DDE6] transition-colors hover:border-[#D4AF6A]/55 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#D4AF6A]" />
              Vai alla Vetrina
            </Link>

            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-2 rounded-full border border-rose-400/25 bg-rose-500/10 px-4 py-2 text-xs font-medium tracking-[0.12em] text-rose-200 transition-colors hover:border-rose-400/50 hover:bg-rose-500/20 disabled:opacity-50"
            >
              {loggingOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              Esci
            </button>
          </div>
        </header>

        {toast ? (
          <div
            role="status"
            className={`mt-4 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium ${
              toast.type === "success"
                ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-100"
                : "border-rose-400/35 bg-rose-500/12 text-rose-100"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast.text}</span>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-full border border-white/12 bg-black/45 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("watches")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-[0.12em] transition-colors ${
                activeTab === "watches"
                  ? "bg-[#D4AF6A]/22 text-[#FAF0CE]"
                  : "text-[#9CA3B0] hover:text-white"
              }`}
            >
              <Watch className="h-3.5 w-3.5" />
              Catalogo ({catalog.watches.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-[0.12em] transition-colors ${
                activeTab === "settings"
                  ? "bg-[#D4AF6A]/22 text-[#FAF0CE]"
                  : "text-[#9CA3B0] hover:text-white"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Impostazioni Vetrina
            </button>
          </div>

          {activeTab === "watches" ? (
            <button
              type="button"
              onClick={() => {
                setEditorWatch(null);
                setIsEditorOpen(true);
              }}
              className="liquid-glass-gold-cta inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FCF0CA]"
            >
              <Plus className="h-4 w-4" />
              Nuovo Orologio
            </button>
          ) : null}
        </div>

        {activeTab === "watches" ? (
          <AdminWatchList
            watches={catalog.watches}
            busyOrderId={busyOrderId}
            onCreate={() => {
              setEditorWatch(null);
              setIsEditorOpen(true);
            }}
            onEdit={(watch) => {
              setEditorWatch(watch);
              setIsEditorOpen(true);
            }}
            onDelete={setDeleteTarget}
            onMove={(idx, dir) => void handleMoveWatch(idx, dir)}
          />
        ) : (
          <AdminSettingsForm
            initialSettings={catalog.settings}
            onSave={handleSaveSettings}
          />
        )}
      </div>

      {isEditorOpen ? (
        <WatchEditorModal
          watch={editorWatch}
          nextOrder={catalog.watches.length}
          onSave={handleSaveWatch}
          onCancel={() => {
            setIsEditorOpen(false);
            setEditorWatch(null);
          }}
        />
      ) : null}

      {deleteTarget ? (
        <DeleteConfirmModal
          watch={deleteTarget}
          deleting={deleting}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      ) : null}
    </div>
  );
}
