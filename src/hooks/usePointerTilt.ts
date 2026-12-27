"use client";

import { useEffect, type RefObject } from "react";

interface UsePointerTiltOptions {
  perspective?: number;
  maxRotateX?: number;
  maxRotateY?: number;
  damping?: number;
  hideSpecularOnLeave?: boolean;
}

/**
 * Applica tilt 3D prospettico smorzato con riflesso speculare vetro zaffiro
 * al passaggio del cursore su desktop (disattivato su touch e reduced-motion).
 */
export function usePointerTilt<T extends HTMLElement>(
  cardRef: RefObject<T | null>,
  specularRef: RefObject<HTMLDivElement | null>,
  {
    perspective = 950,
    maxRotateX = 10,
    maxRotateY = 11,
    damping = 0.12,
    hideSpecularOnLeave = true,
  }: UsePointerTiltOptions = {}
) {
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let targetRx = 0;
    let targetRy = 0;
    let currentRx = 0;
    let currentRy = 0;
    let specX = 35;
    let specY = 25;
    let rafId = 0;

    const tick = () => {
      currentRx += (targetRx - currentRx) * damping;
      currentRy += (targetRy - currentRy) * damping;

      card.style.transform = `perspective(${perspective}px) rotateX(${currentRx.toFixed(
        2
      )}deg) rotateY(${currentRy.toFixed(2)}deg) translateZ(0)`;

      if (specularRef.current) {
        specularRef.current.style.background = `radial-gradient(circle at ${specX.toFixed(
          1
        )}% ${specY.toFixed(
          1
        )}%, rgba(255,255,255,0.22) 0%, rgba(212,175,106,0.08) 28%, transparent 62%)`;
      }

      if (
        Math.abs(targetRx - currentRx) > 0.025 ||
        Math.abs(targetRy - currentRy) > 0.025
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
      targetRy = (nx - 0.5) * maxRotateY;
      targetRx = (0.5 - ny) * maxRotateX;
      specX = nx * 100;
      specY = ny * 100;
      if (hideSpecularOnLeave && specularRef.current) {
        specularRef.current.style.opacity = "1";
      }
      schedule();
    };

    const onPointerLeave = () => {
      targetRx = 0;
      targetRy = 0;
      specX = 35;
      specY = 25;
      if (hideSpecularOnLeave && specularRef.current) {
        specularRef.current.style.opacity = "0";
      }
      schedule();
    };

    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [
    cardRef,
    specularRef,
    perspective,
    maxRotateX,
    maxRotateY,
    damping,
    hideSpecularOnLeave,
  ]);
}
