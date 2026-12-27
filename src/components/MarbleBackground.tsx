"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface MarbleBackgroundProps {
  accentColor: string;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Shader procedurale "Nero Marquina Architettonico":
// Lastre quadrate di marmo nero lucido, fughe geometriche sottilissime,
// venature bianche organiche spezzate (calcite), riflesso diagonale levigato
// reattivo a scroll/cursore e micro-alone cromatico dinamico per il quadrante attivo.
const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;
  uniform vec3 uAccentColor;
  uniform float uReducedMotion;

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      value += amp * noise(p);
      p = rot * p * 2.03 + vec2(17.1, 31.7);
      amp *= 0.50;
    }
    return value;
  }

  float ridgedFbm(vec2 p) {
    float value = 0.0;
    float amp = 0.55;
    mat2 rot = mat2(0.82, -0.57, 0.57, 0.82);
    for (int i = 0; i < 4; i++) {
      float n = 1.0 - abs(noise(p) * 2.0 - 1.0);
      value += amp * n * n;
      p = rot * p * 2.12 + vec2(9.4, 21.3);
      amp *= 0.48;
    }
    return value;
  }

  vec2 rotateQuarter(vec2 uv, float idx) {
    if (idx < 0.25) return uv;
    if (idx < 0.50) return vec2(1.0 - uv.y, uv.x);
    if (idx < 0.75) return vec2(1.0 - uv.x, 1.0 - uv.y);
    return vec2(uv.y, 1.0 - uv.x);
  }

  void main() {
    vec2 frag = gl_FragCoord.xy;
    vec2 uv = frag / uResolution;

    // Dimensione lastre quadrate proporzionata allo schermo
    float minSide = min(uResolution.x, uResolution.y);
    float tileSize = clamp(minSide * 0.42, 220.0, 420.0);

    // Scorrimento architettonico fluido legato allo scroll
    vec2 worldPx = frag + vec2(0.0, -uScroll * 0.28);
    vec2 tileCoord = worldPx / tileSize;
    vec2 tileId = floor(tileCoord);
    vec2 tileUv = fract(tileCoord);

    // Fuga geometrica sottilissima e bordo smussato tra lastre quadrate
    vec2 distEdge = min(tileUv, 1.0 - tileUv) * tileSize;
    float edgePx = min(distEdge.x, distEdge.y);
    float groutMask = smoothstep(0.6, 1.85, edgePx);
    float bevelGlow = (1.0 - smoothstep(1.2, 3.6, edgePx)) * groutMask;

    // Orientamento e seed unici per ogni lastra di marmo
    vec2 tileRand = hash22(tileId + vec2(11.3, 47.9));
    vec2 localUv = rotateQuarter(tileUv, tileRand.x);
    vec2 p = localUv * 2.6 + tileRand * 19.7;

    // Profondità minerale nera ossidiana
    float baseMottle = fbm(p * 1.45);
    vec3 marbleColor = mix(vec3(0.014, 0.015, 0.018), vec3(0.036, 0.038, 0.044), baseMottle);

    // Domain warping per venature spezzate e organiche (Nero Marquina)
    vec2 warp = vec2(
      fbm(p * 1.25 + vec2(3.2, 7.8)),
      fbm(p * 1.25 + vec2(14.1, 2.4))
    );

    // 1. Venature principali oblique e frastagliate
    float primaryField = sin((p.x * 1.05 - p.y * 0.85) * 2.3 + warp.x * 5.2 + warp.y * 2.4);
    float primaryRidge = 1.0 - abs(primaryField);
    float primaryMask = smoothstep(0.38, 0.72, fbm(p * 0.9 + warp * 0.8));
    float boldVein = pow(clamp(primaryRidge, 0.0, 1.0), 22.0) * primaryMask;

    // 2. Reticolo secondario di fratture sottili in calcite bianca
    float fineField = ridgedFbm(p * 2.35 + warp * 1.9);
    float fineVein = smoothstep(0.76, 0.93, fineField) * 0.55;

    // 3. Micro-venature capillari luminose
    float microField = ridgedFbm(p * 5.2 - warp * 2.4);
    float microVein = smoothstep(0.84, 0.97, microField) * 0.34;

    // 4. Leggera variazione di luminosità minerale tra lastre adiacenti
    float tileTone = 0.88 + 0.24 * hash12(tileId * 1.7 + 5.1);

    float totalVein = clamp(boldVein * 0.95 + fineVein * 0.62 + microVein, 0.0, 1.0);
    vec3 veinTint = mix(vec3(0.66, 0.68, 0.72), vec3(0.92, 0.93, 0.95), boldVein);
    marbleColor = mix(marbleColor * tileTone, veinTint, totalVein * 0.62);

    // Riflesso diagonale lucido tipo pietra levigata (come riferimento alto-sinistra)
    float drift = uReducedMotion > 0.5 ? 0.0 : sin(uTime * 0.18) * 0.08;
    float scrollShift = fract(uScroll * 0.00018) * 0.35;
    vec2 mouseShift = (uMouse - 0.5) * vec2(0.28, 0.22);

    // Fascio diagonale primario (angolo ~38°) che scivola morbido sulla superficie
    float diagCoord = (uv.x * 0.76 + (1.0 - uv.y) * 0.92) - (0.34 + drift + mouseShift.x * 0.45 - mouseShift.y * 0.35 + scrollShift * 0.35);
    float diagonalSheen = exp(-pow(diagCoord * 4.6, 2.0));
    float topLeftGloss = smoothstep(0.62, 0.0, uv.x * 0.78 + (1.0 - uv.y) * 0.85 + mouseShift.x * 0.22);

    // Specularita morbida reattiva al cursore
    vec2 aspectUv = vec2(uv.x * (uResolution.x / max(uResolution.y, 1.0)), uv.y);
    vec2 aspectMouse = vec2(uMouse.x * (uResolution.x / max(uResolution.y, 1.0)), uMouse.y);
    float cursorSpec = exp(-dot(aspectUv - aspectMouse, aspectUv - aspectMouse) * 5.2);

    float polishIntensity = (diagonalSheen * 0.085 + topLeftGloss * 0.11 + cursorSpec * 0.055) * (0.85 + 0.3 * (1.0 - totalVein));
    vec3 specularColor = vec3(0.84, 0.87, 0.92) * polishIntensity;

    // Micro-alone cromatico dell'orologio attivo nella Hero (si attenua scorrendo in basso)
    float heroFade = 1.0 - smoothstep(0.0, uResolution.y * 1.35, uScroll);
    vec2 haloCenter = uResolution.x > uResolution.y ? vec2(0.68, 0.54) : vec2(0.50, 0.64);
    vec2 dHalo = (uv - haloCenter) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    float accentHalo = exp(-dot(dHalo, dHalo) * 3.4) * heroFade;
    vec3 accentWash = uAccentColor * accentHalo * (0.14 + 0.08 * totalVein);

    // Composizione finale + fughe e smusso discreto tra lastre
    vec3 finalColor = marbleColor + specularColor + accentWash;
    finalColor += vec3(0.24, 0.25, 0.28) * bevelGlow * (0.18 + diagonalSheen * 0.55);
    finalColor = mix(vec3(0.008, 0.009, 0.011), finalColor, groutMask);

    // Vignettatura perimetrale soffusa per profondità cinematografica
    vec2 centerDist = uv - 0.5;
    float vignette = 1.0 - dot(centerDist, centerDist) * 0.58;
    finalColor *= clamp(vignette, 0.65, 1.0);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

function hexToRgbNormalized(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) {
    return [0.83, 0.69, 0.42];
  }
  const num = Number.parseInt(clean, 16);
  if (Number.isNaN(num)) {
    return [0.83, 0.69, 0.42];
  }
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

export function MarbleBackground({ accentColor }: MarbleBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetAccentRef = useRef<THREE.Color>(new THREE.Color(...hexToRgbNormalized(accentColor)));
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

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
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
      // Il layer CSS .marble-fallback-bg sottostante resta visibile senza errori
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
        value: new THREE.Vector2(window.innerWidth * dpr, window.innerHeight * dpr),
      },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.32, 0.72) },
      uScroll: { value: window.scrollY || 0 },
      uAccentColor: { value: currentAccent },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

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
