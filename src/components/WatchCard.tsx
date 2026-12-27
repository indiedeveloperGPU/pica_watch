"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { formatPriceDisplay } from "@/lib/validation";
import type { WatchItem } from "@/types/catalog";

interface WatchCardProps {
  watch: WatchItem;
  onSelect: (watch: WatchItem) => void;
}

export function WatchCard({ watch, onSelect }: WatchCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  // Tilt 3D fisico reattivo al cursore su desktop + riflesso vetro zaffiro
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let targetRx = 0;
    let targetRy = 0;
    let currentRx = 0;
    let currentRy = 0;
    let specX = 50;
    let specY = 30;
    let rafId = 0;

    const tick = () => {
      currentRx += (targetRx - currentRx) * 0.12;
      currentRy += (targetRy - currentRy) * 0.12;

      card.style.transform = `perspective(950px) rotateX(${currentRx.toFixed(
        2
      )}deg) rotateY(${currentRy.toFixed(2)}deg) translateZ(0)`;

      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(circle at ${specX.toFixed(
          1
        )}% ${specY.toFixed(
          1
        )}%, rgba(255,255,255,0.22) 0%, rgba(212,175,106,0.08) 28%, transparent 62%)`;
      }

      if (
        Math.abs(targetRx - currentRx) > 0.03 ||
        Math.abs(targetRy - currentRy) > 0.03
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const start = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
      targetRy = (nx - 0.5) * 11;
      targetRx = (0.5 - ny) * 10;
      specX = nx * 100;
      specY = ny * 100;
      if (sheenRef.current) sheenRef.current.style.opacity = "1";
      start();
    };

    const onPointerLeave = () => {
      targetRx = 0;
      targetRy = 0;
      if (sheenRef.current) sheenRef.current.style.opacity = "0";
      start();
    };

    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  const titleLine = watch.modelName;
  const subtitleLine = watch.dialName.trim();

  return (
    <article
      ref={cardRef}
      data-watch-card
      className="liquid-glass group relative flex w-full flex-col overflow-hidden rounded-[28px] p-3.5 text-left transition-shadow duration-300 will-change-transform hover:shadow-[0_28px_72px_-18px_rgba(0,0,0,0.92)] sm:p-4"
    >
      {/* Riflesso speculare zaffiro al passaggio del puntatore */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[28px] opacity-0 transition-opacity duration-300"
      />

      {/* Micro-alone cromatico discreto */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-20 blur-3xl transition-opacity duration-500 group-hover:opacity-45"
        style={{ backgroundColor: watch.accentColor }}
      />

      {/* Immagine cliccabile -> Quick-View */}
      <button
        type="button"
        onClick={() => onSelect(watch)}
        aria-label={`Apri dettagli di ${titleLine}${subtitleLine ? ` — ${subtitleLine}` : ""}`}
        className="relative mx-auto block aspect-square w-full max-w-[420px] cursor-pointer overflow-hidden rounded-[20px] border border-white/10 bg-[#08090B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/70"
      >
        <img
          src={watch.imageUrl}
          alt={subtitleLine ? `${titleLine} — ${subtitleLine}` : titleLine}
          width={640}
          height={640}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="watch-vignette pointer-events-none absolute inset-0"
        />

        {watch.status === "Venduto" ? (
          <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-black/65 px-2.5 py-1 text-[10px] font-medium tracking-[0.08em] text-rose-200 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
            Venduto
          </span>
        ) : null}

        {/* Pallino colore accento quadrante */}
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 z-10 h-2.5 w-2.5 rounded-full border border-white/30 shadow-md"
          style={{ backgroundColor: watch.accentColor }}
        />
      </button>

      {/* Info modello + descrizione + azioni */}
      <div className="relative z-10 mt-4 flex flex-1 flex-col justify-between px-1 pb-1">
        <div>
          <button
            type="button"
            onClick={() => onSelect(watch)}
            className="block w-full cursor-pointer text-left focus:outline-none"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-serif text-2xl font-medium leading-tight tracking-[0.04em] text-[#F5F6F8] transition-colors group-hover:text-[#F3DC9B]">
                {titleLine}
              </h3>
              <span className="shrink-0 font-serif text-base font-medium text-[#E5C77B]">
                {formatPriceDisplay(watch.price)}
              </span>
            </div>
            {subtitleLine ? (
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#949BA8]">
                {subtitleLine}
              </p>
            ) : null}
          </button>

          {watch.description ? (
            <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#AEB5C0]">
              {watch.description}
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2.5 border-t border-white/10 pt-3.5">
          {watch.paypalUrl ? (
            <a
              href={watch.paypalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass-gold-cta inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FCF0CA]"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#E5C77B]" />
              Acquista ora
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(watch)}
              className="liquid-glass-pill inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#DCE1E9] transition-colors hover:border-[#D4AF6A]/50 hover:text-[#F6E2A4]"
            >
              Scopri
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}

          {watch.paypalUrl ? (
            <button
              type="button"
              onClick={() => onSelect(watch)}
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#B8BFC9] transition-colors hover:border-[#D4AF6A]/50 hover:text-white"
            >
              Dettagli
              <ArrowUpRight className="h-3 w-3" />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
