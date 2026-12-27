"use client";

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { formatPriceDisplay } from "@/lib/validation";
import type { WatchItem } from "@/types/catalog";

interface AdminWatchListProps {
  watches: WatchItem[];
  busyOrderId: string | null;
  onCreate: () => void;
  onEdit: (watch: WatchItem) => void;
  onDelete: (watch: WatchItem) => void;
  onMove: (index: number, direction: -1 | 1) => void;
}

export function AdminWatchList({
  watches,
  busyOrderId,
  onCreate,
  onEdit,
  onDelete,
  onMove,
}: AdminWatchListProps) {
  const visibleCount = watches.filter((w) => w.visible).length;
  const heroCount = watches.filter((w) => w.visible && w.featuredInHero).length;

  return (
    <section className="mt-6 space-y-5">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="liquid-glass rounded-2xl p-4">
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#8E95A2]">
            Totale Pezzi
          </p>
          <p className="mt-1 font-serif text-2xl font-medium text-[#F5F6F8]">
            {watches.length}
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

      {watches.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-10 text-center">
          <p className="font-serif text-2xl text-[#E8ECF2]">
            Il catalogo è attualmente vuoto.
          </p>
          <p className="mt-2 text-xs text-[#949BA8]">
            Aggiungi il primo segnatempo PICA per attivare la vetrina 3D.
          </p>
          <button
            type="button"
            onClick={onCreate}
            className="liquid-glass-gold-cta mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FCF0CA]"
          >
            <Plus className="h-4 w-4" />
            Aggiungi Primo Orologio
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {watches.map((watch, index) => (
            <article
              key={watch.id}
              className="liquid-glass flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/12 bg-[#07080A]">
                  <img
                    src={watch.imageUrl}
                    alt={watch.modelName}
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
                      {watch.collection === "special"
                        ? "Special Edition"
                        : "Classica"}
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

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/10 pt-3 sm:border-t-0 sm:pt-0">
                <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/35 p-1">
                  <button
                    type="button"
                    disabled={index === 0 || busyOrderId !== null}
                    onClick={() => onMove(index, -1)}
                    aria-label={`Sposta su ${watch.modelName}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#C9CFD8] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={
                      index === watches.length - 1 || busyOrderId !== null
                    }
                    onClick={() => onMove(index, 1)}
                    aria-label={`Sposta giù ${watch.modelName}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#C9CFD8] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onEdit(watch)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#E5E8EE] transition-colors hover:border-[#D4AF6A]/60 hover:text-[#F6E2A4]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Modifica
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(watch)}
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
  );
}
