"use client";

import { Loader2, Trash2 } from "lucide-react";
import type { WatchItem } from "@/types/catalog";

interface DeleteConfirmModalProps {
  watch: WatchItem;
  deleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmModal({
  watch,
  deleting,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Annulla eliminazione"
        onClick={() => !deleting && onCancel()}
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
            {watch.dialName
              ? `${watch.modelName} — ${watch.dialName}`
              : watch.modelName}
          </strong>
          . Anche l&apos;eventuale immagine caricata su R2 verrà rimossa per
          evitare file orfani.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="rounded-full border border-white/14 bg-white/[0.04] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#C9CFD8] hover:text-white"
          >
            Annulla
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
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
  );
}
