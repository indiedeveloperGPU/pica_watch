"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface PicaSelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  dotColor?: string;
}

interface PicaSelectProps<T extends string = string> {
  id?: string;
  value: T;
  options: readonly PicaSelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

/**
 * Dropdown selettore personalizzato in stile Apple Liquid Glass PICA.
 * Sostituisce completamente i <select> nativi del browser con navigazione
 * da tastiera completa e menu flottante coerente con il design system dark luxury.
 */
export function PicaSelect<T extends string = string>({
  id,
  value,
  options,
  onChange,
  placeholder = "Seleziona...",
  disabled = false,
  ariaLabel,
}: PicaSelectProps<T>) {
  const generatedId = useId();
  const listboxId = `${id ?? generatedId}-listbox`;
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open]);

  const openMenu = () => {
    if (disabled) return;
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const selectOption = (option: PicaSelectOption<T>) => {
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      setHighlightedIndex((prev) => {
        if (e.key === "ArrowDown") {
          return (prev + 1) % options.length;
        }
        return (prev - 1 + options.length) % options.length;
      });
      return;
    }

    if (e.key === "Home" && open) {
      e.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (e.key === "End" && open) {
      e.preventDefault();
      setHighlightedIndex(Math.max(options.length - 1, 0));
      return;
    }

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) {
        openMenu();
      } else if (options[highlightedIndex]) {
        selectOption(options[highlightedIndex]);
      }
      return;
    }

    if (e.key === "Tab" && open) {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={`pica-input flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
          open
            ? "border-[#D4AF6A]/75 bg-[#0F1116]/90 shadow-[0_0_0_1px_rgba(212,175,106,0.28),0_12px_28px_-14px_rgba(212,175,106,0.35)]"
            : ""
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5 truncate">
          {selectedOption?.dotColor ? (
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full ring-1 ring-white/25"
              style={{ backgroundColor: selectedOption.dotColor }}
            />
          ) : null}
          <span
            className={
              selectedOption ? "truncate text-[#F4F5F7]" : "text-[#6C7380]"
            }
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>

        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[#9CA3B0] transition-transform duration-200 ${
            open ? "rotate-180 text-[#E5C77B]" : ""
          }`}
        />
      </button>

      {open ? (
        <div
          id={listboxId}
          role="listbox"
          className="liquid-glass-dropdown absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-64 overflow-y-auto rounded-2xl p-1.5"
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => selectOption(option)}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                  isSelected
                    ? "bg-gradient-to-r from-[#D4AF6A]/22 to-[#D4AF6A]/10 text-[#FCF0CA]"
                    : isHighlighted
                    ? "bg-white/[0.08] text-[#F5F6F8]"
                    : "text-[#C9CFD8] hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {option.dotColor ? (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full ring-1 ring-white/25"
                      style={{ backgroundColor: option.dotColor }}
                    />
                  ) : null}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {option.label}
                    </span>
                    {option.description ? (
                      <span className="mt-0.5 block truncate text-[11px] text-[#8E95A2]">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                </span>

                {isSelected ? (
                  <Check
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#E5C77B]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
