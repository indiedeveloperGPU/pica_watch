"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Instagram,
  Layers,
  Lock,
  Mail,
  MessageCircle,
  RectangleVertical,
} from "lucide-react";
import { PicaLogo } from "@/components/PicaLogo";
import { buildWhatsappUrl } from "@/lib/validation";
import type { SiteSettings } from "@/types/catalog";

interface MaisonFooterSectionProps {
  settings: SiteSettings;
  showMaisonSection?: boolean;
}

const PILLARS = [
  {
    icon: RectangleVertical,
    roman: "I",
    eyebrow: "LA FORMA",
    title: "Una geometria che appartiene alla storia.",
    body: "Il rettangolo è una delle espressioni più iconiche dell’orologeria classica. PICA ne reinterpreta le proporzioni con uno sguardo contemporaneo, italiano, essenziale.",
  },
  {
    icon: Clock,
    roman: "II",
    eyebrow: "IL MOVIMENTO",
    title: "La precisione, nascosta.",
    body: "Nel cuore di ogni PICA, un movimento al quarzo: affidabile, preciso, discreto. Una scelta tecnica al servizio di ciò che conta davvero: il tempo.",
  },
  {
    icon: Layers,
    roman: "III",
    eyebrow: "LA MATERIA",
    title: "Pelle, acciaio, proporzione.",
    body: "Acciaio inossidabile e pelle selezionata definiscono ogni PICA. Materie scelte per accompagnare il tempo e valorizzare una forma costruita sull’equilibrio dei dettagli.",
  },
] as const;

export function MaisonFooterSection({
  settings,
  showMaisonSection = true,
}: MaisonFooterSectionProps) {
  const whatsappHref = buildWhatsappUrl(
    settings.whatsappNumber,
    "Buongiorno Maison PICA, vorrei entrare in contatto con il concierge."
  );

  return (
    <div className="relative z-10">
      {/* Sezione Essenza / Maison */}
      {showMaisonSection ? (
        <section
          id="maison"
          className="scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-3">
                  <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                  <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#D4AF6A]">
                    L&apos;Essenza della Maison
                  </span>
                </div>
                <h2 className="font-serif text-3xl font-medium tracking-[-0.01em] text-[#F5F6F8] sm:text-5xl">
                  Rigore geometrico, luce sul polso.
                </h2>
              </div>

              <Link
                href="/chi-siamo"
                className="liquid-glass-pill group inline-flex w-fit items-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F2DC9F] transition-colors hover:border-[#D4AF6A]/55 hover:text-[#FFF3CF]"
              >
                <span>La storia di Angelo Pica</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#E5C77B] transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.eyebrow}
                    className="liquid-glass flex flex-col justify-between rounded-[28px] p-6 sm:p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#E5C77B]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="font-serif text-xl tracking-[0.2em] text-[#7E8591]">
                          {pillar.roman}
                        </span>
                      </div>

                      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D4AF6A]">
                        {pillar.eyebrow}
                      </p>

                      <h3 className="mt-2 font-serif text-2xl font-medium leading-snug text-[#F5F6F8]">
                        {pillar.title}
                      </h3>
                      <p className="mt-3.5 text-sm leading-relaxed text-[#B0B7C2]">
                        {pillar.body}
                      </p>
                    </div>

                    <div className="mt-6 h-px w-12 bg-gradient-to-r from-[#D4AF6A]/60 to-transparent" />
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Footer Concierge */}
      <footer
        id="contatti"
        className="scroll-mt-24 px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16"
      >
        <div className="mx-auto max-w-6xl">
          <div className="liquid-glass rounded-[32px] p-7 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-6">
                <div className="flex items-center gap-3.5">
                  <PicaLogo size={36} variant="gold" />
                  <div>
                    <p className="font-serif text-2xl font-medium uppercase tracking-[0.34em] text-[#F5F6F8]">
                      PICA
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.28em] text-[#98A0AE]">
                      Maison di Orologeria
                    </p>
                  </div>
                </div>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A7AEB9]">
                  Per prenotare un segnatempo, richiedere fotografie ravvicinate
                  di un quadrante o ricevere assistenza dedicata, contatta il
                  nostro Concierge Privato.
                </p>
              </div>

              <div className="flex flex-col gap-3 md:col-span-6 md:items-end">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-glass-gold-cta inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF0CE] sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 text-[#E5C77B]" />
                  Contatta su WhatsApp
                </a>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {settings.email ? (
                    <a
                      href={`mailto:${settings.email}`}
                      className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs text-[#C9CFD8] transition-colors hover:border-[#D4AF6A]/50 hover:text-white"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#D4AF6A]" />
                      {settings.email}
                    </a>
                  ) : null}

                  {settings.instagramUrl ? (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs text-[#C9CFD8] transition-colors hover:border-[#D4AF6A]/50 hover:text-white"
                    >
                      <Instagram className="h-3.5 w-3.5 text-[#D4AF6A]" />
                      Instagram
                    </a>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Bottom bar */}
            <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#7E8591] sm:flex-row">
              <div className="flex items-center gap-2.5">
                <PicaLogo size={16} variant="titanium" />
                <span>
                  © {new Date().getFullYear()} PICA Watch. Tutti i diritti
                  riservati.
                </span>
              </div>

              <div className="flex items-center gap-5">
                <Link
                  href="/chi-siamo"
                  className="text-[11px] uppercase tracking-[0.2em] text-[#8E95A2] transition-colors hover:text-[#D4AF6A]"
                >
                  Chi Siamo
                </Link>

                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#7E8591] transition-colors hover:text-[#D4AF6A]"
                >
                  <Lock className="h-3 w-3" />
                  Area Riservata
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
