"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, UploadCloud } from "lucide-react";
import {
  compressImageToWebP,
  formatBytes,
  uploadBlobWithProgress,
} from "@/lib/image-compression";
import { requestImagePresign } from "@/services/admin-api";

interface WatchImageUploaderProps {
  initialPreviewUrl: string;
  onUploaded: (result: { publicUrl: string; key: string }) => void;
  onUploadingChange: (uploading: boolean) => void;
  onError: (message: string | null) => void;
}

/**
 * Componente autonomo per drag & drop, conversione WebP client-side via Canvas
 * e upload diretto Browser -> Cloudflare R2 con barra di avanzamento.
 */
export function WatchImageUploader({
  initialPreviewUrl,
  onUploaded,
  onUploadingChange,
  onError,
}: WatchImageUploaderProps) {
  const [previewUrl, setPreviewUrl] = useState(initialPreviewUrl);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [compressionNote, setCompressionNote] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const localObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (localObjectUrlRef.current) {
        URL.revokeObjectURL(localObjectUrlRef.current);
      }
    };
  }, []);

  const processFile = async (file: File) => {
    onError(null);
    setUploading(true);
    onUploadingChange(true);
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

      const presign = await requestImagePresign(compressed.compressedBytes);

      await uploadBlobWithProgress(presign.uploadUrl, compressed.blob, (pct) => {
        setUploadProgress(Math.max(18, pct));
      });

      onUploaded({ publicUrl: presign.publicUrl, key: presign.key });
    } catch (err) {
      onError(
        err instanceof Error
          ? err.message
          : "Errore durante il caricamento dell'immagine."
      );
      setCompressionNote(null);
    } finally {
      setUploading(false);
      onUploadingChange(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  return (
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

        <div className="flex flex-col gap-3 sm:col-span-8">
          <p className="text-xs leading-relaxed text-[#B2B8C2]">
            Trascina qui la foto oppure selezionala dal dispositivo.
            L&apos;immagine viene convertita automaticamente in{" "}
            <strong className="text-[#E5C77B]">WebP</strong> (max 1200px) nel
            browser e caricata direttamente su Cloudflare R2.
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
  );
}
