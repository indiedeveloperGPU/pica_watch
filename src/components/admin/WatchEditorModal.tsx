"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import {
  compressImageToWebP,
  formatBytes,
  uploadBlobWithProgress,
} from "@/lib/image-compression";
import {
  LUXURY_ACCENT_PRESETS,
  WATCH_STATUSES,
  type PresignResponse,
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
  const [status, setStatus] = useState<WatchStatus>(watch?.status ?? "Disponibile");
  const [accentColor, setAccentColor] = useState(watch?.accentColor ?? "#D4AF6A");
  const [featuredInHero, setFeaturedInHero] = useState(watch?.featuredInHero ?? true);
  const [visible, setVisible] = useState(watch?.visible ?? true);
  const [specCassa, setSpecCassa] = useState(
    watch?.specs?.cassa ?? "Rettangolare Tank — Finitura Oro Lucido"
  );
  const [specQuadrante, setSpecQuadrante] = useState(watch?.specs?.quadrante ?? "");
  const [specCinturino, setSpecCinturino] = useState(
    watch?.specs?.cinturino ?? "Pelle Nera Stampa Alligatore"
  );
  const [specMovimento, setSpecMovimento] = useState(
    watch?.specs?.movimento ?? "Quarzo Giapponese di Precisione"
  );

  const [imageUrl, setImageUrl] = useState(watch?.imageUrl ?? "");
  const [imageKey, setImageKey] = useState<string | undefined>(watch?.imageKey);
  const [previewUrl, setPreviewUrl] = useState(watch?.imageUrl ?? "");

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [compressionNote, setCompressionNote] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const newlyUploadedKeysRef = useRef<string[]>([]);
  const localObjectUrlRef = useRef<string | null>(null);

  const cleanupOrphanKeys = useCallback(async (keysToDelete: string[]) => {
    await Promise.all(
      keysToDelete.map((key) =>
        fetch("/api/admin/delete", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key }),
        }).catch(() => undefined)
      )
    );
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
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (localObjectUrlRef.current) {
        URL.revokeObjectURL(localObjectUrlRef.current);
      }
    };
  }, [saving, uploading, handleDismiss]);

  const handleImageFile = async (file: File) => {
    setError(null);
    setUploading(true);
    setUploadProgress(5);
    setCompressionNote("Compressione WebP nel browser...");

    try {
      const compressed = await compressImageToWebP(file);

      if (localObjectUrlRef.current) {
        URL.revokeObjectURL(localObjectUrlRef.current);
      }
      localObjectUrlRef.current = compressed.previewUrl;
      setPreviewUrl(compressed.previewUrl);

      setCompressionNote(
        `WebP ${compressed.width}×${compressed.height}px · ${formatBytes(
          compressed.originalBytes
        )} → ${formatBytes(compressed.compressedBytes)}`
      );
      setUploadProgress(15);

      const presignRes = await fetch("/api/admin/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentType: "image/webp",
          sizeBytes: compressed.compressedBytes,
        }),
      });

      const presignData = (await presignRes.json().catch(() => ({}))) as
        | PresignResponse
        | { error?: string };

      if (!presignRes.ok || !("uploadUrl" in presignData)) {
        throw new Error(
          ("error" in presignData && presignData.error) ||
            "Impossibile ottenere URL firmato per l'upload."
        );
      }

      await uploadBlobWithProgress(
        presignData.uploadUrl,
        compressed.blob,
        (pct) => {
          setUploadProgress(Math.max(18, pct));
        }
      );

      // Se l'utente aveva già caricato un file temporaneo in questa modale, lo rimuoviamo
      if (imageKey && newlyUploadedKeysRef.current.includes(imageKey)) {
        void cleanupOrphanKeys([imageKey]);
        newlyUploadedKeysRef.current = newlyUploadedKeysRef.current.filter(
          (k) => k !== imageKey
        );
      }

      newlyUploadedKeysRef.current.push(presignData.key);
      setImageUrl(presignData.publicUrl);
      setImageKey(presignData.key);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Errore durante il caricamento dell'immagine."
      );
      setCompressionNote(null);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleImageFile(file);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleImageFile(file);
    }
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

      // Se l'immagine precedente su R2 è stata sostituita, segnaliamo la chiave obsoleta
      const obsoleteKey =
        watch?.imageKey && watch.imageKey !== imageKey
          ? watch.imageKey
          : undefined;

      // Rimuovi la chiave scelta dall'elenco temporanei così non verrà eliminata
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
        err instanceof Error
          ? err.message
          : "Impossibile salvare l'orologio."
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
              {isEditing ? `${watch.modelName} — ${watch.dialName}` : "Aggiungi alla Collezione"}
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
          {/* Upload Immagine Drag & Drop + Compressione WebP Client-Side */}
          <div>
            <label className="mb-2 block text-[11px] font-medium uppercase tracking-[0.22em] text-[#B8BFC9]">
              Fotografia Quadrante 1:1 (Compressione WebP automatica)
            </label>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`grid grid-cols-1 items-center gap-4 rounded-3xl border border-dashed p-4 transition-colors sm:grid-cols-12 ${
                dragActive
                  ? "border-[#E5C77B] bg-[#D4AF6A]/10"
                  : "border-white/18 bg-black/35"
              }`}
            >
              {/* Anteprima 1:1 */}
              <div className="relative mx-auto aspect-square w-36 overflow-hidden rounded-2xl border border-white/12 bg-[#07080A] sm:col-span-4 sm:w-full sm:max-w-[180px]">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Anteprima orologio"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#6F7683]">
                    <ImagePlus className="h-7 w-7" />
                    <span className="text-[11px]">Nessuna foto</span>
                  </div>
                )}
              </div>

              {/* Zona controllo upload */}
              <div className="flex flex-col gap-3 sm:col-span-8">
                <p className="text-xs leading-relaxed text-[#B2B8C2]">
                  Trascina qui la foto oppure selezionala dal dispositivo.
                  L&apos;immagine viene convertita automaticamente in{" "}
                  <strong className="text-[#E5C77B]">WebP</strong> (max 1200px)
                  nel browser e caricata direttamente su Cloudflare R2.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-full border border-[#D4AF6A]/45 bg-[#D4AF6A]/14 px-4 py-2 text-xs font-medium text-[#F7E7B5] transition-colors hover:bg-[#D4AF6A]/24 disabled:opacity-60"
                  >
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <UploadCloud className="h-3.5 w-3.5" />
                    )}
                    {uploading
                      ? "Caricamento..."
                      : previewUrl
                      ? "Sostituisci Immagine"
                      : "Seleziona Immagine"}
                  </button>
                </div>

                {/* Barra di avanzamento upload */}
                {uploading || uploadProgress === 100 ? (
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#C49C4F] via-[#E5C77B] to-[#F8E7B2] transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#A4ABB7]">
                      <span className="inline-flex items-center gap-1.5">
                        {uploadProgress === 100 && !uploading ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : null}
                        {compressionNote || "Upload in corso..."}
                      </span>
                      <span className="font-mono text-[#E5C77B]">
                        {uploadProgress}%
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Campi principali */}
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
                placeholder="es. PICA Tank Classique"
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
                placeholder="es. € 490"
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

            <div>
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

          {/* Link PayPal Acquista Ora */}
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

          {/* Descrizione breve */}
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

          {/* Colore Accento / Glow + Preset Lusso */}
          <div>
            <label className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]">
              Colore Accento / Micro-Alone sul Marmo
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-1.5">
                <input
                  type="color"
                  value={/^#[0-9A-Fa-f]{6}$/.test(accentColor) ? accentColor : "#D4AF6A"}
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

          {/* Specifiche essenziali */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#98A0AE]">
              Specifiche Tecniche Quick-View (opzionali)
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={specCassa}
                onChange={(e) => setSpecCassa(e.target.value)}
                placeholder="Cassa (es. Rettangolare Tank Oro)"
                className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-[#E5E8EE] placeholder:text-[#6B7280] focus:border-[#D4AF6A]/60 focus:outline-none"
              />
              <input
                type="text"
                value={specQuadrante}
                onChange={(e) => setSpecQuadrante(e.target.value)}
                placeholder="Quadrante (es. Laccato, Indici Romani)"
                className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-[#E5E8EE] placeholder:text-[#6B7280] focus:border-[#D4AF6A]/60 focus:outline-none"
              />
              <input
                type="text"
                value={specCinturino}
                onChange={(e) => setSpecCinturino(e.target.value)}
                placeholder="Cinturino (es. Pelle Nera Alligatore)"
                className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-[#E5E8EE] placeholder:text-[#6B7280] focus:border-[#D4AF6A]/60 focus:outline-none"
              />
              <input
                type="text"
                value={specMovimento}
                onChange={(e) => setSpecMovimento(e.target.value)}
                placeholder="Movimento (es. Quarzo Giapponese)"
                className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-[#E5E8EE] placeholder:text-[#6B7280] focus:border-[#D4AF6A]/60 focus:outline-none"
              />
            </div>
          </div>

          {/* Toggle Visibilità & Hero */}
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
