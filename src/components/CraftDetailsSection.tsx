"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const DETAIL_ITEMS = [
  {
    roman: "01",
    eyebrow: "LA GEOMETRIA",
    title: "L’equilibrio delle proporzioni",
    body: "La forma rettangolare definisce l’identità di PICA. Linee nette disegnano una silhouette essenziale, ispirata alla tradizione dell’orologeria classica",
    image: "/editorial/dettaglio-geometria.webp",
    alt: "PICA quadrante nero — La Geometria",
    accent: "#D4AF6A",
  },
  {
    roman: "02",
    eyebrow: "IL CINTURINO",
    title: "Il contatto con la materia",
    body: "La pelle avvolge il polso con naturalezza e completa le geometrie della cassa. Morbida al tatto, è scelta per unire comfort, carattere ed eleganza.",
    image: "/editorial/dettaglio-cinturino.webp",
    alt: "PICA quadrante smeraldo — Il Cinturino",
    accent: "#1E8E5A",
  },
  {
    roman: "03",
    eyebrow: "LA CASSA",
    title: "La forza delle linee",
    body: "Realizzata in acciaio inossidabile, custodisce il movimento e definisce il profilo dell’orologio. Superfici, spigoli e proporzioni dialogano in un equilibrio essenziale.",
    image: "/editorial/dettaglio-cassa.webp",
    alt: "PICA quadrante rubino — La Cassa",
    accent: "#A82B3E",
  },
  {
    roman: "04",
    eyebrow: "IL MOVIMENTO",
    title: "La precisione, al cuore",
    body: "Un movimento al quarzo anima ogni PICA. Affidabile e preciso, è stato scelto per accompagnare con discrezione il ritmo di ogni giorno.",
    image: "/editorial/dettaglio-movimento.webp",
    alt: "PICA quadrante zaffiro — Il Movimento",
    accent: "#235EE0",
  },
] as const;

export function CraftDetailsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-detail-card]",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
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
      id="dettagli"
      ref={sectionRef}
      className="relative z-10 scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-6xl">
        {/* Intestazione Sezione */}
        <div className="mb-10 max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D4AF6A]">
              L’ARTE DEL DETTAGLIO
            </span>
          </div>
          <h2 className="font-serif text-3xl font-medium tracking-[-0.01em] text-[#F6F7F9] sm:text-5xl">
            “Quattro elementi. Un unico equilibrio”
          </h2>
        </div>

        {/* 4 Card affiancate su Desktop (4 colonne), 2 su Tablet, 1 su Mobile */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DETAIL_ITEMS.map((item) => (
            <article
              key={item.eyebrow}
              data-detail-card
              className="liquid-glass group relative flex flex-col overflow-hidden rounded-[26px] p-3.5 transition-shadow duration-300 hover:shadow-[0_26px_64px_-20px_rgba(0,0,0,0.9)]"
            >
              {/* Bagliore cromatico sottile all'hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-45"
                style={{ backgroundColor: item.accent }}
              />

              {/* Fotografia 1:1 */}
              <div className="relative aspect-square w-full overflow-hidden rounded-[18px] border border-white/12 bg-[#08090B]">
                <img
                  src={item.image}
                  alt={item.alt}
                  width={375}
                  height={375}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
                />
                <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.2em] text-[#E5C77B] backdrop-blur-md">
                  {item.roman}
                </span>
              </div>

              {/* Testo sotto ogni immagine */}
              <div className="relative z-10 flex flex-1 flex-col justify-between px-1.5 pb-1.5 pt-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#D4AF6A]">
                    {item.eyebrow}
                  </p>
                  <h3 className="mt-1.5 font-serif text-xl font-medium leading-snug text-[#F5F6F8]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-[#AEB5C0]">
                    {item.body}
                  </p>
                </div>

                <div className="mt-5 h-px w-10 bg-gradient-to-r from-[#D4AF6A]/60 to-transparent" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
