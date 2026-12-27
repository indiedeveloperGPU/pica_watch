"use client";

import { useEffect, useMemo, useRef } from "react";
import { ShieldCheck } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WatchCard } from "@/components/WatchCard";
import type { WatchItem } from "@/types/catalog";

gsap.registerPlugin(ScrollTrigger);

interface GallerySectionProps {
  watches: WatchItem[];
  onSelectWatch: (watch: WatchItem) => void;
}

export function GallerySection({
  watches,
  onSelectWatch,
}: GallerySectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  const classicWatches = useMemo(
    () => watches.filter((w) => (w.collection ?? "classica") === "classica"),
    [watches]
  );

  const specialWatches = useMemo(
    () => watches.filter((w) => w.collection === "special"),
    [watches]
  );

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
  }, [watches.length]);

  return (
    <section
      id="collezione"
      ref={sectionRef}
      className="relative z-10 scroll-mt-24 px-4 pb-20 pt-10 sm:px-6 lg:px-8 lg:pb-28 lg:pt-14"
    >
      <div className="mx-auto max-w-6xl">
        {/* Intestazione Galleria */}
        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
            <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#D4AF6A]">
              La Collezione · {watches.length} Segnatempo
            </span>
          </div>

          <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-[-0.01em] text-[#F5F6F8] sm:text-5xl lg:text-[3.4rem]">
            Una forma, diverse espressioni
          </h1>

          <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#B6BCC7] sm:text-[0.98rem]">
            <p>
              La collezione PICA nasce da una geometria precisa, dove
              proporzioni, materiali e dettagli definiscono un’eleganza
              essenziale e riconoscibile.
            </p>
            <p className="font-serif text-lg text-[#ECE2C6] sm:text-[1.2rem]">
              Ogni modello interpreta la stessa identità con un carattere unico.
            </p>
          </div>

          <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 py-2 text-xs text-[#F4E1AC] backdrop-blur-md">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#E5C77B]" />
            <span>
              Acquista direttamente online, con pagamento sicuro tramite PayPal.
            </span>
          </div>
        </div>

        {/* SEZIONE 1: COLLEZIONE CLASSICA */}
        {classicWatches.length > 0 ? (
          <div className="mt-12 lg:mt-16">
            {specialWatches.length > 0 ? (
              <div className="mb-7 flex flex-col gap-2 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D4AF6A]">
                    Linea Classica · {classicWatches.length} Modelli
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-[#F5F6F8] sm:text-3xl">
                    Collezione Classica
                  </h2>
                </div>
                <p className="text-xs text-[#9EA5B2]">
                  Quadranti essenziali con numeri romani e dettagli dorati.
                </p>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {classicWatches.map((watch) => (
                <WatchCard
                  key={watch.id}
                  watch={watch}
                  onSelect={onSelectWatch}
                />
              ))}
            </div>
          </div>
        ) : null}

        {/* SEZIONE 2: SPECIAL EDITION (QUADRANTE D'ARTE / CARTE) */}
        {specialWatches.length > 0 ? (
          <div
            id="special-edition"
            className="mt-16 scroll-mt-28 lg:mt-24"
          >
            <div className="mb-8 flex flex-col gap-2 border-b border-[#D4AF6A]/25 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="mb-2 inline-flex items-center gap-3">
                  <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D4AF6A]">
                    Special Edition · {specialWatches.length} Modelli
                  </p>
                </div>
                <h2 className="font-serif text-3xl font-medium text-[#F6F7F9] sm:text-4xl">
                  Quando il quadrante diventa arte
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-[#A8AFBC] sm:text-right">
                La geometria rimane. Il linguaggio cambia. Quadranti d’autore
                tra iconografia, memoria e arte contemporanea.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {specialWatches.map((watch) => (
                <WatchCard
                  key={watch.id}
                  watch={watch}
                  onSelect={onSelectWatch}
                />
              ))}
            </div>
          </div>
        ) : null}

        {watches.length === 0 ? (
          <div className="liquid-glass mt-10 rounded-3xl p-10 text-center">
            <p className="font-serif text-2xl text-[#E5E8EE]">
              La collezione è in fase di aggiornamento.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
