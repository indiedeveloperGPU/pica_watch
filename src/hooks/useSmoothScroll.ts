"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const PENDING_SCROLL_KEY = "pica_scroll_target";

/**
 * Prenota uno scroll verso una sezione dopo la navigazione verso un'altra pagina,
 * mantenendo l'URL nella barra degli indirizzi completamente pulito (senza #hash).
 */
export function queueSectionScroll(sectionId: string): void {
  try {
    window.sessionStorage.setItem(PENDING_SCROLL_KEY, sectionId);
  } catch {
    // Fallback silenzioso se sessionStorage non è disponibile
  }
}

function stripUrlHash(): void {
  if (typeof window !== "undefined" && window.location.hash) {
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search
    );
  }
}

interface UseSmoothScrollOptions {
  paused?: boolean;
}

/**
 * Gestisce Lenis smooth scrolling sincronizzato con GSAP ScrollTrigger,
 * supporta lo scroll cross-page senza hash nell'URL e pulisce sempre eventuali #hash.
 */
export function useSmoothScroll({ paused = false }: UseSmoothScrollOptions = {}) {
  const lenisRef = useRef<Lenis | null>(null);

  const scrollToSection = useCallback((sectionId: string) => {
    stripUrlHash();

    if (sectionId === "top") {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -20 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        syncTouch: false,
        touchMultiplier: 1,
      });

      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);

      tick = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const scrollToTargetDelayed = (targetId: string) => {
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (!el) return;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { offset: -20 });
        } else {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 120);
    };

    const handleHashChange = () => {
      if (!window.location.hash) return;
      const hashId = window.location.hash.slice(1);
      stripUrlHash();
      if (hashId) {
        scrollToTargetDelayed(hashId);
      }
    };

    // Gestisce eventuale target cross-page prenotato o hash presente all'apertura
    let pendingTarget: string | null = null;
    try {
      pendingTarget = window.sessionStorage.getItem(PENDING_SCROLL_KEY);
      if (pendingTarget) {
        window.sessionStorage.removeItem(PENDING_SCROLL_KEY);
      }
    } catch {
      pendingTarget = null;
    }

    if (window.location.hash) {
      const hashId = window.location.hash.slice(1);
      if (!pendingTarget && hashId) {
        pendingTarget = hashId;
      }
      stripUrlHash();
    }

    if (pendingTarget) {
      scrollToTargetDelayed(pendingTarget);
    }

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      if (tick) {
        gsap.ticker.remove(tick);
      }
      if (lenis) {
        lenis.destroy();
      }
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (paused) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [paused]);

  return { scrollToSection };
}
