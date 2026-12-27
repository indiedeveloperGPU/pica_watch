"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Pipette } from "lucide-react";

export interface ColorPreset {
  name: string;
  hex: string;
}

interface PicaColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  presets: readonly ColorPreset[];
}

interface HsvColor {
  h: number; // 0..360
  s: number; // 0..1
  v: number; // 0..1
}

const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

function hexToHsv(hex: string): HsvColor {
  const safe = HEX_REGEX.test(hex) ? hex : "#D4AF6A";
  const r = Number.parseInt(safe.slice(1, 3), 16) / 255;
  const g = Number.parseInt(safe.slice(3, 5), 16) / 255;
  const b = Number.parseInt(safe.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) {
      h = 60 * (((g - b) / delta) % 6);
    } else if (max === g) {
      h = 60 * ((b - r) / delta + 2);
    } else {
      h = 60 * ((r - g) / delta + 4);
    }
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : delta / max;
  return { h, s, v: max };
}

function hsvToHex({ h, s, v }: HsvColor): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const toHex = (channel: number) =>
    Math.round(clamp((channel + m) * 255, 0, 255))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

const ATELIER_EXTRA_SWATCHES = [
  "#1B8A5A",
  "#2B59C3",
  "#D4AF6A",
  "#C9CFD8",
  "#A82B3E",
  "#DFD3B8",
  "#8C6239",
  "#5D6878",
] as const;

/**
 * Selettore colore 100% personalizzato in stile Liquid Glass PICA.
 * Sostituisce completamente il dialog nativo <input type="color"> del sistema operativo
 * con uno spettro HSV interattivo (mouse + touch) e preset curati.
 */
export function PicaColorPicker({
  value,
  onChange,
  presets,
}: PicaColorPickerProps) {
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState<HsvColor>(() => hexToHsv(value));

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const svPadRef = useRef<HTMLDivElement | null>(null);
  const hueBarRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<"sv" | "hue" | null>(null);

  const safeHex = HEX_REGEX.test(value) ? value.toUpperCase() : "#D4AF6A";

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  const syncFromExternalHex = (nextHex: string) => {
    onChange(nextHex);
    if (HEX_REGEX.test(nextHex)) {
      setHsv(hexToHsv(nextHex));
    }
  };

  const updateSvFromClientPoint = (clientX: number, clientY: number) => {
    const pad = svPadRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const s = clamp((clientX - rect.left) / Math.max(rect.width, 1), 0, 1);
    const v = clamp(1 - (clientY - rect.top) / Math.max(rect.height, 1), 0, 1);
    const next: HsvColor = { h: hsv.h, s, v };
    setHsv(next);
    onChange(hsvToHex(next));
  };

  const updateHueFromClientX = (clientX: number) => {
    const bar = hueBarRef.current;
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    const ratio = clamp((clientX - rect.left) / Math.max(rect.width, 1), 0, 1);
    const next: HsvColor = { h: ratio * 360, s: hsv.s, v: hsv.v };
    setHsv(next);
    onChange(hsvToHex(next));
  };

  const togglePopover = () => {
    if (!open) {
      setHsv(hexToHsv(safeHex));
    }
    setOpen((prev) => !prev);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="flex flex-wrap items-center gap-2.5">
        <div
          className={`inline-flex items-center gap-2 rounded-full border bg-black/45 py-1.5 pl-2 pr-2.5 transition-all ${
            open
              ? "border-[#D4AF6A]/75 shadow-[0_0_0_1px_rgba(212,175,106,0.28)]"
              : "border-white/15 hover:border-white/28"
          }`}
        >
          <button
            type="button"
            onClick={togglePopover}
            aria-expanded={open}
            aria-label="Apri selettore colore personalizzato"
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/30 shadow-inner transition-transform hover:scale-105"
            style={{
              backgroundColor: safeHex,
              boxShadow: `0 0 12px ${safeHex}55`,
            }}
          />

          <input
            type="text"
            value={value}
            onChange={(e) => syncFromExternalHex(e.target.value.toUpperCase())}
            maxLength={7}
            aria-label="Codice esadecimale colore accento"
            className="w-[74px] bg-transparent font-mono text-xs tracking-wider text-[#F4F5F7] caret-[#E5C77B] focus:outline-none"
          />

          <button
            type="button"
            onClick={togglePopover}
            aria-label="Mostra spettro colori"
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#9BA2AF] transition-colors hover:bg-white/10 hover:text-[#E5C77B]"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                open ? "rotate-180 text-[#E5C77B]" : ""
              }`}
            />
          </button>
        </div>

        {presets.map((preset) => {
          const isSelected = safeHex === preset.hex.toUpperCase();
          return (
            <button
              key={preset.name}
              type="button"
              onClick={() => syncFromExternalHex(preset.hex.toUpperCase())}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all ${
                isSelected
                  ? "border-[#E5C77B] bg-[#D4AF6A]/20 text-[#FCF0CA] shadow-[0_0_14px_rgba(212,175,106,0.22)]"
                  : "border-white/12 bg-white/[0.03] text-[#B8BFC9] hover:border-white/28 hover:text-white"
              }`}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full ring-1 ring-white/25"
                style={{ backgroundColor: preset.hex }}
              />
              {preset.name}
            </button>
          );
        })}
      </div>

      {open ? (
        <div
          role="dialog"
          aria-label="Selettore colore spettro PICA"
          className="liquid-glass-dropdown absolute left-0 top-[calc(100%+10px)] z-50 w-72 max-w-[calc(100vw-3rem)] rounded-2xl p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4AF6A]">
              <Pipette className="h-3 w-3" />
              Spettro Cromia
            </span>
            <span className="font-mono text-[11px] text-[#E5E8EE]">
              {safeHex}
            </span>
          </div>

          {/* 2D Saturation / Value Pad */}
          <div
            ref={svPadRef}
            onPointerDown={(e) => {
              draggingRef.current = "sv";
              e.currentTarget.setPointerCapture(e.pointerId);
              updateSvFromClientPoint(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current === "sv") {
                updateSvFromClientPoint(e.clientX, e.clientY);
              }
            }}
            onPointerUp={(e) => {
              if (draggingRef.current === "sv") {
                draggingRef.current = null;
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            }}
            className="relative h-36 w-full cursor-crosshair touch-none overflow-hidden rounded-xl border border-white/15"
            style={{
              backgroundColor: `hsl(${Math.round(hsv.h)}, 100%, 50%)`,
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, #FFFFFF 0%, rgba(255,255,255,0) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(0,0,0,0) 0%, #000000 100%)",
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.75),0_4px_12px_rgba(0,0,0,0.6)]"
              style={{
                left: `${hsv.s * 100}%`,
                top: `${(1 - hsv.v) * 100}%`,
                backgroundColor: safeHex,
              }}
            />
          </div>

          {/* 1D Hue Spectrum Bar */}
          <div
            ref={hueBarRef}
            onPointerDown={(e) => {
              draggingRef.current = "hue";
              e.currentTarget.setPointerCapture(e.pointerId);
              updateHueFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current === "hue") {
                updateHueFromClientX(e.clientX);
              }
            }}
            onPointerUp={(e) => {
              if (draggingRef.current === "hue") {
                draggingRef.current = null;
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            }}
            className="relative mt-3.5 h-3.5 w-full cursor-ew-resize touch-none rounded-full border border-white/18"
            style={{
              background:
                "linear-gradient(to right, #FF2A2A 0%, #FFD42A 17%, #2AFF55 33%, #2AFFFF 50%, #2A55FF 67%, #D42AFF 83%, #FF2A2A 100%)",
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 h-4.5 w-4.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FFF8E6] shadow-[0_0_0_1px_rgba(0,0,0,0.7),0_2px_8px_rgba(0,0,0,0.6)]"
              style={{
                left: `${(hsv.h / 360) * 100}%`,
                backgroundColor: `hsl(${Math.round(hsv.h)}, 100%, 50%)`,
              }}
            />
          </div>

          {/* Quick Atelier Swatches */}
          <div className="mt-3.5 flex items-center justify-between gap-1.5 border-t border-white/10 pt-3">
            <div className="flex items-center gap-1.5">
              {ATELIER_EXTRA_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  aria-label={`Seleziona colore ${swatch}`}
                  onClick={() => syncFromExternalHex(swatch)}
                  className={`h-5 w-5 cursor-pointer rounded-full border transition-transform hover:scale-110 ${
                    safeHex === swatch
                      ? "border-[#FFF8E6] ring-1 ring-[#D4AF6A]"
                      : "border-white/25"
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
