"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function EleganceSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-elegance-reveal]",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.12,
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
      id="eleganza"
      ref={sectionRef}
      className="relative z-10 scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <div className="liquid-glass relative overflow-hidden rounded-[34px] p-6 sm:p-10 lg:p-12">
          {/* Bagliore caldo discreto dietro la composizione */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#D4AF6A]/18 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-12">
            {/* Testo Editoriale a Sinistra */}
            <div data-elegance-reveal className="lg:col-span-6">
              <div className="mb-4 inline-flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D4AF6A]">
                  UN’IDEA DI ELEGANZA
                </span>
              </div>

              <h2 className="font-serif text-3xl font-medium leading-[1.12] tracking-[-0.01em] text-[#F6F7F9] sm:text-4xl lg:text-[2.85rem]">
                L’eleganza non ha bisogno di farsi notare.
              </h2>

              <div className="mt-6 space-y-4 text-sm leading-[1.82] text-[#B8BFC9] sm:text-[0.98rem]">
                <p>
                  Per PICA, un orologio non è soltanto uno strumento che misura
                  il tempo. È un oggetto personale, capace di raccontare un
                  gusto, un carattere, un modo di essere.
                </p>
                <p>
                  Da questa idea nasce una ricerca fatta di proporzioni,
                  geometrie essenziali e dettagli misurati. Nessun eccesso,
                  nessun elemento superfluo: soltanto ciò che serve a dare
                  forma a un’eleganza discreta e riconoscibile.
                </p>
                <p className="font-serif text-lg italic leading-relaxed text-[#E8CF89] sm:text-[1.22rem]">
                  Una visione che guarda alla grande tradizione dell’orologio
                  rettangolare e la interpreta con sensibilità contemporanea.
                </p>
              </div>

              <div className="mt-7 flex items-center gap-4 pt-2">
                <span className="h-px w-12 bg-gradient-to-r from-[#D4AF6A]/70 to-transparent" />
                <Link
                  href="/chi-siamo"
                  className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#E5C77B] transition-colors hover:text-[#FFF2CC]"
                >
                  <span>Scopri la filosofia PICA</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>

            {/* Fotografia Editoriale a Destra */}
            <div
              data-elegance-reveal
              className="flex justify-center lg:col-span-6 lg:justify-end"
            >
              <div className="group relative w-full max-w-[460px] overflow-hidden rounded-[26px] border border-white/14 bg-[#07080A] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)]">
                <div className="aspect-square w-full overflow-hidden">
                  <img
                    src="/editorial/eleganza.webp"
                    alt="Orologi rettangolari PICA al polso — Un'idea di eleganza"
                    width={683}
                    height={683}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[26px] ring-1 ring-inset ring-white/15"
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
