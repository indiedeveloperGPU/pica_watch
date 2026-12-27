"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { formatPriceDisplay } from "@/lib/validation";
import type { SiteSettings, WatchItem } from "@/types/catalog";

gsap.registerPlugin(ScrollTrigger);

interface HeroDialVaultProps {
  watches: WatchItem[];
  settings: SiteSettings;
  onActiveAccentChange: (hex: string) => void;
  onSelectWatch: (watch: WatchItem) => void;
  onExploreCollection: () => void;
}

export function HeroDialVault({
  watches,
  settings,
  onActiveAccentChange,
  onSelectWatch,
  onExploreCollection,
}: HeroDialVaultProps) {
  const heroWatches = watches.filter((w) => w.featuredInHero);
  const featured = heroWatches.length > 0 ? heroWatches : watches;

  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [morphKey, setMorphKey] = useState(0);

  const sectionRef = useRef<HTMLElement | null>(null);
  const vaultCardRef = useRef<HTMLDivElement | null>(null);
  const specularRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const manualOverrideUntilRef = useRef<number>(0);

  const safeIndex = featured.length > 0 ? activeIndex % featured.length : 0;
  const activeWatch = featured[safeIndex];
  const previousWatch =
    prevIndex !== null && featured[prevIndex] ? featured[prevIndex] : null;

  const switchToIndex = useCallback(
    (nextIdx: number, isManual = true) => {
      if (featured.length <= 1) return;
      const wrapped = (nextIdx + featured.length) % featured.length;
      setActiveIndex((current) => {
        if (current === wrapped) return current;
        setPrevIndex(current);
        setMorphKey((k) => k + 1);
        return wrapped;
      });
      if (isManual) {
        manualOverrideUntilRef.current = Date.now() + 2600;
      }
    },
    [featured.length]
  );

  // Propaga l'accento cromatico del quadrante attivo allo shader WebGL marmo
  useEffect(() => {
    if (activeWatch?.accentColor) {
      onActiveAccentChange(activeWatch.accentColor);
    }
  }, [activeWatch?.accentColor, onActiveAccentChange]);

  // Dial Morph fluido legato allo scroll nella Hero (non invasivo, senza scroll-jacking)
  useEffect(() => {
    if (featured.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const section = sectionRef.current;
    if (!section) return;

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        if (Date.now() < manualOverrideUntilRef.current) return;
        const p = Math.min(Math.max(self.progress, 0), 0.999);
        const mapped = Math.min(
          featured.length - 1,
          Math.floor(p * featured.length * 1.15)
        );
        setActiveIndex((current) => {
          if (current === mapped) return current;
          setPrevIndex(current);
          setMorphKey((k) => k + 1);
          return mapped;
        });
      },
    });

    return () => {
      trigger.kill();
    };
  }, [featured.length]);

  // Tilt prospettico 3D con smorzamento fisico sulla teca in vetro zaffiro
  useEffect(() => {
    const card = vaultCardRef.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let targetRx = 0;
    let targetRy = 0;
    let currentRx = 0;
    let currentRy = 0;
    let targetSpecX = 35;
    let targetSpecY = 25;
    let rafId = 0;

    const animate = () => {
      currentRx += (targetRx - currentRx) * 0.09;
      currentRy += (targetRy - currentRy) * 0.09;

      card.style.transform = `perspective(1200px) rotateX(${currentRx.toFixed(
        2
      )}deg) rotateY(${currentRy.toFixed(2)}deg) translateZ(0)`;

      if (specularRef.current) {
        specularRef.current.style.background = `radial-gradient(circle at ${targetSpecX.toFixed(
          1
        )}% ${targetSpecY.toFixed(
          1
        )}%, rgba(255,255,255,0.22) 0%, rgba(229,199,123,0.08) 26%, transparent 62%)`;
      }

      if (
        Math.abs(targetRx - currentRx) > 0.02 ||
        Math.abs(targetRy - currentRy) > 0.02
      ) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
      targetRy = (nx - 0.5) * 12;
      targetRx = (0.5 - ny) * 10;
      targetSpecX = nx * 100;
      targetSpecY = ny * 100;
      schedule();
    };

    const onPointerLeave = () => {
      targetRx = 0;
      targetRy = 0;
      targetSpecX = 35;
      targetSpecY = 25;
      schedule();
    };

    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    if (startX === null) return;
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const delta = endX - startX;
    if (Math.abs(delta) > 42) {
      switchToIndex(delta < 0 ? safeIndex + 1 : safeIndex - 1, true);
    }
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative z-10 flex min-h-screen items-center px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-24 lg:pt-32"
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Colonna Editoriale Sinistra */}
        <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6">
          <div className="mb-5 inline-flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
            <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#D4AF6A]">
              Maison PICA · Alta Orologeria
            </span>
          </div>

          <h1 className="font-serif text-4xl font-medium leading-[1.06] tracking-[-0.01em] text-[#F5F6F8] sm:text-5xl xl:text-[3.65rem]">
            {settings.heroPayoff}
          </h1>

          {settings.heroSubtitle ? (
            <div className="mt-5 max-w-xl space-y-3">
              {settings.heroSubtitle
                .split(/\n{2,}/)
                .map((paragraph) => paragraph.trim())
                .filter(Boolean)
                .map((paragraph, idx, arr) => {
                  const isLead = idx === 0 && arr.length > 1;
                  const isClosing = idx === arr.length - 1 && arr.length > 1;
                  return (
                    <p
                      key={idx}
                      className={
                        isLead
                          ? "whitespace-pre-line font-serif text-lg leading-snug text-[#ECE2C6] sm:text-[1.3rem]"
                          : isClosing
                          ? "whitespace-pre-line font-serif text-base italic leading-relaxed text-[#E5C77B] sm:text-lg"
                          : "whitespace-pre-line text-sm leading-relaxed text-[#B6BCC7] sm:text-[0.95rem]"
                      }
                    >
                      {paragraph}
                    </p>
                  );
                })}
            </div>
          ) : null}

          {/* Scheda quadrante attivo + selettore Dial Morph */}
          {activeWatch ? (
            <div className="liquid-glass mt-7 w-full rounded-3xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8E95A2]">
                    Quadrante in Teca · {String(safeIndex + 1).padStart(2, "0")}/
                    {String(featured.length).padStart(2, "0")}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-[#F5F6F8] sm:text-[1.7rem]">
                    {activeWatch.dialName}
                  </h2>
                  <p className="text-xs tracking-[0.14em] text-[#A4ABB6] uppercase">
                    {activeWatch.modelName}
                  </p>
                </div>

                <div className="text-right">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-[#D5DBE4]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: activeWatch.accentColor }}
                    />
                    {activeWatch.status}
                  </span>
                  <p className="mt-2 font-serif text-xl font-medium text-[#E5C77B]">
                    {formatPriceDisplay(activeWatch.price)}
                  </p>
                </div>
              </div>

              {/* Pill selectors per Dial Morph istantaneo */}
              {featured.length > 1 ? (
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                  {featured.map((item, idx) => {
                    const isSelected = idx === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => switchToIndex(idx, true)}
                        aria-pressed={isSelected}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs transition-all duration-300 ${
                          isSelected
                            ? "border border-[#E5C77B]/60 bg-[#D4AF6A]/18 text-[#FAF0D2] shadow-[0_0_24px_-6px_rgba(212,175,106,0.55)]"
                            : "border border-white/10 bg-white/[0.03] text-[#A8AFBC] hover:border-white/25 hover:text-white"
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.accentColor }}
                        />
                        <span>{item.dialName}</span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Azioni principali */}
          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            {activeWatch ? (
              <button
                type="button"
                onClick={() => onSelectWatch(activeWatch)}
                className="liquid-glass-gold-cta inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAEDC7]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#E5C77B]" />
                Dettagli &amp; Concierge
              </button>
            ) : null}

            <button
              type="button"
              onClick={onExploreCollection}
              className="liquid-glass-pill inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#D7DCE4] transition-colors hover:border-[#D4AF6A]/45 hover:text-white"
            >
              Esplora la Collezione
              <ArrowDown className="h-3.5 w-3.5 text-[#C9CFD8]" />
            </button>
          </div>
        </div>

        {/* Colonna Destra: Teca 3D in Vetro Zaffiro (Kinetic Dial Vault) */}
        <div className="order-1 flex flex-col items-center justify-center lg:order-2 lg:col-span-6">
          <div className="relative flex w-full max-w-[440px] flex-col items-center">
            {/* Micro-alone cromatico dinamico che riflette il quadrante attivo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-[44px] opacity-60 blur-3xl transition-colors duration-700"
              style={{
                background: activeWatch
                  ? `radial-gradient(circle at 50% 45%, ${activeWatch.accentColor}48 0%, transparent 68%)`
                  : "radial-gradient(circle at 50% 45%, rgba(212,175,106,0.28) 0%, transparent 68%)",
              }}
            />

            {/* Teca 3D interattiva */}
            <div
              ref={vaultCardRef}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="liquid-glass relative w-full max-w-[440px] rounded-[34px] p-3.5 will-change-transform sm:p-4"
            >
              {/* Riflesso speculare zaffiro reattivo al cursore */}
              <div
                ref={specularRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 rounded-[34px] transition-opacity duration-300"
                style={{
                  background:
                    "radial-gradient(circle at 32% 24%, rgba(255,255,255,0.16) 0%, transparent 58%)",
                }}
              />

              {/* Cornice interna in vetro scuro — max 440px per nitidezza garantita 1:1 */}
              <div
                onClick={() => activeWatch && onSelectWatch(activeWatch)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && activeWatch) {
                    e.preventDefault();
                    onSelectWatch(activeWatch);
                  }
                }}
                aria-label={
                  activeWatch
                    ? `Apri dettagli di ${activeWatch.modelName} ${activeWatch.dialName}`
                    : "Teca PICA"
                }
                className="group relative aspect-square w-full cursor-pointer overflow-hidden rounded-[24px] border border-white/12 bg-[#08090B]"
              >
                {/* Immagine precedente sotto per morph senza flash */}
                {previousWatch ? (
                  <img
                    src={previousWatch.imageUrl}
                    alt=""
                    aria-hidden="true"
                    width={640}
                    height={640}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : null}

                {/* Immagine attiva rivelata con transizione iris */}
                {activeWatch ? (
                  <img
                    key={`${activeWatch.id}-${morphKey}`}
                    src={activeWatch.imageUrl}
                    alt={`${activeWatch.modelName} — Quadrante ${activeWatch.dialName}`}
                    width={640}
                    height={640}
                    loading="eager"
                    decoding="sync"
                    className={`relative z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025] ${
                      morphKey > 0 ? "dial-iris-reveal" : ""
                    }`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-[#7E8591]">
                    Nessun orologio in vetrina
                  </div>
                )}

                {/* Fascio di luce diagonale zaffiro durante il Dial Morph */}
                {morphKey > 0 ? (
                  <div
                    key={`beam-${morphKey}`}
                    aria-hidden="true"
                    className="dial-beam-sweep pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2"
                    style={{
                      background: `linear-gradient(90deg, transparent 0%, ${
                        activeWatch?.accentColor || "#D4AF6A"
                      }44 35%, rgba(255,255,255,0.52) 50%, ${
                        activeWatch?.accentColor || "#D4AF6A"
                      }30 68%, transparent 100%)`,
                    }}
                  />
                ) : null}

                {/* Morbida vignettatura perimetrale per fusione dark luxury */}
                <div
                  aria-hidden="true"
                  className="watch-vignette pointer-events-none absolute inset-0 z-20"
                />

                {/* Dettagli architetturali sugli angoli della teca */}
                <div className="pointer-events-none absolute inset-x-4 top-3.5 z-30 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.24em] text-[#E5E8EE]/75">
                  <span className="rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-md">
                    {String(safeIndex + 1).padStart(2, "0")} /{" "}
                    {String(Math.max(featured.length, 1)).padStart(2, "0")}
                  </span>
                  <span className="rounded-full bg-black/45 px-2.5 py-1 text-[#E5C77B]/90 backdrop-blur-md">
                    Dial Vault
                  </span>
                </div>
              </div>

              {/* Controlli rapidi sotto la teca */}
              {featured.length > 1 ? (
                <div className="mt-3 flex items-center justify-between px-1.5">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#9097A4]">
                    Scorri o seleziona quadrante
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => switchToIndex(safeIndex - 1, true)}
                      aria-label="Quadrante precedente"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#D0D5DE] transition-colors hover:border-[#D4AF6A]/60 hover:text-[#F6E2A4]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => switchToIndex(safeIndex + 1, true)}
                      aria-label="Quadrante successivo"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#D0D5DE] transition-colors hover:border-[#D4AF6A]/60 hover:text-[#F6E2A4]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
