"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { formatPriceDisplay } from "@/lib/validation";
import type { WatchItem, WatchStatus } from "@/types/catalog";

interface WatchCardProps {
  watch: WatchItem;
  onSelect: (watch: WatchItem) => void;
}

function getStatusTone(status: WatchStatus): { dot: string; badge: string } {
  switch (status) {
    case "Disponibile":
      return {
        dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]",
        badge: "border-emerald-400/25 bg-emerald-500/10 text-emerald-200",
      };
    case "Edizione Limitata":
      return {
        dot: "bg-[#E5C77B] shadow-[0_0_8px_rgba(229,199,123,0.75)]",
        badge: "border-[#D4AF6A]/35 bg-[#D4AF6A]/12 text-[#F5E0A3]",
      };
    case "Su Richiesta":
      return {
        dot: "bg-[#C9CFD8]",
        badge: "border-white/15 bg-white/[0.06] text-[#D8DDE6]",
      };
    case "Venduto":
      return {
        dot: "bg-rose-400/70",
        badge: "border-rose-400/20 bg-rose-500/10 text-rose-200/80",
      };
  }
}

export function WatchCard({ watch, onSelect }: WatchCardProps) {
  const cardRef = useRef<HTMLButtonElement | null>(null);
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

  const tone = getStatusTone(watch.status);

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onSelect(watch)}
      data-watch-card
      className="liquid-glass group relative flex w-full flex-col overflow-hidden rounded-[28px] p-3.5 text-left transition-shadow duration-300 will-change-transform hover:shadow-[0_28px_72px_-18px_rgba(0,0,0,0.92)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/70 sm:p-4"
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

      {/* Cornice quadrata 1:1 con nitidezza controllata (<= 440px) */}
      <div className="relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-[20px] border border-white/10 bg-[#08090B]">
        <img
          src={watch.imageUrl}
          alt={`${watch.modelName} — ${watch.dialName}`}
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

        {/* Badge Stato */}
        <span
          className={`absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium tracking-[0.08em] backdrop-blur-md ${tone.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
          {watch.status}
        </span>

        {/* Pallino colore accento quadrante */}
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 z-10 h-2.5 w-2.5 rounded-full border border-white/30 shadow-md"
          style={{ backgroundColor: watch.accentColor }}
        />
      </div>

      {/* Info modello */}
      <div className="relative z-10 mt-4 flex flex-1 flex-col justify-between px-1 pb-1">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#8E95A2]">
            {watch.modelName}
          </p>
          <h3 className="mt-1 font-serif text-2xl font-medium leading-tight text-[#F5F6F8] transition-colors group-hover:text-[#F3DC9B]">
            {watch.dialName}
          </h3>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
          <span className="font-serif text-lg font-medium text-[#E5C77B]">
            {formatPriceDisplay(watch.price)}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[#B8BFC9] transition-colors group-hover:text-[#F6E2A4]">
            Scopri
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </button>
  );
}
