"use client";

import { useEffect } from "react";
import { Mail, MessageCircle, ShieldCheck, ShoppingBag, X } from "lucide-react";
import { buildWhatsappUrl, formatPriceDisplay } from "@/lib/validation";
import type { SiteSettings, WatchItem } from "@/types/catalog";

interface QuickViewModalProps {
  watch: WatchItem | null;
  settings: SiteSettings;
  onClose: () => void;
}

export function QuickViewModal({
  watch,
  settings,
  onClose,
}: QuickViewModalProps) {
  useEffect(() => {
    if (!watch) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [watch, onClose]);

  if (!watch) {
    return null;
  }

  const fullTitle = watch.dialName.trim()
    ? `${watch.modelName} — ${watch.dialName}`
    : watch.modelName;
  const whatsappMessage = `Buongiorno Maison PICA, desidero ricevere informazioni e disponibilità per l'orologio "${fullTitle}".`;
  const whatsappHref = buildWhatsappUrl(settings.whatsappNumber, whatsappMessage);
  const emailHref = settings.email
    ? `mailto:${settings.email}?subject=${encodeURIComponent(
        `Richiesta informazioni: ${fullTitle}`
      )}&body=${encodeURIComponent(whatsappMessage)}`
    : null;

  const specs = [
    {
      label: "Cassa",
      value: watch.specs?.cassa || "Rettangolare Tank — Finitura Oro Lucido",
    },
    {
      label: "Quadrante",
      value: watch.specs?.quadrante || watch.dialName,
    },
    {
      label: "Cinturino",
      value: watch.specs?.cinturino || "Pelle Nera Stampa Alligatore",
    },
    {
      label: "Movimento",
      value: watch.specs?.movimento || "Quarzo di Precisione",
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickview-title"
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Chiudi finestra dettagli"
        onClick={onClose}
        className="fixed inset-0 bg-black/78 backdrop-blur-md transition-opacity"
      />

      {/* Pannello Modale Liquid Glass */}
      <div className="liquid-glass-modal relative z-10 max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[32px] p-5 sm:p-7">
        {/* Bottone chiusura */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi dettagli"
          className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-[#D0D5DE] backdrop-blur-md transition-colors hover:border-[#D4AF6A]/60 hover:text-white sm:right-6 sm:top-6"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-8">
          {/* Immagine ingrandita a nitidezza controllata (<= 420px) */}
          <div className="relative flex justify-center md:col-span-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-3xl opacity-45 blur-3xl"
              style={{ backgroundColor: watch.accentColor }}
            />
            <div className="relative aspect-square w-full max-w-[400px] overflow-hidden rounded-[24px] border border-white/14 bg-[#07080A]">
              <img
                src={watch.imageUrl}
                alt={fullTitle}
                width={640}
                height={640}
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="watch-vignette pointer-events-none absolute inset-0"
              />
            </div>
          </div>

          {/* Dettagli & CTA Concierge */}
          <div className="flex flex-col md:col-span-6">
            <div className="flex flex-wrap items-center gap-2.5 pr-10">
              {watch.status === "Venduto" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-3 py-1 text-[11px] font-medium text-rose-200">
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  Venduto
                </span>
              ) : null}
              <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#D4AF6A]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: watch.accentColor }}
                />
                {watch.modelName}
              </span>
            </div>

            <h2
              id="quickview-title"
              className="mt-2.5 font-serif text-3xl font-medium leading-tight text-[#F6F7F9] sm:text-[2.15rem]"
            >
              {watch.modelName}
            </h2>

            {watch.dialName.trim() ? (
              <p className="mt-0.5 text-xs uppercase tracking-[0.22em] text-[#9EA5B2]">
                {watch.dialName}
              </p>
            ) : null}

            <p className="mt-1.5 font-serif text-2xl font-medium text-[#E5C77B]">
              {formatPriceDisplay(watch.price)}
            </p>

            {watch.description ? (
              <p className="mt-3 text-sm leading-relaxed text-[#B8BFC9]">
                {watch.description}
              </p>
            ) : null}

            {/* Specifiche essenziali */}
            <dl className="mt-4 grid grid-cols-1 gap-2 border-y border-white/10 py-3.5 sm:grid-cols-2">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3 py-2"
                >
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8B929F]">
                    {spec.label}
                  </dt>
                  <dd className="mt-0.5 text-xs font-medium text-[#E3E7EE]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* CTA Acquisto PayPal + WhatsApp + Email */}
            <div className="mt-4 flex flex-col gap-2.5">
              {watch.paypalUrl ? (
                <a
                  href={watch.paypalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-glass-gold-cta inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FCF0CA]"
                >
                  <ShoppingBag className="h-4 w-4 text-[#E5C77B]" />
                  Acquista ora · PayPal
                </a>
              ) : null}

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  watch.paypalUrl
                    ? "inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/14 bg-white/[0.04] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#E4E8EE] transition-colors hover:border-[#D4AF6A]/50 hover:text-white"
                    : "liquid-glass-gold-cta inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FCF0CA]"
                }
              >
                <MessageCircle className="h-4 w-4 text-[#E5C77B]" />
                Richiedi su WhatsApp
              </a>

              {emailHref ? (
                <a
                  href={emailHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#C9CFD8] transition-colors hover:border-[#D4AF6A]/45 hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Richiedi via Email
                </a>
              ) : null}
            </div>

            <div className="mt-3.5 flex items-center gap-2 text-[11px] text-[#8A919E]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" />
              <span>
                {watch.paypalUrl
                  ? "Pagamento sicuro tramite PayPal · Assistenza diretta Maison PICA."
                  : "Consulenza privata diretta con la Maison · Consegna dedicata."}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
