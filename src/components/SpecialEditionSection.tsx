"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SpecialEditionSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-special-reveal]",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="special-edition"
      ref={sectionRef}
      className="relative z-10 scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <div className="liquid-glass relative overflow-hidden rounded-[34px] p-5 sm:p-8 lg:p-10">
          {/* Bagliore caldo centrale */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4AF6A]/14 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-2 items-center gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-8">
            {/* Foto Sinistra — Special Edition Re di Denari */}
            <div
              data-special-reveal
              className="order-2 lg:order-1"
            >
              <div className="group relative overflow-hidden rounded-[22px] border border-white/14 bg-[#07080A] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9)]">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src="/editorial/special-sinistra.webp"
                    alt="PICA Special Edition — Quadrante Re di Denari"
                    width={480}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/14"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                />
              </div>
            </div>

            {/* Testo Centrale */}
            <div
              data-special-reveal
              className="order-1 col-span-2 flex flex-col items-center px-1 py-2 text-center lg:order-2 lg:col-span-1 lg:px-2"
            >
              <div className="inline-flex items-center gap-3">
                <span className="h-px w-7 bg-gradient-to-r from-transparent to-[#D4AF6A]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#D4AF6A]">
                  SPECIAL EDITION
                </span>
                <span className="h-px w-7 bg-gradient-to-l from-transparent to-[#D4AF6A]" />
              </div>

              <h2 className="mt-4 font-serif text-2xl font-medium uppercase leading-[1.18] tracking-[0.06em] text-[#F6F7F9] sm:text-3xl lg:text-[2.15rem]">
                QUANDO IL QUADRANTE DIVENTA ARTE
              </h2>

              <div className="mt-6 space-y-4 text-sm leading-[1.82] text-[#B8BFC9] sm:text-[0.95rem]">
                <p>
                  Oltre le interpretazioni più classiche, PICA esplora un
                  linguaggio più libero e contemporaneo.
                </p>
                <p>
                  Le Special Edition nascono per trasformare il quadrante in una
                  vera superficie espressiva, dove colori, segni e composizioni
                  diventano protagonisti.
                </p>
                <p>
                  Sono orologi pensati per chi cerca qualcosa di meno
                  convenzionale: non semplicemente una variante, ma un modo
                  diverso di interpretare la stessa eleganza.
                </p>
              </div>

              <div className="mt-6 border-y border-white/10 py-4">
                <p className="font-serif text-xl font-medium leading-snug text-[#F5F6F8] sm:text-2xl">
                  La geometria rimane.
                  <br />
                  <span className="text-[#E8CF89]">Il linguaggio cambia.</span>
                </p>
              </div>

              <p className="mt-5 font-serif text-lg italic tracking-[0.02em] text-[#E5C77B] sm:text-xl">
                Arte da indossare. Tempo da vivere.
              </p>

              <Link
                href="/collezione#special-edition"
                className="liquid-glass-gold-cta group mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FCF0CA]"
              >
                <span>Scopri le Special Edition</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#E5C77B] transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Foto Destra — Special Edition Re di Cuori */}
            <div
              data-special-reveal
              className="order-3"
            >
              <div className="group relative overflow-hidden rounded-[22px] border border-white/14 bg-[#07080A] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9)]">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src="/editorial/special-destra.webp"
                    alt="PICA Special Edition — Quadrante Re di Cuori"
                    width={480}
                    height={552}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/14"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
