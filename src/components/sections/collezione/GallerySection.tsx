"use client";

import { useMemo, useRef } from "react";
import { ShieldCheck } from "lucide-react";
import { WatchCard } from "@/components/sections/collezione/WatchCard";
import { COLLEZIONE_CONTENT } from "@/content/collezione";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import type { WatchItem } from "@/types/catalog";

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

  useScrollReveal(sectionRef, "[data-watch-card]", {
    y: 26,
    duration: 0.65,
    stagger: 0.06,
    start: "top 92%",
    perElementTrigger: true,
    dependencyKey: watches.length,
  });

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
            {COLLEZIONE_CONTENT.title}
          </h1>

          <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#B6BCC7] sm:text-[0.98rem]">
            <p>{COLLEZIONE_CONTENT.leadParagraph}</p>
            <p className="font-serif text-lg text-[#ECE2C6] sm:text-[1.2rem]">
              {COLLEZIONE_CONTENT.accentParagraph}
            </p>
          </div>

          <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-4 py-2 text-xs text-[#F4E1AC] backdrop-blur-md">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#E5C77B]" />
            <span>{COLLEZIONE_CONTENT.paypalTrustNote}</span>
          </div>
        </div>

        {/* SEZIONE 1: COLLEZIONE CLASSICA */}
        {classicWatches.length > 0 ? (
          <div className="mt-12 lg:mt-16">
            {specialWatches.length > 0 ? (
              <div className="mb-7 flex flex-col gap-2 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D4AF6A]">
                    {COLLEZIONE_CONTENT.classicSection.eyebrowPrefix} ·{" "}
                    {classicWatches.length} Modelli
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-[#F5F6F8] sm:text-3xl">
                    {COLLEZIONE_CONTENT.classicSection.title}
                  </h2>
                </div>
                <p className="text-xs text-[#9EA5B2]">
                  {COLLEZIONE_CONTENT.classicSection.subtitle}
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

        {/* SEZIONE 2: SPECIAL EDITION */}
        {specialWatches.length > 0 ? (
          <div id="special-edition" className="mt-16 scroll-mt-28 lg:mt-24">
            <div className="mb-8 flex flex-col gap-2 border-b border-[#D4AF6A]/25 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="mb-2 inline-flex items-center gap-3">
                  <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D4AF6A]">
                    {COLLEZIONE_CONTENT.specialSection.eyebrowPrefix} ·{" "}
                    {specialWatches.length} Modelli
                  </p>
                </div>
                <h2 className="font-serif text-3xl font-medium text-[#F6F7F9] sm:text-4xl">
                  {COLLEZIONE_CONTENT.specialSection.title}
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-[#A8AFBC] sm:text-right">
                {COLLEZIONE_CONTENT.specialSection.subtitle}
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
              {COLLEZIONE_CONTENT.emptyState}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
