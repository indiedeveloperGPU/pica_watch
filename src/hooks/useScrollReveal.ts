"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface UseScrollRevealOptions {
  y?: number;
  duration?: number;
  stagger?: number;
  start?: string;
  perElementTrigger?: boolean;
  dependencyKey?: string | number;
}

/**
 * Rivelazione fluida allo scroll con GSAP ScrollTrigger, disabilitata automaticamente
 * quando prefers-reduced-motion è attivo.
 */
export function useScrollReveal<T extends HTMLElement>(
  containerRef: RefObject<T | null>,
  selector: string,
  {
    y = 24,
    duration = 0.7,
    stagger = 0.1,
    start = "top 86%",
    perElementTrigger = false,
    dependencyKey = 0,
  }: UseScrollRevealOptions = {}
) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      if (perElementTrigger) {
        const elements = gsap.utils.toArray<HTMLElement>(selector);
        elements.forEach((el, index) => {
          gsap.fromTo(
            el,
            { y, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration,
              delay: Math.min((index % 3) * stagger, stagger * 3),
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start,
                once: true,
              },
            }
          );
        });
      } else {
        gsap.fromTo(
          selector,
          { y, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration,
            stagger,
            ease: "power3.out",
            scrollTrigger: {
              trigger: container,
              start,
              once: true,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [containerRef, selector, y, duration, stagger, start, perElementTrigger, dependencyKey]);
}
