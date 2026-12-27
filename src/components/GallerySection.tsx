"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WatchCard } from "@/components/WatchCard";
import type { WatchItem, WatchStatus } from "@/types/catalog";

gsap.registerPlugin(ScrollTrigger);

interface GallerySectionProps {
  watches: WatchItem[];
  onSelectWatch: (watch: WatchItem) => void;
}

export function GallerySection({
  watches,
  onSelectWatch,
}: GallerySectionProps) {
  const [statusFilter, setStatusFilter] = useState<WatchStatus | "Tutti">("Tutti");
  const sectionRef = useRef<HTMLElement | null>(null);

  const availableStatuses = useMemo(() => {
    const present = new Set<WatchStatus>();
    for (const w of watches) {
      present.add(w.status);
    }
    return Array.from(present);
  }, [watches]);

  const filteredWatches = useMemo(() => {
    if (statusFilter === "Tutti") return watches;
    return watches.filter((w) => w.status === statusFilter);
  }, [watches, statusFilter]);

  // Micro-parallasse pulita e rivelazione allo scroll (desktop & mobile)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-watch-card]");
      cards.forEach((card, index) => {
        gsap.fromTo(
          card,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            delay: Math.min((index % 3) * 0.06, 0.18),
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 92%",
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [filteredWatches.length, statusFilter]);

  return (
    <section
      id="collezione"
      ref={sectionRef}
      className="relative z-10 scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Intestazione Galleria */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-3">
              <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
              <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#D4AF6A]">
                La Galleria · {watches.length}{" "}
                {watches.length === 1 ? "Segnatempo" : "Segnatempo"}
              </span>
            </div>
            <h2 className="font-serif text-3xl font-medium tracking-[-0.01em] text-[#F5F6F8] sm:text-5xl">
              Collezione Quadranti
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A7AEB9]">
              Una sola silhouette rettangolare in finitura oro, declinata in
              quadranti dal carattere irripetibile. Tocca un segnatempo per
              esplorarne i dettagli o prenotare una consulenza privata.
            </p>
          </div>

          {/* Filtri discreti per stato (solo se presenti più stati) */}
          {availableStatuses.length > 1 ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStatusFilter("Tutti")}
                className={`rounded-full px-3.5 py-1.5 text-xs tracking-[0.12em] transition-colors ${
                  statusFilter === "Tutti"
                    ? "border border-[#E5C77B]/60 bg-[#D4AF6A]/18 text-[#FAF0D2]"
                    : "border border-white/10 bg-white/[0.03] text-[#A4ABB7] hover:border-white/25 hover:text-white"
                }`}
              >
                Tutti ({watches.length})
              </button>
              {availableStatuses.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs tracking-[0.08em] transition-colors ${
                    statusFilter === st
                      ? "border border-[#E5C77B]/60 bg-[#D4AF6A]/18 text-[#FAF0D2]"
                      : "border border-white/10 bg-white/[0.03] text-[#A4ABB7] hover:border-white/25 hover:text-white"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Griglia 3D responsiva fluida (da 1 a 30+ pezzi) */}
        {filteredWatches.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-7">
            {filteredWatches.map((watch) => (
              <WatchCard
                key={watch.id}
                watch={watch}
                onSelect={onSelectWatch}
              />
            ))}
          </div>
        ) : (
          <div className="liquid-glass mt-10 rounded-3xl p-10 text-center">
            <p className="font-serif text-2xl text-[#E5E8EE]">
              Nessun segnatempo disponibile per questo filtro.
            </p>
            <button
              type="button"
              onClick={() => setStatusFilter("Tutti")}
              className="mt-4 rounded-full border border-[#D4AF6A]/45 px-5 py-2 text-xs uppercase tracking-[0.18em] text-[#F5E1A5] hover:bg-[#D4AF6A]/15"
            >
              Mostra tutta la collezione
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
