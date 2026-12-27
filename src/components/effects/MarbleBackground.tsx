"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  hexToRgbNormalized,
  MARBLE_FRAGMENT_SHADER,
  MARBLE_VERTEX_SHADER,
} from "@/components/effects/marble-shader";

interface MarbleBackgroundProps {
  accentColor: string;
}

export function MarbleBackground({ accentColor }: MarbleBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetAccentRef = useRef<THREE.Color>(
    new THREE.Color(...hexToRgbNormalized(accentColor))
  );
  const renderOnceRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const [r, g, b] = hexToRgbNormalized(accentColor);
    targetAccentRef.current.setRGB(r, g, b);
    renderOnceRef.current?.();
  }, [accentColor]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let reducedMotion = reducedMotionQuery.matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
        depth: false,
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const currentAccent = targetAccentRef.current.clone();
    const uniforms = {
      uResolution: {
        value: new THREE.Vector2(
          window.innerWidth * dpr,
          window.innerHeight * dpr
        ),
      },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.32, 0.72) },
      uScroll: { value: window.scrollY || 0 },
      uAccentColor: { value: currentAccent },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: MARBLE_VERTEX_SHADER,
      fragmentShader: MARBLE_FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    scene.add(new THREE.Mesh(geometry, material));

    const targetMouse = new THREE.Vector2(0.32, 0.72);
    let targetScroll = window.scrollY || 0;
    let rafId = 0;
    let isRunning = false;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!reducedMotion) {
        uniforms.uTime.value += dt;
        uniforms.uMouse.value.lerp(targetMouse, 0.06);
        uniforms.uScroll.value += (targetScroll - uniforms.uScroll.value) * 0.1;
        currentAccent.lerp(targetAccentRef.current, 0.06);
      } else {
        uniforms.uScroll.value = targetScroll;
        currentAccent.copy(targetAccentRef.current);
      }

      renderer.render(scene, camera);

      if (!reducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        isRunning = false;
      }
    };

    const startLoop = () => {
      if (isRunning || document.hidden) return;
      isRunning = true;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isRunning = false;
    };

    renderOnceRef.current = () => {
      if (reducedMotion) {
        currentAccent.copy(targetAccentRef.current);
        uniforms.uScroll.value = window.scrollY || 0;
        renderer.render(scene, camera);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      targetMouse.set(
        e.clientX / Math.max(window.innerWidth, 1),
        1.0 - e.clientY / Math.max(window.innerHeight, 1)
      );
    };

    const onScroll = () => {
      targetScroll = window.scrollY || 0;
      if (reducedMotion) {
        uniforms.uScroll.value = targetScroll;
        renderer.render(scene, camera);
      }
    };

    const onResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      uniforms.uResolution.value.set(
        window.innerWidth * nextDpr,
        window.innerHeight * nextDpr
      );
      renderer.render(scene, camera);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!reducedMotion) {
        startLoop();
      }
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
      if (reducedMotion) {
        stopLoop();
        renderer.render(scene, camera);
      } else {
        startLoop();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      setWebglFailed(true);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery.addEventListener("change", onReducedMotionChange);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    if (reducedMotion) {
      renderer.render(scene, camera);
    } else {
      startLoop();
    }

    return () => {
      renderOnceRef.current = null;
      stopLoop();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden marble-fallback-bg"
    >
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at 68% 36%, ${accentColor}22 0%, transparent 52%)`,
        }}
      />
      {!webglFailed ? (
        <div ref={containerRef} className="relative h-full w-full" />
      ) : null}
    </div>
  );
}
