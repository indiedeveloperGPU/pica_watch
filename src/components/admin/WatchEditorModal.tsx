"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Sparkles, X } from "lucide-react";
import { WatchImageUploader } from "@/components/admin/WatchImageUploader";
import { deleteOrphanImage } from "@/services/admin-api";
import {
  LUXURY_ACCENT_PRESETS,
  WATCH_STATUSES,
  type WatchCollection,
  type WatchItem,
  type WatchStatus,
} from "@/types/catalog";

interface WatchEditorModalProps {
  watch: WatchItem | null;
  nextOrder: number;
  onSave: (watch: WatchItem, obsoleteImageKey?: string) => Promise<void>;
  onCancel: () => void;
}

function slugifyId(model: string, dial: string): string {
  const raw = `${model}-${dial}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `${raw || "pica-watch"}-${Date.now().toString(36)}`;
}

export function WatchEditorModal({
  watch,
  nextOrder,
  onSave,
  onCancel,
}: WatchEditorModalProps) {
  const isEditing = watch !== null;

  const [modelName, setModelName] = useState(watch?.modelName ?? "PICA ");
  const [dialName, setDialName] = useState(watch?.dialName ?? "");
  const [description, setDescription] = useState(watch?.description ?? "");
  const [price, setPrice] = useState(watch?.price ?? "EURO 99,00");
  const [paypalUrl, setPaypalUrl] = useState(watch?.paypalUrl ?? "");
  const [collection, setCollection] = useState<WatchCollection>(
    watch?.collection ?? "classica"
  );
  const [status, setStatus] = useState<WatchStatus>(
    watch?.status ?? "Disponibile"
  );
  const [accentColor, setAccentColor] = useState(
    watch?.accentColor ?? "#D4AF6A"
  );
  const [featuredInHero, setFeaturedInHero] = useState(
    watch?.featuredInHero ?? true
  );
  const [visible, setVisible] = useState(watch?.visible ?? true);
  const [specCassa, setSpecCassa] = useState(
    watch?.specs?.cassa ?? "Acciaio Inossidabile — Finitura Oro"
  );
  const [specQuadrante, setSpecQuadrante] = useState(
    watch?.specs?.quadrante ?? ""
  );
  const [specCinturino, setSpecCinturino] = useState(
    watch?.specs?.cinturino ?? "Pelle Nera Selezionata"
  );
  const [specMovimento, setSpecMovimento] = useState(
    watch?.specs?.movimento ?? "Movimento al Quarzo di Precisione"
  );

  const [imageUrl, setImageUrl] = useState(watch?.imageUrl ?? "");
  const [imageKey, setImageKey] = useState<string | undefined>(watch?.imageKey);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const newlyUploadedKeysRef = useRef<string[]>([]);

  const cleanupOrphanKeys = useCallback(async (keysToDelete: string[]) => {
    await Promise.all(keysToDelete.map((key) => deleteOrphanImage(key)));
  }, []);

  const handleDismiss = useCallback(async () => {
    if (newlyUploadedKeysRef.current.length > 0) {
      await cleanupOrphanKeys(newlyUploadedKeysRef.current);
      newlyUploadedKeysRef.current = [];
    }
    onCancel();
  }, [cleanupOrphanKeys, onCancel]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving && !uploading) {
        void handleDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saving, uploading, handleDismiss]);

  const handleImageUploaded = ({
    publicUrl,
    key,
  }: {
    publicUrl: string;
    key: string;
  }) => {
    if (imageKey && newlyUploadedKeysRef.current.includes(imageKey)) {
      void cleanupOrphanKeys([imageKey]);
      newlyUploadedKeysRef.current = newlyUploadedKeysRef.current.filter(
        (k) => k !== imageKey
      );
    }
    newlyUploadedKeysRef.current.push(key);
    setImageUrl(publicUrl);
    setImageKey(key);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!modelName.trim()) {
      setError("Inserisci il nome del modello.");
      return;
    }
    if (!imageUrl.trim()) {
      setError("Carica prima la fotografia dell'orologio.");
      return;
    }
    if (!/^#[0-9A-Fa-f]{6}$/.test(accentColor)) {
      setError("Inserisci un colore accento esadecimale valido (es. #D4AF6A).");
      return;
    }

    setSaving(true);
    try {
      const now = new Date().toISOString();
      const payload: WatchItem = {
        id: watch?.id ?? slugifyId(modelName, dialName),
        modelName: modelName.trim(),
        dialName: dialName.trim(),
        description: description.trim(),
        price: price.trim(),
        paypalUrl: paypalUrl.trim() || undefined,
        collection,
        status,
        accentColor: accentColor.toUpperCase(),
        imageUrl: imageUrl.trim(),
        imageKey,
        featuredInHero,
        visible,
        order: watch?.order ?? nextOrder,
        specs: {
          cassa: specCassa.trim() || undefined,
          quadrante: specQuadrante.trim() || undefined,
          cinturino: specCinturino.trim() || undefined,
          movimento: specMovimento.trim() || undefined,
        },
        createdAt: watch?.createdAt ?? now,
        updatedAt: now,
      };

      const obsoleteKey =
        watch?.imageKey && watch.imageKey !== imageKey
          ? watch.imageKey
          : undefined;

      newlyUploadedKeysRef.current = newlyUploadedKeysRef.current.filter(
        (k) => k !== imageKey
      );

      await onSave(payload, obsoleteKey);

      if (newlyUploadedKeysRef.current.length > 0) {
        await cleanupOrphanKeys(newlyUploadedKeysRef.current);
        newlyUploadedKeysRef.current = [];
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossibile salvare l'orologio."
      );
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="watch-editor-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <button
        type="button"
        aria-label="Chiudi editor"
        onClick={() => !saving && !uploading && void handleDismiss()}
        className="fixed inset-0 bg-black/80 backdrop-blur-md"
      />

      <div className="liquid-glass-modal relative z-10 max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[28px] p-5 sm:p-7">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#D4AF6A]">
              {isEditing ? "Modifica Segnatempo" : "Nuovo Segnatempo"}
            </p>
            <h2
              id="watch-editor-title"
              className="mt-1 font-serif text-2xl font-medium text-[#F5F6F8]"
            >
              {isEditing
                ? watch.dialName
                  ? `${watch.modelName} — ${watch.dialName}`
                  : watch.modelName
                : "Aggiungi alla Collezione"}
            </h2>
          </div>

          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => void handleDismiss()}
            aria-label="Chiudi modale"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#C9CFD8] hover:border-[#D4AF6A]/60 hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <WatchImageUploader
            initialPreviewUrl={watch?.imageUrl ?? ""}
            onUploaded={handleImageUploaded}
            onUploadingChange={setUploading}
            onError={setError}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="watch-model-name"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
              >
                Nome Modello *
              </label>
              <input
                id="watch-model-name"
                type="text"
                required
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="es. PICA I"
                className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm text-[#F4F5F7] placeholder:text-[#6C7380] focus:border-[#D4AF6A]/70 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="watch-dial-name"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
              >
                Sottotitolo / Quadrante (opzionale)
              </label>
              <input
                id="watch-dial-name"
                type="text"
                value={dialName}
                onChange={(e) => setDialName(e.target.value)}
                placeholder="es. Quadrante Nero & Oro"
                className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm text-[#F4F5F7] placeholder:text-[#6C7380] focus:border-[#D4AF6A]/70 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="watch-price"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
              >
                Prezzo (lascia vuoto per &ldquo;Su richiesta&rdquo;)
              </label>
              <input
                id="watch-price"
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="es. EURO 99,00"
                className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm text-[#F4F5F7] placeholder:text-[#6C7380] focus:border-[#D4AF6A]/70 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="watch-collection"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
              >
                Sezione Collezione
              </label>
              <select
                id="watch-collection"
                value={collection}
                onChange={(e) => setCollection(e.target.value as WatchCollection)}
                className="w-full rounded-2xl border border-white/14 bg-[#0D0E12] px-4 py-3 text-sm text-[#F4F5F7] focus:border-[#D4AF6A]/70 focus:outline-none"
              >
                <option value="classica" className="bg-[#0D0E12] text-white">
                  Collezione Classica
                </option>
                <option value="special" className="bg-[#0D0E12] text-white">
                  Special Edition
                </option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="watch-status"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
              >
                Stato Disponibilità
              </label>
              <select
                id="watch-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as WatchStatus)}
                className="w-full rounded-2xl border border-white/14 bg-[#0D0E12] px-4 py-3 text-sm text-[#F4F5F7] focus:border-[#D4AF6A]/70 focus:outline-none"
              >
                {WATCH_STATUSES.map((st) => (
                  <option key={st} value={st} className="bg-[#0D0E12] text-white">
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="watch-paypal-url"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
            >
              Link PayPal — Acquista Ora (opzionale)
            </label>
            <input
              id="watch-paypal-url"
              type="url"
              value={paypalUrl}
              onChange={(e) => setPaypalUrl(e.target.value)}
              placeholder="https://www.paypal.com/ncp/payment/..."
              className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm text-[#F4F5F7] placeholder:text-[#6C7380] focus:border-[#D4AF6A]/70 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="watch-description"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
            >
              Descrizione Breve
            </label>
            <textarea
              id="watch-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrivi carattere del quadrante, finiture e dettagli distintivi..."
              className="w-full rounded-2xl border border-white/14 bg-black/45 px-4 py-3 text-sm text-[#F4F5F7] placeholder:text-[#6C7380] focus:border-[#D4AF6A]/70 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]">
              Colore Accento / Micro-Alone sul Marmo
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-1.5">
                <input
                  type="color"
                  value={
                    /^#[0-9A-Fa-f]{6}$/.test(accentColor)
                      ? accentColor
                      : "#D4AF6A"
                  }
                  onChange={(e) => setAccentColor(e.target.value.toUpperCase())}
                  className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  maxLength={7}
                  aria-label="Codice esadecimale colore accento"
                  className="w-20 bg-transparent font-mono text-xs text-[#F4F5F7] focus:outline-none"
                />
              </label>

              {LUXURY_ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => setAccentColor(preset.hex)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                    accentColor.toUpperCase() === preset.hex.toUpperCase()
                      ? "border-[#E5C77B] bg-[#D4AF6A]/20 text-[#FCF0CA]"
                      : "border-white/12 bg-white/[0.03] text-[#B8BFC9] hover:border-white/25"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: preset.hex }}
                  />
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#98A0AE]">
              Specifiche Tecniche Quick-View (opzionali)
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={specCassa}
                onChange={(e) => setSpecCassa(e.target.value)}
                placeholder="Cassa"
                className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-[#E5E8EE] placeholder:text-[#6B7280] focus:border-[#D4AF6A]/60 focus:outline-none"
              />
              <input
                type="text"
                value={specQuadrante}
                onChange={(e) => setSpecQuadrante(e.target.value)}
                placeholder="Quadrante"
                className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-[#E5E8EE] placeholder:text-[#6B7280] focus:border-[#D4AF6A]/60 focus:outline-none"
              />
              <input
                type="text"
                value={specCinturino}
                onChange={(e) => setSpecCinturino(e.target.value)}
                placeholder="Cinturino"
                className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-[#E5E8EE] placeholder:text-[#6B7280] focus:border-[#D4AF6A]/60 focus:outline-none"
              />
              <input
                type="text"
                value={specMovimento}
                onChange={(e) => setSpecMovimento(e.target.value)}
                placeholder="Movimento"
                className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-[#E5E8EE] placeholder:text-[#6B7280] focus:border-[#D4AF6A]/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/12 bg-white/[0.03] px-4 py-3.5">
              <div>
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#F4F5F7]">
                  <Sparkles className="h-3.5 w-3.5 text-[#E5C77B]" />
                  Mostra nella Hero
                </span>
                <span className="mt-0.5 block text-[11px] text-[#8B929F]">
                  Incluso nel Dial Morph 3D in apertura
                </span>
              </div>
              <input
                type="checkbox"
                checked={featuredInHero}
                onChange={(e) => setFeaturedInHero(e.target.checked)}
                className="h-5 w-5 accent-[#D4AF6A]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/12 bg-white/[0.03] px-4 py-3.5">
              <div>
                <span className="block text-xs font-medium text-[#F4F5F7]">
                  Visibile in vetrina
                </span>
                <span className="mt-0.5 block text-[11px] text-[#8B929F]">
                  Disattiva per nascondere temporaneamente
                </span>
              </div>
              <input
                type="checkbox"
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
                className="h-5 w-5 accent-[#D4AF6A]"
              />
            </label>
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
            >
              {error}
            </div>
          ) : null}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-white/10 pt-5 sm:flex-row">
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => void handleDismiss()}
              className="rounded-full border border-white/14 bg-white/[0.04] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#C9CFD8] hover:text-white disabled:opacity-50"
            >
              Annulla
            </button>

            <button
              type="submit"
              disabled={saving || uploading}
              className="liquid-glass-gold-cta inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FCF0CA] disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Salvataggio...
                </>
              ) : isEditing ? (
                "Salva Modifiche"
              ) : (
                "Pubblica Orologio"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
