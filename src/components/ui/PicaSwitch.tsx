"use client";

import type { ReactNode } from "react";

interface PicaSwitchProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

/**
 * Interruttore luxury personalizzato in titanio e Champagne Gold.
 * Sostituisce le checkbox native del browser con uno switch tattile coerente con PICA.
 */
export function PicaSwitch({
  id,
  checked,
  onChange,
  label,
  description,
  icon,
  disabled = false,
}: PicaSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
        checked
          ? "border-[#D4AF6A]/42 bg-gradient-to-br from-[#D4AF6A]/[0.11] via-white/[0.03] to-black/30 shadow-[inset_0_1px_0_rgba(246,225,164,0.18)]"
          : "border-white/12 bg-white/[0.025] hover:border-white/22 hover:bg-white/[0.04]"
      }`}
    >
      <div className="min-w-0">
        <span className="flex items-center gap-1.5 text-xs font-medium text-[#F4F5F7]">
          {icon}
          <span>{label}</span>
        </span>
        {description ? (
          <span className="mt-0.5 block text-[11px] leading-snug text-[#8B929F]">
            {description}
          </span>
        ) : null}
      </div>

      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-all duration-200 ${
          checked
            ? "border-[#F0D58C]/65 bg-gradient-to-r from-[#A67F38]/85 via-[#D4AF6A]/90 to-[#E8CA7C] shadow-[0_0_16px_rgba(212,175,106,0.38)]"
            : "border-white/16 bg-black/65"
        }`}
      >
        <span
          className={`inline-block h-[18px] w-[18px] rounded-full shadow-md transition-transform duration-200 ease-out ${
            checked
              ? "translate-x-[22px] bg-[#FFF8E6]"
              : "translate-x-[3px] bg-[#9BA2AF] group-hover:bg-[#C9CFD8]"
          }`}
        />
      </span>
    </button>
  );
}
