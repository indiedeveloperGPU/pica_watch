"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Cloud,
  ExternalLink,
  Eye,
  EyeOff,
  HardDrive,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Save,
  Settings,
  Sparkles,
  Trash2,
  Watch,
} from "lucide-react";
import { PicaLogo } from "@/components/PicaLogo";
import { WatchEditorModal } from "@/components/admin/WatchEditorModal";
import { formatPriceDisplay } from "@/lib/validation";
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

  const [settingsForm, setSettingsForm] = useState<SiteSettings>(
    initialCatalog.settings
  );
  const [savingSettings, setSavingSettings] = useState(false);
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
    const response = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nextCatalog),
    });

    const data = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      catalog?: CatalogData;
      error?: string;
    };

    if (response.status === 401) {
      router.refresh();
      throw new Error("Sessione scaduta. Effettua nuovamente l'accesso.");
    }

    if (!response.ok || !data.catalog) {
      throw new Error(data.error || "Errore salvataggio catalogo.");
    }

    setCatalog(data.catalog);
    return data.catalog;
  };

  const handleOpenCreate = () => {
    setEditorWatch(null);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (watch: WatchItem) => {
    setEditorWatch(watch);
    setIsEditorOpen(true);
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
      await fetch("/api/admin/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: obsoleteImageKey }),
      }).catch(() => undefined);
    }

    setIsEditorOpen(false);
    setEditorWatch(null);
    showToast(
      "success",
      exists
        ? `Modifiche salvate per "${savedWatch.dialName}". Vetrina aggiornata.`
        : `"${savedWatch.dialName}" pubblicato in vetrina.`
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
      const response = await fetch("/api/admin/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ watchId: deleteTarget.id }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        catalog?: CatalogData;
        error?: string;
      };

      if (!response.ok || !data.catalog) {
        throw new Error(data.error || "Impossibile eliminare l'orologio.");
      }

      setCatalog(data.catalog);
      showToast(
        "success",
        `"${deleteTarget.dialName}" rimosso dal catalogo e dallo storage.`
      );
      setDeleteTarget(null);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Errore eliminazione orologio."
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingSettings(true);

    try {
      const saved = await persistCatalog({
        ...catalog,
        settings: {
          heroPayoff: settingsForm.heroPayoff.trim(),
          heroSubtitle: settingsForm.heroSubtitle.trim(),
          whatsappNumber: settingsForm.whatsappNumber.trim(),
          phone: settingsForm.phone.trim(),
          email: settingsForm.email.trim(),
          instagramUrl: settingsForm.instagramUrl.trim(),
        },
      });
      setSettingsForm(saved.settings);
      showToast("success", "Impostazioni vetrina salvate e pubblicate.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Impossibile salvare le impostazioni."
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const visibleCount = catalog.watches.filter((w) => w.visible).length;
  const heroCount = catalog.watches.filter((w) => w.visible && w.featuredInHero).length;

  return (
    <div className="marble-fallback-bg min-h-screen px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header Dashboard */}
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

        {/* Notifica Toast */}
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

        {/* Barra navigazione sezioni & KPI rapidi */}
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
              onClick={handleOpenCreate}
              className="liquid-glass-gold-cta inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FCF0CA]"
            >
              <Plus className="h-4 w-4" />
              Nuovo Orologio
            </button>
          ) : null}
        </div>

        {/* TAB 1: GESTIONE OROLOGI */}
        {activeTab === "watches" ? (
          <section className="mt-6 space-y-5">
            {/* Riepilogo sintetico */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <div className="liquid-glass rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#8E95A2]">
                  Totale Pezzi
                </p>
                <p className="mt-1 font-serif text-2xl font-medium text-[#F5F6F8]">
                  {catalog.watches.length}
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#8E95A2]">
                  Visibili
                </p>
                <p className="mt-1 font-serif text-2xl font-medium text-emerald-300">
                  {visibleCount}
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#8E95A2]">
                  In Hero 3D
                </p>
                <p className="mt-1 font-serif text-2xl font-medium text-[#E5C77B]">
                  {heroCount}
                </p>
              </div>
            </div>

            {/* Elenco Orologi */}
            {catalog.watches.length === 0 ? (
              <div className="liquid-glass rounded-3xl p-10 text-center">
                <p className="font-serif text-2xl text-[#E8ECF2]">
                  Il catalogo è attualmente vuoto.
                </p>
                <p className="mt-2 text-xs text-[#949BA8]">
                  Aggiungi il primo segnatempo PICA per attivare la vetrina 3D.
                </p>
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="liquid-glass-gold-cta mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FCF0CA]"
                >
                  <Plus className="h-4 w-4" />
                  Aggiungi Primo Orologio
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {catalog.watches.map((watch, index) => (
                  <article
                    key={watch.id}
                    className="liquid-glass flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      {/* Miniatura 1:1 */}
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/12 bg-[#07080A]">
                        <img
                          src={watch.imageUrl}
                          alt={watch.dialName}
                          className="h-full w-full object-cover"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1.5 right-1.5 h-2.5 w-2.5 rounded-full border border-white/40"
                          style={{ backgroundColor: watch.accentColor }}
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8E95A2]">
                          {watch.dialName || "Collezione PICA"}
                        </p>
                        <h2 className="truncate font-serif text-xl font-medium text-[#F5F6F8]">
                          {watch.modelName}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="font-serif text-sm text-[#E5C77B]">
                            {formatPriceDisplay(watch.price)}
                          </span>
                          <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[#D0D5DE]">
                            {watch.status}
                          </span>
                          {watch.featuredInHero ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF6A]/35 bg-[#D4AF6A]/14 px-2 py-0.5 text-[#F6E2A4]">
                              <Sparkles className="h-3 w-3" />
                              Hero
                            </span>
                          ) : null}
                          {watch.visible ? (
                            <span className="inline-flex items-center gap-1 text-emerald-300/90">
                              <Eye className="h-3 w-3" />
                              Visibile
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#7E8591]">
                              <EyeOff className="h-3 w-3" />
                              Nascosto
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Azioni touch-friendly */}
                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/10 pt-3 sm:border-t-0 sm:pt-0">
                      <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/35 p-1">
                        <button
                          type="button"
                          disabled={index === 0 || busyOrderId !== null}
                          onClick={() => void handleMoveWatch(index, -1)}
                          aria-label={`Sposta su ${watch.dialName}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#C9CFD8] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={
                            index === catalog.watches.length - 1 ||
                            busyOrderId !== null
                          }
                          onClick={() => void handleMoveWatch(index, 1)}
                          aria-label={`Sposta giù ${watch.dialName}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#C9CFD8] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenEdit(watch)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#E5E8EE] transition-colors hover:border-[#D4AF6A]/60 hover:text-[#F6E2A4]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Modifica
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(watch)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 transition-colors hover:border-rose-400/55 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Elimina
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          /* TAB 2: IMPOSTAZIONI VETRINA */
          <section className="mt-6">
            <form
              onSubmit={handleSaveSettings}
              className="liquid-glass rounded-[28px] p-6 sm:p-8"
            >
              <div className="mb-6">
                <h2 className="font-serif text-2xl font-medium text-[#F5F6F8]">
                  Impostazioni Vetrina &amp; Contatti Concierge
                </h2>
                <p className="mt-1 text-xs text-[#98A0AE]">
                  Tutte le modifiche vengono salvate nel file{" "}
                  <code className="text-[#E5C77B]">catalog.json</code> e
                  aggiornano immediatamente la pagina pubblica.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="settings-hero-payoff"
                    className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
                  >
                    Payoff Hero Principale *
                  </label>
                  <input
                    id="settings-hero-payoff"
                    type="text"
                    required
                    value={settingsForm.heroPayoff}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        heroPayoff: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm text-[#F4F5F7] focus:border-[#D4AF6A]/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="settings-hero-subtitle"
                    className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
                  >
                    Testo Editoriale Hero (usa una riga vuota tra i paragrafi)
                  </label>
                  <textarea
                    id="settings-hero-subtitle"
                    rows={6}
                    value={settingsForm.heroSubtitle}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        heroSubtitle: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm leading-relaxed text-[#F4F5F7] focus:border-[#D4AF6A]/70 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="settings-whatsapp"
                      className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
                    >
                      WhatsApp Direct Line
                    </label>
                    <input
                      id="settings-whatsapp"
                      type="text"
                      value={settingsForm.whatsappNumber}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          whatsappNumber: e.target.value,
                        }))
                      }
                      placeholder="+39 388 7976779"
                      className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm text-[#F4F5F7] placeholder:text-[#6C7380] focus:border-[#D4AF6A]/70 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-phone"
                      className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
                    >
                      Telefono (Phone)
                    </label>
                    <input
                      id="settings-phone"
                      type="text"
                      value={settingsForm.phone}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      placeholder="+39 085 9118587"
                      className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm text-[#F4F5F7] placeholder:text-[#6C7380] focus:border-[#D4AF6A]/70 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="settings-email"
                      className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
                    >
                      E-Mail Ufficiale
                    </label>
                    <input
                      id="settings-email"
                      type="email"
                      value={settingsForm.email}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="info@angelopica.com"
                      className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm text-[#F4F5F7] placeholder:text-[#6C7380] focus:border-[#D4AF6A]/70 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-instagram"
                      className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
                    >
                      Link Instagram (opzionale)
                    </label>
                    <input
                      id="settings-instagram"
                      type="url"
                      value={settingsForm.instagramUrl}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          instagramUrl: e.target.value,
                        }))
                      }
                      placeholder="https://instagram.com/..."
                      className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm text-[#F4F5F7] placeholder:text-[#6C7380] focus:border-[#D4AF6A]/70 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-7 flex justify-end border-t border-white/10 pt-5">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="liquid-glass-gold-cta inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FCF0CA] disabled:opacity-60"
                >
                  {savingSettings ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Salva Impostazioni
                </button>
              </div>
            </form>
          </section>
        )}
      </div>

      {/* Modale Editor Aggiungi / Modifica Orologio */}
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

      {/* Modale Conferma Eliminazione */}
      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Annulla eliminazione"
            onClick={() => !deleting && setDeleteTarget(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />
          <div className="liquid-glass-modal relative z-10 w-full max-w-md rounded-[28px] p-6">
            <h2
              id="delete-confirm-title"
              className="font-serif text-2xl font-medium text-[#F5F6F8]"
            >
              Eliminare questo segnatempo?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B2B8C2]">
              Stai per eliminare definitivamente{" "}
              <strong className="text-white">
                {deleteTarget.modelName} — {deleteTarget.dialName}
              </strong>
              . Anche l&apos;eventuale immagine caricata su R2 verrà rimossa per
              evitare file orfani.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-white/14 bg-white/[0.04] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#C9CFD8] hover:text-white"
              >
                Annulla
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-2 rounded-full border border-rose-400/45 bg-rose-500/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-rose-100 hover:bg-rose-500/30 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Conferma Eliminazione
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
