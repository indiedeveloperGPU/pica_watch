"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { MaisonFooterSection } from "@/components/MaisonFooterSection";
import { MarbleBackground } from "@/components/MarbleBackground";
import { Navbar } from "@/components/Navbar";
import { PicaLogo } from "@/components/PicaLogo";
import { buildWhatsappUrl } from "@/lib/validation";
import type { SiteSettings } from "@/types/catalog";

gsap.registerPlugin(ScrollTrigger);

interface ChiSiamoClientProps {
  settings: SiteSettings;
}

export function ChiSiamoClient({ settings }: ChiSiamoClientProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1,
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>("[data-story-reveal]");
      blocks.forEach((block) => {
        gsap.fromTo(
          block,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: "power3.out",
            scrollTrigger: {
              trigger: block,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    }, containerRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -20 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const conciergeHref = buildWhatsappUrl(
    settings.whatsappNumber,
    "Buongiorno Maison PICA, ho letto la storia del fondatore e desidero una consulenza privata."
  );

  return (
    <div ref={containerRef} className="relative min-h-screen overflow-x-clip">
      <MarbleBackground accentColor="#D4AF6A" />

      <Navbar
        whatsappNumber={settings.whatsappNumber}
        activePath="/chi-siamo"
        onNavigate={scrollToSection}
      />

      <main className="relative z-10 px-4 pb-12 pt-32 sm:px-6 lg:px-8 lg:pt-40">
        <div className="mx-auto max-w-4xl">
          {/* Breadcrumb discreto */}
          <div className="mb-10 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#A4ABB7] transition-colors hover:text-[#E5C77B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Torna alla Vetrina
            </Link>
            <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#D4AF6A]">
              Chi Siamo
            </span>
          </div>

          {/* Intestazione Editoriale */}
          <header className="liquid-glass relative overflow-hidden rounded-[36px] px-6 py-12 text-center sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4AF6A]/20 blur-3xl"
            />

            <div className="relative z-10 flex flex-col items-center">
              <PicaLogo size={54} variant="gold" />

              <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E5C77B]">
                ANGELO PICA — IL FONDATORE
              </p>

              <h1 className="mt-5 max-w-3xl font-serif text-4xl font-medium leading-[1.1] tracking-[-0.01em] text-[#F6F7F9] sm:text-5xl lg:text-[3.75rem]">
                PICA nasce da un&rsquo;idea personale di eleganza.
              </h1>

              <div className="mt-8 h-px w-20 bg-gradient-to-r from-transparent via-[#D4AF6A] to-transparent" />
            </div>
          </header>

          {/* Capitoli Editoriali */}
          <div className="mt-10 space-y-8 sm:mt-14 sm:space-y-10">
            {/* CAPITOLO I */}
            <article
              data-story-reveal
              className="liquid-glass rounded-[32px] p-7 sm:p-11"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="inline-flex items-center gap-3">
                  <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E5C77B]">
                    IL TEMPO, SECONDO PICA
                  </h2>
                </div>
                <span className="font-serif text-lg tracking-[0.2em] text-[#7E8591]">
                  I
                </span>
              </div>

              <blockquote className="mt-7 border-l-2 border-[#D4AF6A]/65 pl-5 font-serif text-2xl font-medium leading-[1.35] text-[#F6F7F9] sm:pl-6 sm:text-3xl">
                <p>
                  Ci sono momenti in cui il tempo smette di essere qualcosa che
                  passa.
                </p>
                <p className="mt-1 text-[#E8CF89]">
                  E diventa qualcosa che vale.
                </p>
              </blockquote>

              <div className="mt-7 space-y-5 text-base leading-[1.85] text-[#C6CCD6] sm:text-[1.06rem]">
                <p>
                  PICA nasce dalla visione di Angelo Pica, dalle sue origini
                  Napoletane, dalla passione per l&rsquo;arte, per
                  l&rsquo;eleganza e per quell&rsquo;orologeria capace di andare
                  oltre la semplice funzione.
                </p>
                <p>
                  Nasce dal desiderio di interpretare il tempo in modo
                  personale, trasformandolo in qualcosa da osservare, indossare
                  e ricordare.
                </p>
              </div>
            </article>

            {/* CAPITOLO II */}
            <article
              data-story-reveal
              className="liquid-glass rounded-[32px] p-7 sm:p-11"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="inline-flex items-center gap-3">
                  <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E5C77B]">
                    QUANDO IL TEMPO CAMBIA SIGNIFICATO
                  </h2>
                </div>
                <span className="font-serif text-lg tracking-[0.2em] text-[#7E8591]">
                  II
                </span>
              </div>

              <div className="mt-7 space-y-5 text-base leading-[1.85] text-[#C6CCD6] sm:text-[1.06rem]">
                <p>
                  Con il tempo, Angelo matura una consapevolezza destinata a
                  diventare parte della sua visione: il tempo è probabilmente
                  ciò che di più prezioso possediamo.
                </p>
                <p>Non possiamo fermarlo, né trattenerlo.</p>
                <p className="font-serif text-xl text-[#F5F6F8] sm:text-2xl">
                  Possiamo, però, scegliere il valore da attribuire a ogni
                  istante.
                </p>
                <p>
                  È da questa percezione che il suo rapporto con
                  l&rsquo;orologeria assume un significato diverso.
                </p>
                <p>
                  L&rsquo;orologio non è più soltanto uno strumento che misura
                  le ore.
                </p>
                <p className="border-l-2 border-[#D4AF6A]/65 pl-5 font-serif text-2xl font-medium text-[#E8CF89] sm:text-[1.75rem]">
                  Diventa il luogo in cui il tempo prende forma.
                </p>
              </div>
            </article>

            {/* CAPITOLO III */}
            <article
              data-story-reveal
              className="liquid-glass rounded-[32px] p-7 sm:p-11"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="inline-flex items-center gap-3">
                  <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E5C77B]">
                    RENDERE IL TEMPO PIÙ BELLO
                  </h2>
                </div>
                <span className="font-serif text-lg tracking-[0.2em] text-[#7E8591]">
                  III
                </span>
              </div>

              <div className="mt-7 space-y-5 text-base leading-[1.85] text-[#C6CCD6] sm:text-[1.06rem]">
                <p>Angelo comincia così a immaginare i propri quadranti.</p>
                <p>
                  Lo fa liberamente, seguendo il proprio gusto, la propria
                  fantasia e una naturale attrazione per l&rsquo;eleganza delle
                  forme, in particolare per le geometrie rettangolari che
                  diventeranno uno degli elementi distintivi della sua ricerca.
                </p>
                <p className="font-serif text-2xl font-medium text-[#F6F7F9] sm:text-3xl">
                  Il quadrante diventa una piccola tela.
                </p>
                <p>
                  Colori, proporzioni, materiali e dettagli vengono interpretati
                  come gli elementi di una composizione, in un incontro continuo
                  tra orologeria, design e arte contemporanea.
                </p>
                <p>
                  Ogni creazione nasce dal desiderio di dare al tempo un volto
                  personale.
                </p>
                <p className="text-sm uppercase tracking-[0.26em] text-[#9EA5B2]">
                  Di renderlo
                </p>
              </div>

              {/* Trittico editoriale */}
              <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {[
                  "Più Bello.",
                  "Più Elegante.",
                  "Più Prezioso.",
                ].map((phrase) => (
                  <div
                    key={phrase}
                    className="rounded-2xl border border-[#D4AF6A]/25 bg-gradient-to-b from-[#D4AF6A]/10 to-black/30 px-5 py-4 text-center"
                  >
                    <span className="font-serif text-2xl font-medium text-[#F5E1A8] sm:text-[1.65rem]">
                      {phrase}
                    </span>
                  </div>
                ))}
              </div>
            </article>

            {/* CAPITOLO IV */}
            <article
              data-story-reveal
              className="liquid-glass rounded-[32px] p-7 sm:p-11"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="inline-flex items-center gap-3">
                  <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E5C77B]">
                    UN OROLOGIO DEVE RACCONTARE QUALCOSA
                  </h2>
                </div>
                <span className="font-serif text-lg tracking-[0.2em] text-[#7E8591]">
                  IV
                </span>
              </div>

              <div className="mt-7 space-y-5 text-base leading-[1.85] text-[#C6CCD6] sm:text-[1.06rem]">
                <p>
                  Per PICA, un orologio non dovrebbe limitarsi a indicare
                  l&rsquo;ora.
                </p>
                <p>Dovrebbe esprimere qualcosa di chi lo indossa.</p>

                <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-center font-serif text-2xl font-medium tracking-[0.02em] text-[#F5E2AA] sm:text-[1.75rem]">
                  Un Gusto. Un Carattere. Una Sensibilità.
                </p>

                <p>
                  Per questo ogni modello viene pensato come un oggetto da
                  osservare oltre che da indossare: un equilibrio tra forma e
                  colore, tra rigore ed espressione, tra la tradizione
                  dell&rsquo;orologeria e la libertà dell&rsquo;arte.
                </p>
                <p className="font-serif text-xl text-[#F5F6F8] sm:text-2xl">
                  Non per inseguire il tempo, ma per attribuirgli valore.
                </p>
                <p>
                  Perché quando si comprende quanto possa essere prezioso anche
                  un solo istante, nasce quasi spontaneamente il desiderio di
                  celebrarlo.
                </p>

                <div className="border-t border-white/10 pt-6">
                  <p className="font-serif text-2xl font-medium text-[#F6F7F9]">
                    PICA nasce da qui.
                  </p>
                  <div className="mt-3 space-y-2 text-[#D2D7E0]">
                    <p>Da un modo personale di guardare il tempo.</p>
                    <p>Da una ricerca di bellezza, eleganza e significato.</p>
                    <p>
                      E dal desiderio di trasformare il tempo in qualcosa che
                      meriti di essere ricordato.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* Sigillo Finale PICA */}
            <section
              data-story-reveal
              className="liquid-glass relative overflow-hidden rounded-[36px] px-6 py-12 text-center sm:px-12 sm:py-16"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#D4AF6A]/12 to-transparent"
              />

              <div className="relative z-10 flex flex-col items-center">
                <PicaLogo size={62} variant="gold" />
                <p className="mt-5 font-serif text-3xl font-medium uppercase tracking-[0.38em] text-[#F6F7F9] sm:text-4xl">
                  PICA
                </p>
                <p className="mt-3 font-serif text-2xl italic text-[#E8CF89] sm:text-3xl">
                  Il tempo è una forma d&rsquo;arte.
                </p>

                <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                  <Link
                    href="/#collezione"
                    className="liquid-glass-gold-cta inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FCF0CA]"
                  >
                    <span>Esplora la Collezione</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#E5C77B]" />
                  </Link>

                  <a
                    href={conciergeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#D8DDE6] transition-colors hover:border-[#D4AF6A]/50 hover:text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#D4AF6A]" />
                    <span>Concierge WhatsApp</span>
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <MaisonFooterSection settings={settings} showMaisonSection={false} />
    </div>
  );
}
