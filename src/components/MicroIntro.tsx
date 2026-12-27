"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { PicaLogo } from "@/components/PicaLogo";

/**
 * Micro-Intro elegante (< 1.0s), non bloccante e automaticamente disattivata
 * quando prefers-reduced-motion è attivo. I 3 poligoni del simbolo PICA
 * convergono fluidamente prima di rivelare la Hero.
 */
export function MicroIntro() {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => setVisible(false));
      return () => window.cancelAnimationFrame(id);
    }

    const overlay = overlayRef.current;
    const logoWrap = logoWrapRef.current;
    if (!overlay || !logoWrap) return;

    const poly1 = logoWrap.querySelector<SVGPolygonElement>('[data-pica-poly="1"]');
    const poly2 = logoWrap.querySelector<SVGPolygonElement>('[data-pica-poly="2"]');
    const poly3 = logoWrap.querySelector<SVGPolygonElement>('[data-pica-poly="3"]');
    const wordmark = overlay.querySelector<HTMLElement>("[data-pica-wordmark]");

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setVisible(false),
      });

      if (poly1 && poly2 && poly3) {
        gsap.set(poly1, { x: -20, y: -8, opacity: 0 });
        gsap.set(poly2, { x: 24, y: -16, opacity: 0 });
        gsap.set(poly3, { x: 14, y: 18, opacity: 0 });

        tl.to(
          [poly1, poly2, poly3],
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.44,
            stagger: 0.05,
            ease: "power3.out",
          },
          0
        );
      }

      if (wordmark) {
        gsap.set(wordmark, { opacity: 0, letterSpacing: "0.52em" });
        tl.to(
          wordmark,
          {
            opacity: 1,
            letterSpacing: "0.36em",
            duration: 0.36,
            ease: "power2.out",
          },
          0.18
        );
      }

      tl.to(
        overlay,
        {
          opacity: 0,
          duration: 0.34,
          ease: "power2.inOut",
        },
        0.64
      );
    }, overlayRef);

    return () => ctx.revert();
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060607]/95 backdrop-blur-md motion-reduce:hidden"
    >
      <div
        ref={logoWrapRef}
        className="flex flex-col items-center gap-4"
      >
        <PicaLogo size={74} variant="gold" />
        <span
          data-pica-wordmark
          className="font-serif text-xl font-medium uppercase tracking-[0.36em] text-[#E5C77B]"
        >
          PICA
        </span>
      </div>
    </div>
  );
}
